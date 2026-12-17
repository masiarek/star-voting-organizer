import { useState, type FormEvent } from "react";
import {
  Star,
  Inbox,
  Plus,
  Mail,
  Copy,
  Trash2,
  Send,
  SquarePen,
  UsersRound,
  X,
} from "lucide-react";
import { exampleEmails, type View, type Draft } from "../lib/election";
import {
  ties,
  ref,
  count,
  manage,
  date,
  addresses,
  Status,
  type Submit,
  type Prompt,
} from "./ui";

const exampleDraft = {
  title: "What should we serve at movie night?",
  choices: ["Popcorn", "Pretzels", "Chips"],
  addresses: exampleEmails,
};
export function Editor({
  e,
  copy,
  busy,
  submit,
  say,
}: {
  e?: View;
  copy: boolean;
  busy: boolean;
  submit: Submit;
  say: (s: string) => void;
}) {
  const [draft, edit] = useState<Draft>(
    e
      ? {
          title: e.title,
          choices: e.choices,
          addresses: copy ? "" : e.voters.map((v) => v.email).join("\n"),
        }
      : { title: "", choices: ["", ""], addresses: "" },
  );
  function save(ev: FormEvent) {
    ev.preventDefault();
    submit(
      e && !copy
        ? { action: "save", id: e.id, revision: e.revision, draft }
        : { action: "create", draft },
      (r) => {
        say("Draft saved. Review the ballot and voter list before opening.");
        location.hash = manage(r.election!);
      },
    );
  }
  return (
    <form onSubmit={save}>
      <a className="back" href={e ? manage(e) : "#home"}>
        {e ? "Back to election" : "My elections"}
      </a>
      <div className="heading">
        <h1>{copy ? "Copy ballot" : e ? "Edit draft" : "New election"}</h1>
        {!e && (
          <button
            type="button"
            className="secondary"
            onClick={() => edit(exampleDraft)}
          >
            Use snack example
          </button>
        )}
      </div>
      <div className="columns">
        <section className="paper">
          <h2>Build the ballot</h2>
          <p>One winner · Each voter gives every choice 0 to 5 stars.</p>
          <label htmlFor="question">Question</label>
          <input
            id="question"
            required
            maxLength={100}
            value={draft.title}
            placeholder="Which book should we read?"
            onChange={(ev) => edit({ ...draft, title: ev.target.value })}
          />
          <div className="label">Choices</div>
          {draft.choices.map((s, i) => (
            <div className="choice" key={i}>
              <b>{String.fromCharCode(65 + i)}</b>
              <input
                aria-label={"Choice " + (i + 1)}
                required
                maxLength={48}
                placeholder={"Choice " + (i + 1)}
                value={s}
                onChange={(ev) =>
                  edit({
                    ...draft,
                    choices: draft.choices.map((c, j) =>
                      j === i ? ev.target.value : c,
                    ),
                  })
                }
              />
              {draft.choices.length > 2 && (
                <button
                  type="button"
                  className="icon"
                  aria-label={"Remove choice " + (i + 1)}
                  onClick={() =>
                    edit({
                      ...draft,
                      choices: draft.choices.filter((_, j) => j !== i),
                    })
                  }
                >
                  <X />
                </button>
              )}
            </div>
          ))}
          {draft.choices.length < 6 && (
            <button
              type="button"
              className="plain"
              onClick={() =>
                edit({ ...draft, choices: [...draft.choices, ""] })
              }
            >
              <Plus />
              Add choice
            </button>
          )}
        </section>
        <section className="paper">
          <h2>Practice voters</h2>
          <p>
            {copy
              ? "The copy starts with no voters, invitations or ballots. "
              : ""}
            Use only fictional addresses ending in <strong>@example.com</strong>
            . Add up to 50, one per line.
          </p>
          <label htmlFor="roster">Email addresses</label>
          <textarea
            rows={6}
            id="roster"
            value={draft.addresses}
            maxLength={4096}
            placeholder={"alex@example.com\nblair@example.com"}
            spellCheck={false}
            onChange={(ev) => edit({ ...draft, addresses: ev.target.value })}
          />
          <button
            type="button"
            className="plain"
            onClick={() =>
              edit({
                ...draft,
                addresses: [
                  draft.addresses.trim(),
                  ...exampleEmails.split("\n").filter(
                    (a) =>
                      !draft.addresses
                        .toLowerCase()
                        .split("\n")
                        .some((v) => v.trim() === a),
                  ),
                ]
                  .filter(Boolean)
                  .join("\n"),
              })
            }
          >
            <UsersRound />
            Add sample voters
          </button>
          <div className="hint">
            <Mail size={18} />
            Saving a draft sends no invitations. You can edit the list until
            voting opens.
          </div>
        </section>
      </div>
      <div className="actions end">
        <a href={e ? manage(e) : "#home"}>Cancel</a>
        <button disabled={busy}>Save draft</button>
      </div>
    </form>
  );
}

export function Manage({
  e,
  submit,
  busy,
  ask,
  say,
}: {
  e: View;
  submit: Submit;
  busy: boolean;
  ask: (p: Prompt) => void;
  say: (s: string) => void;
}) {
  const open = e.status === "Open",
    draft = e.status === "Draft";
  const waiting = e.voters.filter((v) => !v.voted).length;
  const sent = e.voters.some((v) => v.mail > 0);
  function confirm(
    action: string,
    title: string,
    detail: string,
    button: string,
    notice: string,
  ) {
    ask({
      title,
      detail,
      button,
      danger: action === "remove" || action === "close",
      accept: () =>
        submit({ id: e.id, revision: e.revision, action }, () => {
          say(notice);
          if (action === "remove") location.hash = "home";
          else if (action === "invite" || action === "remind")
            location.hash = "#inbox/" + e.id;
          else window.scrollTo(0, 0);
        }),
    });
  }
  return (
    <>
      <a className="back" href="#home">
        My elections
      </a>
      <div className="heading">
        <div>
          <div className="meta">
            <Status e={e} /> #{ref(e)} · {date(e.created)}
          </div>
          <h1>{e.title}</h1>
        </div>
        {open && (
          <button
            className="dangerOutline"
            disabled={busy}
            onClick={() =>
              confirm(
                "close",
                "Close voting?",
                count(e) +
                  " of " +
                  e.voters.length +
                  " voted. Closing stops every remaining invitation and reveals the final count. You can’t reopen this vote.",
                "Close voting now",
                "Voting closed. The count is ready.",
              )
            }
          >
            Close voting
          </button>
        )}
        {draft && (
          <a className="btn secondary" href={"#edit/" + e.id}>
            <SquarePen />
            Edit draft
          </a>
        )}
      </div>
      {draft ? (
        <div className="summary">
          <div>
            <h2>Ready to open?</h2>
            <p>
              {e.voters.length
                ? "Opening fixes the ballot and voter list. Send invitations separately when you’re ready."
                : "Edit the draft to add at least one practice voter."}
            </p>
          </div>
          <button
            disabled={busy || !e.voters.length}
            onClick={() =>
              confirm(
                "open",
                "Open voting?",
                e.choices.length +
                  " choices and " +
                  addresses(e.voters.length) +
                  " will be locked. Invitations are a separate step.",
                "Open voting",
                "Voting is open. No invitations have gone out yet.",
              )
            }
          >
            Open voting
          </button>
        </div>
      ) : open ? (
        <div className="summary">
          <div>
            <h2>
              {count(e)} of {e.voters.length} voted
            </h2>
            <p>
              {!sent
                ? "No invitations yet. Send a separate message to each practice voter."
                : waiting
                  ? "Open the practice inbox to try voting. Scores stay hidden until you close."
                  : "Everyone has voted. Close voting to see the results."}
            </p>
          </div>
          {!sent ? (
            <button
              disabled={busy}
              onClick={() =>
                confirm(
                  "invite",
                  "Send practice invitations?",
                  "The practice inbox will receive one email for each of " +
                    addresses(waiting) +
                    ". No external mail will be sent.",
                  "Send " + waiting + " now",
                  "Invitations added to the practice inbox.",
                )
              }
            >
              <Send />
              Send {waiting} {waiting === 1 ? "invitation" : "invitations"}
            </button>
          ) : waiting > 0 ? (
            <a className="btn" href={"#inbox/" + e.id}>
              <Inbox />
              Open practice inbox
            </a>
          ) : null}
        </div>
      ) : (
        <Results e={e} />
      )}
      <div className="columns">
        <section className="paper">
          <h2>{draft ? "Ballot preview" : "Ballot details"}</h2>
          <p>
            Score every choice from 0 to 5 stars. Equal scores are allowed. The
            two highest totals advance to a runoff.
          </p>
          <div className="preview">
            {e.choices.map((s, i) => (
              <div key={i}>
                <strong>{s}</strong>
                <div className="scale">
                  {[0, 1, 2, 3, 4, 5].map((n) => (
                    <span key={n}>{n}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <details>
            <summary>How are ties settled?</summary>
            <p>
              For a tie at the cutoff, compare the tied choices in pairs. More
              matchups won advances first. A tied runoff favors the higher score
              total.
            </p>
            <p>
              For either remaining tie, compare five-star counts, then use the
              order drawn when voting opens.
            </p>
            {!!e.draw.length && (
              <p>
                <strong>Opening draw</strong> ·{" "}
                {e.draw.map((i) => e.choices[i]).join(" · ")}
              </p>
            )}
            <a href={ties} target="_blank" rel="noreferrer">
              Worked tie examples
            </a>
          </details>
        </section>
        <section className="paper">
          <h2>Voter list</h2>
          <p>
            {addresses(e.voters.length)} ·{" "}
            {e.voters.filter((v) => v.mail).length} invited · {count(e)} voted
          </p>
          {open && sent && waiting > 0 && (
            <button
              disabled={busy}
              className="secondary"
              onClick={() =>
                confirm(
                  "remind",
                  "Remind " + addresses(waiting) + "?",
                  "Only those still waiting get a reminder. Their existing ballot access stays the same.",
                  "Send practice reminders",
                  "Reminders added to the practice inbox.",
                )
              }
            >
              <Mail />
              Remind {addresses(waiting)}
            </button>
          )}
          {e.voters.map((v) => (
            <div className="line" key={v.id}>
              <span>{v.email}</span>
              <span>
                {v.voted
                  ? "Voted"
                  : v.mail
                    ? open
                      ? "Invited"
                      : "No ballot"
                    : "No invite"}
              </span>
            </div>
          ))}
        </section>
      </div>
      <div className="actions">
        <a className="btn secondary" href={"#copy/" + e.id}>
          <Copy />
          Copy ballot
        </a>
        {!open && (
          <button
            className="plain red"
            disabled={busy}
            onClick={() =>
              confirm(
                "remove",
                "Remove this election?",
                "This removes the question, practice addresses, messages and counts from your workspace.",
                "Remove election",
                "Election removed.",
              )
            }
          >
            <Trash2 />
            Remove election
          </button>
        )}
      </div>
    </>
  );
}

function Results({ e }: { e: View }) {
  const r = e.result;
  if (!r)
    return (
      <section className="summary">
        <h2>No ballots received. There is no winner.</h2>
      </section>
    );
  return (
    <section className="paper results">
      <div className="eyebrow">
        <Star fill="currentColor" size={18} />
        Practice result · {r.total} {r.total === 1 ? "ballot" : "ballots"}
      </div>
      <h2>{e.choices[r.winner]} wins</h2>
      <div className="columns">
        <div>
          <h3>Scoring round</h3>
          {r.order.map((i) => (
            <div className="metric" key={i}>
              <div>
                <span>
                  {e.choices[i]}
                  {r.pair.includes(i) && " · finalist"}
                </span>
                <strong>{r.stars[i]} stars</strong>
              </div>
              <progress max={5 * r.total} value={r.stars[i]} />
            </div>
          ))}
        </div>
        <div>
          <h3>Automatic runoff</h3>
          {r.pair.map((i, j) => (
            <div className="metric" key={i}>
              <div>
                <span>Prefer {e.choices[i]}</span>
                <strong>{r.votes[j]}</strong>
              </div>
              <progress max={r.total} value={r.votes[j]} />
            </div>
          ))}
          <div className="line">
            <span>Equal support</span>
            <strong>{r.equal}</strong>
          </div>
        </div>
      </div>
      {r.steps.length > 0 && (
        <div>
          <h3>How the tie was settled</h3>
          {r.steps.map((s, i) => (
            <p key={i}>{s}</p>
          ))}
        </div>
      )}
      <p>
        Each ballot counts for the finalist it scored higher. An equal score
        adds stars to both and records equal support in the runoff.
      </p>
      <a
        href="https://masiarek.github.io/star-voting-library/01_STAR/04_Real_Elections/abstain_bugs/bv11_6xhfp8_full_equal_support.html#try-the-same-ballots"
        target="_blank"
        rel="noreferrer"
      >
        See the 5–5 example
      </a>
    </section>
  );
}
