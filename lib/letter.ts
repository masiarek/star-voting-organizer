// Standalone mail-reader preview. No provider credentials or network transport.
import type { View, Voter } from "./election";
export function practiceEmail(
  club: string,
  election: View,
  voter: Voter,
  link: string,
) {
  const text = [
    club + " invites you to a practice vote.",
    "",
    election.title,
    "",
    "Score each choice from 0 through 5 stars. Equal scores are fine.",
    "You can cast one practice ballot with this invitation.",
    "",
    "Open the practice ballot in your organizer workspace",
    link,
    "",
    "This fictional email works only for the signed-in organizer.",
    "No message was sent to a real voter.",
  ].join("\r\n");
  // Keep every variable except the validated example.com address out of headers.
  const encoded = btoa(String.fromCharCode(...new TextEncoder().encode(text)));
  return [
    "From: STAR Voting Organizer <organizer@example.com>",
    "To: " + voter.email,
    "Subject: Practice vote " + (voter.mail > 1 ? "reminder" : "invitation"),
    "Date: " + new Date().toUTCString(),
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    ...(encoded.match(/.{1,76}/g) ?? []),
    "",
  ].join("\r\n");
}
