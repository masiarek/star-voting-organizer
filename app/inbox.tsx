import { useState } from "react";
import { Vote, Mail, Check, CheckCircle2 } from "lucide-react";
import { type Workspace, type View, type Voter } from "../lib/election";
import { practiceEmail } from "../lib/letter";
import { ref, manage, message, type Submit } from "./ui";

export function InboxPage({
  data,
  election,
}: {
  data: Workspace;
  election?: View;
}) {
  const items = (election ? [election] : data.elections).flatMap((e) =>
    e.voters.filter((v) => v.mail).map((v) => ({ e, v })),
  );
  const [all, setAll] = useState(false);
  const pending = items.filter(({ e, v }) => !v.voted && e.status === "Open");
  const shown = all ? items : pending;
  return (
    <>
      <a className="back" href={election ? manage(election) : "#home"}>
        {election ? "Manage election" : "My elections"}
      </a>
      <h1>Practice inbox</h1>
      {election && (
        <p>
          <strong>{election.title}</strong> ·{" "}
          <a href="#inbox">Show all elections</a>
        </p>
      )}
      <p>
        These messages stay here. Open an invitation to vote as a fictional
        member.
      </p>
      <div className="tabs">
        <button aria-pressed={!all} onClick={() => setAll(false)}>
          Waiting <span>{pending.length}</span>
        </button>
        <button aria-pressed={all} onClick={() => setAll(true)}>
          All invitations <span>{items.length}</span>
        </button>
      </div>
      <div className="list">
        {shown.map(({ e, v }) => (
          <a className="letter" key={v.id} href={message(e, v)}>
            <div className="tile">
              <Mail />
            </div>
            <div>
              <strong>{v.email}</strong>
              <small>
                {v.mail > 1 ? "Reminder" : "Invitation"} · {e.title}
              </small>
            </div>
            <span>
              {v.voted
                ? "Voted"
                : e.status === "Closed"
                  ? "Closed"
                  : "Open email"}
            </span>
          </a>
        ))}
        {!shown.length && (
          <div className="empty">
            <h3>{items.length ? "No one is waiting" : "No invitations yet"}</h3>
            <p>
              {items.length
                ? "Return to your election to close voting or review the result."
                : "Open a draft and send practice invitations to see them here."}
            </p>
            <a href={election ? manage(election) : "#home"}>
              {election ? "Manage election" : "My elections"}
            </a>
          </div>
        )}
      </div>
    </>
  );
}

export function Letter({
  club,
  e,
  voter: v,
}: {
  club: string;
  e: View;
  voter: Voter;
}) {
  function download() {
    const text = practiceEmail(
      club,
      e,
      v,
      location.origin + "/#vote/" + e.id + "/" + v.id,
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "message/rfc822" }));
    a.download = "practice-invitation-" + ref(e) + ".eml";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  return (
    <div className="narrow">
      <a className="back" href={"#inbox/" + e.id}>
        Practice inbox
      </a>
      <section className="paper">
        <div className="eyebrow">
          <Mail size={18} />
          {v.mail > 1 ? "Reminder · " + (v.mail - 1) : "Practice invitation"}
        </div>
        <h1>{e.title}</h1>
        <div className="line">
          <span>From</span>
          <strong>{club}</strong>
        </div>
        <div className="line">
          <span>To</span>
          <strong>{v.email}</strong>
        </div>
        <p>
          You’re invited to help {club} choose a winner. Score each choice from
          0 to 5 stars. You can give the same score to more than one choice.
        </p>
        {v.voted ? (
          <div className="hint">
            <CheckCircle2 />
            Your ballot is already counted.
          </div>
        ) : e.status === "Open" ? (
          <a className="btn" href={"#vote/" + e.id + "/" + v.id}>
            Open my ballot
          </a>
        ) : (
          <p>Voting has closed.</p>
        )}
        <p className="hint">
          One practice ballot per invitation. Only this organizer can use this
          simulated email.
        </p>
        <details>
          <summary>Preview in an email app</summary>
          <p>
            Open the saved email in Apple Mail or another reader. The link works
            only inside your private practice workspace.
          </p>
          <button className="secondary" onClick={download}>
            <Mail />
            Save email (.eml)
          </button>
        </details>
      </section>
      <div className="actions">
        <a href={manage(e)}>Manage election</a>
      </div>
    </div>
  );
}

export function Ballot({
  e,
  voter: v,
  submit,
  busy,
}: {
  e: View;
  voter: Voter;
  submit: Submit;
  busy: boolean;
}) {
  const [scores, score] = useState<number[]>(e.choices.map(() => -1));
  const [review, show] = useState(false);
  const ready = scores.every((s) => s >= 0);
  return (
    <div className="narrow">
      <a className="back" href={"#inbox/" + e.id}>
        Practice inbox
      </a>
      <section className="paper">
        <div className="eyebrow">
          <Vote size={19} />
          Practice ballot
        </div>
        {v.voted || e.status !== "Open" ? (
          <>
            <h1>{v.voted ? "Ballot recorded" : "Voting has closed"}</h1>
            <p>
              {v.voted
                ? "That invitation has been used. The count will appear when the organizer closes voting."
                : e.title}
            </p>
            <div className="actions">
              <a className="btn" href={manage(e)}>
                Manage election
              </a>
              {e.status === "Open" &&
                e.voters.some((m) => m.mail && !m.voted) && (
                  <a href={"#inbox/" + e.id}>Next invitation</a>
                )}
            </div>
          </>
        ) : (
          <>
            <h1>{review ? "Review your ballot" : e.title}</h1>
            <p>
              {review
                ? e.title
                : "Give 5 stars for strongest support and 0 for none. Equal scores are fine."}
            </p>
            <p>
              Voting as <strong>{v.email}</strong>
            </p>
            {e.choices.map((choice, i) =>
              review ? (
                <div key={i} className="line">
                  <strong>{choice}</strong>
                  <span>{scores[i]} stars</span>
                </div>
              ) : (
                <fieldset key={i}>
                  <legend>{choice}</legend>
                  <div className="marks">
                    {[0, 1, 2, 3, 4, 5].map((n) => (
                      <label key={n}>
                        <input
                          type="radio"
                          name={"score-" + i}
                          value={n}
                          checked={scores[i] === n}
                          onChange={() =>
                            score(scores.map((x, j) => (j === i ? n : x)))
                          }
                        />
                        <span>{n}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ),
            )}
            <p className="hint">
              {review
                ? "Once cast, this practice ballot can’t be changed."
                : "Equal scores for the finalists count as equal support in the runoff."}
            </p>
            <div className="actions">
              {review ? (
                <>
                  <button className="secondary" onClick={() => show(false)}>
                    Edit scores
                  </button>
                  <button
                    disabled={busy}
                    onClick={() =>
                      submit(
                        {
                          action: "cast",
                          id: e.id,
                          revision: e.revision,
                          voter: v.id,
                          scores,
                        },
                        () => {
                          score([]);
                          window.scrollTo(0, 0);
                        },
                      )
                    }
                  >
                    <Check />
                    Cast ballot
                  </button>
                </>
              ) : (
                <button
                  disabled={!ready}
                  onClick={() => {
                    show(true);
                    window.scrollTo(0, 0);
                  }}
                >
                  Review ballot
                </button>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
