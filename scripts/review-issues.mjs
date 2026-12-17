// Pipe in public issue metadata. Keep free text, addresses and screenshots out of the report.
import { readFileSync } from "node:fs";
const items = JSON.parse(readFileSync(0, "utf8"));
const topics = [
  [
    "Invitations and email",
    /e-?mail|invit|remind|bounce|unsubscribe|recipient|spam|delivery|outbox/,
  ],
  [
    "Voter access and list",
    /voter (roll|id|list|access)|eligib|credential|roster|double vot|already voted|voting link/,
  ],
  [
    "Account and management",
    /login|log[- ]?(in|out)|sign[- ]?(up|in|out)|auth|keycloak|password|register|account|dashboard|admin|manag|organi[sz]/,
  ],
  [
    "Election lifecycle",
    /publish|opening|clos(e|ing)|duplicate|draft|schedul|deadline|election (status|state)|timezone|end (time|date)|time zone/,
  ],
  [
    "Ballot, count and reports",
    /ballot|star voting|runoff|tally|counting|abstain|result|pairwise|tiebreak|ranked|score|winner|voting method|candidate|write.in|tie.break/,
  ],
  ["Remaining topics", /./],
];
const summary = topics.map(([title]) => [title, 0, 0]);
for (const item of items) {
  const strings = [item.title, item.body].map((s) =>
    (s || "").replace(/https?:\/\/\S+/g, "").toLowerCase(),
  );
  let index = topics.length - 1;
  for (const s of strings) {
    const match = topics
      .slice(0, -1)
      .findIndex(([, pattern]) => pattern.test(s));
    if (match !== -1) {
      index = match;
      break;
    }
  }
  summary[index][item.state === "OPEN" ? 1 : 2]++;
}
console.log("| First matching topic | Open | Closed |\n| --- | ---: | ---: |");
for (const row of summary) console.log("| " + row.join(" | ") + " |");
console.log(
  "| All issues | " +
    items.filter((i) => i.state === "OPEN").length +
    " | " +
    items.filter((i) => i.state === "CLOSED").length +
    " |",
);
