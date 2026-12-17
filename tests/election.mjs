import test from "node:test";
import assert from "node:assert/strict";
import {
  draft,
  update,
  view,
  result,
  roster,
  samples,
  exampleEmails,
} from "../lib/election.ts";

const fields = {
  title: "Snack?",
  choices: ["A", "B", "C"],
  addresses: exampleEmails,
};
const start = (choices = fields.choices) =>
  update(update(draft({ ...fields, choices }), { action: "open" }), {
    action: "invite",
  });
const cast = (e, i, scores) =>
  update(e, { action: "cast", voter: e.voters[i].id, scores });
const finish = (e) => update(e, { action: "close" });

test("blank lines, mixed case and duplicates", () => {
  assert.equal(roster("  Alex@EXAMPLE.com \n\n")[0].email, "alex@example.com");
  assert.throws(
    () => roster("a@example.com\n\nA@example.com"),
    /Line 3 repeats line 1/,
  );
  for (const s of [
    "a@other.test",
    "max @example.com",
    "a..b@example.com",
    "name",
    "hello@EXAMPLE.com.invalid",
  ])
    assert.throws(() => roster(s));
  assert.throws(() =>
    roster(Array.from({ length: 51 }, (_, i) => i + "@example.com").join("\n")),
  );
});
test("save and revise draft, stop an empty opening, freeze the setup", () => {
  const d = draft({ ...fields, addresses: "" });
  assert.throws(() => update(d, { action: "open" }));
  assert.throws(() => draft({ ...fields, choices: ["A", " a "] }));
  assert.throws(() => draft({ ...fields, choices: ["Z"] }));
  const changed = update(d, { action: "save", draft: fields });
  assert.equal(d.id, changed.id);
  const e = update(changed, { action: "open" });
  assert.deepEqual([...e.draw].sort(), [0, 1, 2]);
  assert.throws(() => update(e, { action: "save", draft: fields }));
  assert.throws(() => cast(e, 0, [1, 2, 3]));
  assert.throws(() => update(e, { action: "remind" }));
});
test("no score leakage, reminders skip cast ballots and give no additional vote", () => {
  const e = cast(start(), 0, [5, 3, 0]);
  assert.equal(view(e).result, null);
  assert.equal("count" in view(e), false);
  const r = update(e, { action: "remind" });
  assert.deepEqual(
    r.voters.map((v) => v.mail),
    [1, 2, 2, 2, 2],
  );
  assert.throws(() => cast(r, 0, [0, 1, 2]));
  assert.throws(() => update(r, { action: "invite" }));
  assert.deepEqual(r.count, e.count);
});
test("whole numbers required, including a deliberate zero", () => {
  const e = start();
  for (const row of [
    [1, 2],
    [1, 2, null],
    ["1", 2, 1],
    [-1, 0, 4],
    [6, 0, 0],
    [0, 0, 2.5],
  ])
    assert.throws(() => cast(e, 0, row));
  assert.equal(cast(e, 0, [0, 0, 0]).voters[0].voted, true);
});
test("no votes, no winner. Closed elections reject every mutation", () => {
  const e = finish(start());
  assert.equal(result(e), null);
  for (const action of ["close", "invite", "remind", "open", "save"])
    assert.throws(() => update(e, { action, draft: fields }));
  assert.throws(() => cast(e, 1, [4, 5, 1]));
});
test("the lower scoring finalist wins 3 to 2 on the five ice cream ballots", () => {
  const r = view(samples()[2]).result;
  assert.deepEqual(r.stars, [15, 18, 6]);
  assert.deepEqual(r.pair, [1, 0]);
  assert.deepEqual(r.votes, [2, 3]);
  assert.equal(r.winner, 0);
});
test("three 5–5 ballots still contribute 15 stars per finalist, with a fixed draw", () => {
  let e = start(["Ann", "Bob"]);
  e.draw = [1, 0];
  for (let i = 0; i < 3; i++) e = cast(e, i, [5, 5]);
  const closed = finish(e);
  const r = result(closed);
  assert.deepEqual(r.stars, [15, 15]);
  assert.deepEqual(r.votes, [0, 0]);
  assert.equal(r.equal, 3);
  assert.equal(r.winner, 1);
  assert.deepEqual(result(JSON.parse(JSON.stringify(closed))), r);
});
test("a cutoff tie compares only those tied, before five-star counts", () => {
  let e = start();
  [
    [5, 3, 2],
    [5, 3, 2],
    [5, 0, 2],
  ].forEach((s, i) => (e = cast(e, i, s)));
  const r = result(finish(e));
  assert.deepEqual(r.stars, [15, 6, 6]);
  assert.deepEqual(r.pair, [0, 1]);
  assert.match(r.steps[1], /Matchups won/);
});
test("a runoff tie falls back to score and then five-star support", () => {
  for (const b of [
    [0, 4],
    [0, 5],
  ]) {
    let e = start(["X", "Y"]);
    e = cast(e, 0, [5, 1]);
    e = cast(e, 1, b);
    const r = result(finish(e));
    if (b[1] === 4) assert.equal(r.winner, 0);
    else assert.equal(r.winner, 1);
  }
});
