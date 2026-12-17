"use client";
import { useState, useEffect, useRef, type ReactNode } from "react";
import {
  Star,
  Inbox,
  Vote,
  LogOut,
  CheckCircle2,
  FlaskConical,
  X,
  LifeBuoy,
  Link2,
} from "lucide-react";
import { type Workspace, type View } from "../lib/election";
import { type Submit, type Prompt } from "./ui";
import { Welcome, Dashboard } from "./dashboard";
import { Manage, Editor } from "./manage";
import { InboxPage, Letter, Ballot } from "./inbox";
import { Help } from "./help";

type ResponseData = {
  election?: View;
  removed?: string;
  error?: string;
  club?: string;
  elections?: View[];
};
function Confirmation({
  prompt,
  cancel,
  busy,
}: {
  prompt: Prompt;
  cancel: () => void;
  busy: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dialog.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-labelledby="confirmTitle"
      onCancel={(evt) => {
        evt.preventDefault();
        if (!busy) cancel();
      }}
    >
      <h2 id="confirmTitle">{prompt.title}</h2>
      <p>{prompt.detail}</p>
      <div className="actions">
        <button className="secondary" disabled={busy} onClick={cancel}>
          Cancel
        </button>
        <button
          className={prompt.danger ? "danger" : ""}
          disabled={busy}
          onClick={prompt.accept}
        >
          {prompt.button}
        </button>
      </div>
    </dialog>
  );
}

function ShareOrganizer() {
  const [feedback, setFeedback] = useState("");
  async function copyLink() {
    // Copy the public entry point only, even from a ballot or invitation.
    const home = new URL("/", window.location.origin).href;
    try {
      await navigator.clipboard.writeText(home);
      setFeedback("Sign-up link copied");
    } catch {
      setFeedback(home);
    }
  }
  return (
    <div className="share">
      <button className="plain" onClick={copyLink}>
        <Link2 /> Copy sign-up link
      </button>
      <div role="status">
        {feedback.startsWith("https://") || feedback.startsWith("http://") ? (
          <input
            aria-label="Sign-up link"
            readOnly
            value={feedback}
            onFocus={(ev) => ev.target.select()}
          />
        ) : (
          feedback
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [data, setData] = useState<Workspace>();
  const [local, setLocal] = useState(false);
  const [needsLogin, setLogin] = useState(false);
  const [route, setRoute] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, say] = useState("");
  const [error, fail] = useState("");
  const [prompt, ask] = useState<Prompt | null>(null);
  useEffect(() => {
    setLocal(["localhost", "127.0.0.1"].includes(location.hostname));
    function navigate() {
      setRoute(location.hash.slice(1));
      fail("");
      ask(null);
      window.scrollTo(0, 0);
    }
    navigate();
    window.addEventListener("hashchange", navigate);
    const ac = new AbortController();
    fetch("/api/workspace", { cache: "no-store", signal: ac.signal })
      .then(async (r) => {
        if (r.status === 401) return setLogin(true);
        if (!r.ok) throw Error();
        setData(await r.json());
      })
      .catch(() => {
        if (!ac.signal.aborted)
          fail("Unable to open your workspace. Try reloading.");
      });
    return () => {
      window.removeEventListener("hashchange", navigate);
      ac.abort();
    };
  }, []);
  useEffect(() => {
    if (notice) {
      const n = setTimeout(() => say(""), 6500);
      return () => clearTimeout(n);
    }
  }, [notice]);
  const submit: Submit = async (body, after) => {
    if (busy) return;
    setBusy(true);
    fail("");
    say("");
    try {
      const r = await fetch("/api/workspace", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Organizer": "practice",
        },
        body: JSON.stringify(body),
      });
      if (r.status === 401) {
        setLogin(true);
        setData(undefined);
        return;
      }
      const next = (await r.json()) as ResponseData;
      if (!r.ok) {
        fail(next.error || "Please check your entries.");
        window.scrollTo(0, 0);
        return;
      }
      if (next.club && next.elections)
        setData({ club: next.club, elections: next.elections });
      else if (next.election || next.removed)
        setData(
          (current) =>
            current && {
              ...current,
              elections: next.removed
                ? current.elections.filter((e) => e.id !== next.removed)
                : [
                    next.election!,
                    ...current.elections.filter(
                      (e) => e.id !== next.election!.id,
                    ),
                  ],
            },
        );
      else throw Error();
      after(next);
    } catch {
      fail(
        "Could not confirm the change. Reload to check before trying again.",
      );
      window.scrollTo(0, 0);
    } finally {
      ask(null);
      setBusy(false);
    }
  };
  const [page, id, vid] = route.split("/");
  const e = data?.elections.find((e) => e.id === id);
  const voter = e?.voters.find((v) => v.id === vid && v.mail > 0);
  const mailCount = data?.elections.reduce(
    (n, p) =>
      n +
      (p.status === "Open"
        ? p.voters.filter((v) => v.mail && !v.voted).length
        : 0),
    0,
  );
  let body: ReactNode;
  if (page === "help") body = <Help />;
  else if (needsLogin)
    body = <Welcome submit={submit} signInNeeded busy={busy} />;
  else if (!data)
    body = error ? null : <p role="status">Opening your workspace…</p>;
  else if (!data.club) body = <Welcome submit={submit} busy={busy} />;
  else if (!page || page === "home") body = <Dashboard data={data} />;
  else if (
    page === "new" ||
    (page === "edit" && e?.status === "Draft") ||
    (page === "copy" && e)
  )
    body = (
      <Editor
        key={route}
        submit={submit}
        busy={busy}
        e={e}
        copy={page === "copy"}
        say={say}
      />
    );
  else if (page === "election" && e)
    body = <Manage e={e} submit={submit} busy={busy} ask={ask} say={say} />;
  else if (page === "inbox" && (!id || (e && !vid)))
    body = <InboxPage key={route} data={data} election={e} />;
  else if (page === "inbox" && e && voter)
    body = <Letter club={data.club} e={e} voter={voter} />;
  else if (page === "vote" && e && voter)
    body = (
      <Ballot key={route} e={e} voter={voter} submit={submit} busy={busy} />
    );
  else
    body = (
      <section className="paper">
        <h1>Page unavailable</h1>
        <p>Check your workspace for the latest election status.</p>
        <a href="#home">My elections</a>
      </section>
    );
  return (
    <>
      <header>
        <div className="wrap bar">
          <a className="brand" href="#home">
            <Star size={32} strokeWidth={1.7} fill="currentColor" />
            STAR Voting <span>Organizer</span>
          </a>
          <nav aria-label="Main">
            {data?.club && (
              <>
                <a
                  className={
                    !["inbox", "vote", "help"].includes(page) ? "current" : ""
                  }
                  href="#home"
                >
                  <Vote />
                  My elections
                </a>
                <a href="#inbox" className={page === "inbox" ? "current" : ""}>
                  <Inbox />
                  Practice inbox{!!mailCount && <b>{mailCount}</b>}
                </a>
              </>
            )}
            <a href="#help" className={page === "help" ? "current" : ""}>
              <LifeBuoy />
              Help
            </a>
          </nav>
          {data && (
            <a
              title="Sign out"
              className="exit"
              href="/signout-with-chatgpt?return_to=%2F"
              target="_top"
            >
              <LogOut size={18} />
              Sign out
            </a>
          )}
        </div>
      </header>
      <main className="wrap">
        {local && (
          <p className="local">
            Local preview · Sign-in uses a test profile. Data stays on this Mac.
          </p>
        )}
        {error && (
          <div role="alert" className="alert">
            <span>
              {error}{" "}
              <button className="plain" onClick={() => location.reload()}>
                Reload
              </button>
            </span>
            <button
              className="icon"
              aria-label="Dismiss error"
              onClick={() => fail("")}
            >
              <X />
            </button>
          </div>
        )}
        {notice && (
          <div role="status" className="notice">
            <CheckCircle2 />
            {notice}
            <button
              className="icon"
              aria-label="Dismiss message"
              onClick={() => say("")}
            >
              <X />
            </button>
          </div>
        )}
        {body}
      </main>
      <footer className="wrap">
        <span>
          <FlaskConical size={17} />
          Practice only · Fictional voters
        </span>
        {!local && <ShareOrganizer key={route} />}
        <a href="#help">Organizer help</a>
      </footer>
      {prompt && (
        <Confirmation prompt={prompt} busy={busy} cancel={() => ask(null)} />
      )}
    </>
  );
}
