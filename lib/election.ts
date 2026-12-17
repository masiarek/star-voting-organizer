// Aggregate counts only. A practice voter may consume one place in this election.
export type Voter = { id: string; email: string; mail: number; voted: boolean };
export type Draft = { title: string; choices: string[]; addresses: string };
export type Count = { stars: number[]; fives: number[]; over: number[][] };
export type Election = {
  id: string;
  title: string;
  choices: string[];
  voters: Voter[];
  status: "Draft" | "Open" | "Closed";
  created: number;
  closed?: number;
  revision: number;
  draw: number[];
  count: Count;
};
export type View = Omit<Election, "count"> & {
  result: ReturnType<typeof result>;
};
export type Workspace = { club: string | null; elections: View[] };
export type Change =
  | { action: "save"; draft: Draft }
  | { action: "open" | "close" | "invite" | "remind" }
  | { action: "cast"; voter: string; scores: number[] };
export class Invalid extends Error {}
function check(value: unknown, message: string): asserts value {
  if (!value) throw new Invalid(message);
}

export function roster(input: string): Voter[] {
  check(
    typeof input === "string" && input.length <= 4096,
    "Use up to 50 fictional email addresses.",
  );
  const seen = new Map<string, number>();
  const voters: Voter[] = [];
  for (const [index, line] of input.split(/\r?\n/).entries()) {
    const email = line.trim().toLowerCase();
    if (!email) continue;
    const row = "Line " + (index + 1);
    check(
      /^[a-z0-9]+([.+_-][a-z0-9]+)*@example\.com$/.test(email) &&
        email.length <= 76,
      row + " needs a fictional address like alex@example.com.",
    );
    check(
      !seen.has(email),
      row + " repeats line " + seen.get(email) + ". Remove the duplicate.",
    );
    seen.set(email, index + 1);
    voters.push({ id: crypto.randomUUID(), email, mail: 0, voted: false });
  }
  check(voters.length <= 50, "Keep this exercise to 50 voters or fewer.");
  return voters;
}

export function label(value: string, max: number, field: string) {
  check(
    typeof value === "string" &&
      value.trim() &&
      value.trim().length <= max &&
      !/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(value),
    "Enter " + field + " in 1–" + max + " characters.",
  );
  return value.trim().normalize("NFC").replace(/\s+/g, " ");
}

export function draft(input: Draft): Election {
  check(input && typeof input === "object", "Enter the ballot details.");
  const title = label(input.title, 100, "a question");
  check(
    Array.isArray(input.choices) &&
      input.choices.length >= 2 &&
      input.choices.length <= 6,
    "Enter 2 to 6 choices.",
  );
  const choices = input.choices.map((s, i) =>
    label(s, 48, "choice " + (i + 1)),
  );
  check(
    new Set(choices.map((s) => s.toLowerCase())).size === choices.length,
    "Give each choice a different name.",
  );
  const zero = () => choices.map(() => 0);
  return {
    id: crypto.randomUUID(),
    title,
    choices,
    voters: roster(input.addresses),
    status: "Draft",
    created: Date.now(),
    revision: 0,
    draw: [],
    count: { stars: zero(), fives: zero(), over: choices.map(zero) },
  };
}

function drawOrder(choices: string[]) {
  const order = choices.map((_, i) => i);
  for (let n = choices.length; n > 1; n--) {
    let x: number;
    do {
      x = crypto.getRandomValues(new Uint8Array(1))[0];
    } while (x >= 256 - (256 % n));
    const i = x % n;
    [order[i], order[n - 1]] = [order[n - 1], order[i]];
  }
  return order;
}

export function update(previous: Election, change: Change): Election {
  const e = structuredClone(previous);
  e.revision++;
  if (change.action === "save") {
    check(e.status === "Draft", "Only a draft can be edited.");
    return {
      ...draft(change.draft),
      id: e.id,
      created: e.created,
      revision: e.revision,
    };
  }
  if (change.action === "open") {
    check(e.status === "Draft", "Only a draft can open.");
    check(e.voters.length, "Add a practice voter before opening.");
    e.draw = drawOrder(e.choices);
    e.status = "Open";
    return e;
  }
  check(e.status === "Open", "Voting is not open.");
  if (change.action === "close") {
    e.status = "Closed";
    e.closed = Date.now();
  } else if (change.action === "invite" || change.action === "remind") {
    const waiting = e.voters.filter(
      (v) => !v.voted && (change.action === "invite" ? !v.mail : v.mail > 0),
    );
    check(waiting.length, "There are no matching recipients.");
    for (const v of waiting) v.mail++;
  } else if (change.action === "cast") {
    const v = e.voters.find((v) => v.id === change.voter);
    check(v && v.mail > 0, "Open a practice invitation first.");
    check(!v.voted, "This invitation already has a ballot.");
    const scores = change.scores;
    check(
      Array.isArray(scores) &&
        scores.length === e.choices.length &&
        e.choices.every(
          (_, i) =>
            Number.isInteger(scores[i]) && scores[i] >= 0 && scores[i] <= 5,
        ),
      "Give every choice a whole number from 0 through 5.",
    );
    scores.forEach((s, i) => {
      e.count.stars[i] += s;
      if (s === 5) e.count.fives[i]++;
      scores.forEach((t, j) => {
        if (s > t) e.count.over[i][j]++;
      });
    });
    v.voted = true;
  } else throw new Invalid("Unknown action.");
  return e;
}

// Keep the Room's published practice procedure. Only a tie spanning the cutoff
// needs another test. A saved draw makes the final fallback reproducible.
export function result(e: Election) {
  const total = e.voters.filter((v) => v.voted).length;
  if (e.status !== "Closed" || !total) return null;
  const { stars, fives, over } = e.count;
  const ids = e.choices.map((_, i) => i);
  const order = [...ids].sort((a, b) => stars[b] - stars[a]);
  const steps: string[] = [];
  function choose(
    group: number[],
    slots: number,
    criteria: [string, number[]][],
  ) {
    const chosen: number[] = [];
    for (const [label, values] of criteria) {
      const ranked = [...group].sort((a, b) => values[b] - values[a]);
      const threshold = values[ranked[slots - chosen.length - 1]];
      steps.push(
        label +
          " · " +
          ranked.map((i) => e.choices[i] + " " + values[i]).join(", "),
      );
      chosen.push(...ranked.filter((i) => values[i] > threshold));
      group = ranked.filter((i) => values[i] === threshold);
      if (chosen.length + group.length === slots) return chosen.concat(group);
    }
    const byLot = e.draw.filter((i) => group.includes(i));
    steps.push(
      "The opening draw puts " +
        byLot.map((i) => e.choices[i]).join(" before ") +
        ".",
    );
    return chosen.concat(byLot.slice(0, slots - chosen.length));
  }
  const tied = ids.filter((i) => stars[i] === stars[order[1]]);
  const ahead = ids.filter((i) => stars[i] > stars[order[1]]);
  let pair = order.slice(0, 2);
  if (tied.length + ahead.length > 2) {
    steps.push("There was a tie for a place in the runoff.");
    const wins = ids.map(
      (i) => tied.filter((j) => over[i][j] > over[j][i]).length,
    );
    pair = ahead.concat(
      choose(tied, 2 - ahead.length, [
        ["Matchups won", wins],
        ["Five-star scores", fives],
      ]),
    );
  }
  const [a, b] = pair;
  const x = over[a][b],
    y = over[b][a];
  if (x === y) steps.push("The runoff was tied at " + x + " each.");
  const winner =
    x === y
      ? choose(pair, 1, [
          ["Stars", stars],
          ["Five-star scores", fives],
        ])[0]
      : x > y
        ? a
        : b;
  return {
    total,
    stars,
    order,
    pair,
    votes: [x, y],
    equal: total - x - y,
    winner,
    steps,
  };
}

export function view(e: Election): View {
  const { count, ...rest } = e;
  return { ...rest, result: result(e) };
}
export const exampleEmails =
  "alex@example.com\nblair@example.com\ncasey@example.com\ndrew@example.com\neden@example.com";
export function samples() {
  const make = (
    title: string,
    choices: string[],
    rows: number[][],
    closed = false,
  ) => {
    let e = draft({ title, choices, addresses: exampleEmails });
    if (rows.length) {
      e = update(e, { action: "open" });
      e = update(e, { action: "invite" });
      for (const [i, scores] of rows.entries())
        e = update(e, { action: "cast", voter: e.voters[i].id, scores });
      if (closed) e = update(e, { action: "close" });
    }
    return e;
  };
  return [
    make(
      "Who should lead the book club?",
      ["Alice", "Ben", "Cindy"],
      [
        [5, 4, 1],
        [0, 5, 2],
      ],
    ),
    make("Where should we meet next?", ["Library", "Park", "Café"], []),
    make(
      "Which ice cream should we serve?",
      ["Vanilla", "Chocolate", "Mint"],
      [
        [5, 0, 0],
        [5, 4, 1],
        [5, 4, 1],
        [0, 5, 2],
        [0, 5, 2],
      ],
      true,
    ),
  ];
}
