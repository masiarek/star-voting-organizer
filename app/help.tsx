import { github, ties } from "./ui";

export function Help() {
  return (
    <div className="narrow">
      <a className="back" href="#home">
        Back to Organizer
      </a>
      <h1>Organizer help</h1>
      <section className="paper">
        <h2>Try a vote in five minutes</h2>
        <ol>
          <li>
            Choose <strong>New election</strong>, then{" "}
            <strong>Use snack example</strong>. Save the draft. Each address
            ending in <strong>@example.com</strong> represents one invented
            voter.
          </li>
          <li>
            Choose <strong>Open voting</strong> to fix the rules and list. Then
            send practice invitations. Every email goes to your own practice
            inbox.
          </li>
          <li>
            Open a message. Score each choice, review your marks and cast a
            ballot. Try the next invitation or return to the election.
          </li>
          <li>
            Choose <strong>My elections</strong>, then <strong>Manage</strong>.
            Send reminders to people still waiting, or choose{" "}
            <strong>Close voting</strong> and confirm. This stops voting and
            reveals the results.
          </li>
        </ol>
        <h2>What is STAR?</h2>
        <p>
          Score Then Automatic Runoff. Add the stars for each choice. The top
          two advance. Each ballot supports the finalist it scored higher. Equal
          scores count as equal support. The finalist with more preferences
          wins.
        </p>
        <p>
          <a href={ties}>How ties work</a> ·{" "}
          <a href="https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=snacks&report=steps">
            Try the Lab
          </a>{" "}
          ·{" "}
          <a href="https://star-voting-room.mobileoleander3.chatgpt.site/">
            Practice with a class in the Room
          </a>
        </p>
        <h2>Can I come back on another computer?</h2>
        <p>
          Open this hosted site with the same ChatGPT account. Your group and
          elections are saved there. Reload if another tab made a change.
        </p>
        <h2>Who receives the emails?</h2>
        <p>
          Only your practice inbox. A reminder updates the same invitation. You
          play all the voters. This exercise keeps the address list,
          participation and combined counts. Small groups can reveal
          preferences. Use invented information only.
        </p>
        <p>
          You can remove a draft or closed election from its management page.
          This tool provides no assurance of voter identity, secrecy or
          certification.
        </p>
        <p>
          <a href={github + "/blob/main/docs/bettervoting.md"}>
            BetterVoting design notes
          </a>{" "}
          · <a href={github + "/blob/main/docs/mac.md"}>Hosting on a Mac</a>
        </p>
      </section>
    </div>
  );
}
