import { useState } from "react";
import {
  Vote,
  Plus,
  Search,
  UserRound,
  SquarePen,
  LockKeyhole,
  UsersRound,
  FlaskConical,
  BookOpenCheck,
} from "lucide-react";
import { type Workspace } from "../lib/election";
import {
  signIn,
  ref,
  count,
  manage,
  date,
  addresses,
  Status,
  type Submit,
} from "./ui";
import BallotArt from "./illustration";

export function Welcome({
  submit,
  busy,
  signInNeeded = false,
}: {
  submit: Submit;
  busy: boolean;
  signInNeeded?: boolean;
}) {
  const [club, name] = useState("Book Club");
  const [examples, seed] = useState(true);
  return (
    <section className="welcome">
      <div className="intro">
        <div className="eyebrow">
          <FlaskConical size={18} />
          Practice elections
        </div>
        <h1>
          Run a STAR vote
          <br />
          from start to finish.
        </h1>
        <p>
          Set up a ballot, try email invitations and see how your group’s scores
          turn into a winner.
        </p>
        <BallotArt />
      </div>
      <form
        className="paper signup"
        onSubmit={(ev) => {
          ev.preventDefault();
          submit(
            { action: "register", club, examples },
            () => (location.hash = "home"),
          );
        }}
      >
        <div className="symbol">
          <UserRound size={27} />
        </div>
        <h2>{signInNeeded ? "Sign up or sign in" : "Create your workspace"}</h2>
        {signInNeeded ? (
          <>
            <p>
              Anyone with a ChatGPT account can create an organizer profile.
              Returning? Use the same account to find your elections.
            </p>
            <a className="btn full" href={signIn} target="_top">
              Sign in with ChatGPT
            </a>
          </>
        ) : (
          <>
            <p>
              Choose a fictional group name. Each organizer has a separate
              workspace, even if two groups have the same name.
            </p>
            <label htmlFor="group">Practice group name</label>
            <input
              id="group"
              maxLength={50}
              required
              value={club}
              onChange={(ev) => name(ev.target.value)}
            />
            <label className="check">
              <input
                type="checkbox"
                checked={examples}
                onChange={(ev) => seed(ev.target.checked)}
              />
              <span>
                Include three sample elections
                <small>Try a draft, an open vote and a finished count.</small>
              </span>
            </label>
            <button className="full" disabled={busy}>
              Create organizer profile
            </button>
          </>
        )}
        <div className="hint">
          <LockKeyhole size={18} />
          Invitations stay in your practice inbox. No email leaves this
          workspace.
        </div>
      </form>
    </section>
  );
}

export function Dashboard({ data }: { data: Workspace }) {
  const [filter, set] = useState("All");
  const [query, search] = useState("");
  const shown = data.elections.filter(
    (e) =>
      (filter === "All" || e.status === filter) &&
      (e.title + " " + ref(e))
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <div className="heading">
        <div>
          <div className="eyebrow">
            <UsersRound size={17} />
            {data.club}
          </div>
          <h1>My elections</h1>
        </div>
        <a href="#new" className="btn">
          <Plus />
          New election
        </a>
      </div>
      {data.elections.length > 0 ? (
        <>
          <div className="tools">
            <div className="tabs" role="group" aria-label="Election status">
              {["All", "Open", "Draft", "Closed"].map((s) => (
                <button
                  key={s}
                  aria-pressed={s === filter}
                  onClick={() => set(s)}
                >
                  {s}{" "}
                  <span>
                    {
                      data.elections.filter(
                        (e) => s === "All" || e.status === s,
                      ).length
                    }
                  </span>
                </button>
              ))}
            </div>
            <div className="search">
              <Search size={18} />
              <input
                placeholder="Find an election"
                aria-label="Find an election"
                value={query}
                onChange={(ev) => search(ev.target.value)}
              />
            </div>
          </div>
          <div className="list">
            {shown.map((e) => (
              <article className="entry" key={e.id}>
                <div className={"tile " + e.status}>
                  {e.status === "Open" ? (
                    <Vote />
                  ) : e.status === "Draft" ? (
                    <SquarePen />
                  ) : (
                    <BookOpenCheck />
                  )}
                </div>
                <div className="title">
                  <h3>
                    <a href={manage(e)}>{e.title}</a>
                  </h3>
                  <small>
                    #{ref(e)} · {date(e.created)}
                  </small>
                </div>
                <Status e={e} />
                <div className="progress">
                  {e.status === "Draft" ? (
                    addresses(e.voters.length)
                  ) : (
                    <>
                      {count(e)} of {e.voters.length} voted
                      <progress value={count(e)} max={e.voters.length} />
                    </>
                  )}
                </div>
                <a className="btn secondary" href={manage(e)}>
                  {e.status === "Closed"
                    ? "Results"
                    : e.status === "Draft"
                      ? "Review"
                      : "Manage"}
                </a>
              </article>
            ))}
            {!shown.length && (
              <div className="empty">
                No matches.{" "}
                <button
                  className="plain"
                  onClick={() => {
                    search("");
                    set("All");
                  }}
                >
                  Show all elections
                </button>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="paper">
          <h2>Create your first ballot</h2>
          <p>
            Write a question and add 2 to 6 choices. Save a draft to return to
            it later.
          </p>
          <a href="#new">Start a draft</a>
        </div>
      )}
      <aside className="banner">
        <div>
          <h2>Try the voter’s side</h2>
          <p>
            Open a fictional invitation, score each choice and return here to
            close voting. Other organizers have their own practice inboxes.
          </p>
          <a href="#inbox">Go to practice inbox</a>
        </div>
        <BallotArt />
      </aside>
    </>
  );
}
