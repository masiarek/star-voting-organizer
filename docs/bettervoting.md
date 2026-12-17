# What the BetterVoting issues tell us

[Open Organizer](https://star-voting-organizer.mobileoleander3.chatgpt.site/) · [Report an Organizer problem](https://github.com/masiarek/star-voting-organizer/issues/new/choose)

I screened 933 [BetterVoting issues](https://github.com/Equal-Vote/bettervoting/issues) on 17 December 2026. The first priority for this prototype is to make it possible to leave the computer, come back and finish the poll. The second is to make a missing invitation easy to explain. A voter should never gain another ballot when they ask for a reminder.

## Triage

This is a keyword screen of titles, then descriptions, giving each issue its first matching topic. Categories overlap in practice. Open and closed are GitHub states on the review date. No production problem was independently reproduced. The notes below draw on selected reports and proposals, including closed issues that provide regression examples.

| First matching topic | Open | Closed |
| --- | ---: | ---: |
| Invitations and email | 68 | 52 |
| Voter access and list | 17 | 23 |
| Account and management | 77 | 92 |
| Election lifecycle | 24 | 34 |
| Ballot, count and reports | 132 | 161 |
| Remaining topics | 92 | 161 |
| All issues | 410 | 523 |

## First walkthrough

| What to try | What to look for in Organizer | BetterVoting reports |
| --- | --- | --- |
| Start a workspace, sign out and return | Give the organizer an obvious first action. Keep management attached to the signed-in account even when the first action was a shortcut. | [#525](https://github.com/Equal-Vote/bettervoting/issues/525) [#889](https://github.com/Equal-Vote/bettervoting/issues/889) [#1418](https://github.com/Equal-Vote/bettervoting/issues/1418) [#1839](https://github.com/Equal-Vote/bettervoting/issues/1839) |
| Make two drafts with the same title | Distinguish them by reference and status. Find a draft again after leaving the editor. | [#488](https://github.com/Equal-Vote/bettervoting/issues/488) [#822](https://github.com/Equal-Vote/bettervoting/issues/822) [#1170](https://github.com/Equal-Vote/bettervoting/issues/1170) |
| Paste a list with a trailing newline, a repeated address and a typo | Ignore empty lines. Identify the bad rows, keep the input and reject a partial save. Keep one practice place per unique address. | [#625](https://github.com/Equal-Vote/bettervoting/issues/625) [#743](https://github.com/Equal-Vote/bettervoting/issues/743) [#1513](https://github.com/Equal-Vote/bettervoting/issues/1513) |
| Try opening an empty draft, then open one with voters | A draft can be empty. Opening needs a roster. Show a separate invitation action, an exact count and where the messages went. | [#887](https://github.com/Equal-Vote/bettervoting/issues/887) [#1558](https://github.com/Equal-Vote/bettervoting/issues/1558) [#1747](https://github.com/Equal-Vote/bettervoting/issues/1747) |
| Open a practice email twice before voting | Reading a message never casts a ballot. A reminder reaches only those still waiting. Two of three already voted means one reminder. | [#462](https://github.com/Equal-Vote/bettervoting/issues/462) [#1287](https://github.com/Equal-Vote/bettervoting/issues/1287) [#1809](https://github.com/Equal-Vote/bettervoting/issues/1809) |
| Submit from two tabs, or refresh after submitting | Record the aggregate and mark the invitation used together. Reject stale operations and let the organizer reload the saved state. | [#1356](https://github.com/Equal-Vote/bettervoting/issues/1356) [#1369](https://github.com/Equal-Vote/bettervoting/issues/1369) |
| Look for scores while voting is open | Only participation is visible. An invitation contains no scores. Storing an aggregate still leaves disclosure risks in a small group. | [#500](https://github.com/Equal-Vote/bettervoting/issues/500) [#890](https://github.com/Equal-Vote/bettervoting/issues/890) [#1795](https://github.com/Equal-Vote/bettervoting/issues/1795) |
| Finish early and recount a tie | Confirm the close, prevent more votes and show the same tie decision on every reload. | [#442](https://github.com/Equal-Vote/bettervoting/issues/442) [#787](https://github.com/Equal-Vote/bettervoting/issues/787) [#812](https://github.com/Equal-Vote/bettervoting/issues/812) [#1417](https://github.com/Equal-Vote/bettervoting/issues/1417) |
| Copy or remove an election | Copy only the question and choices. Keep the new roster empty. Remove the original practice data only after confirmation. | [#630](https://github.com/Equal-Vote/bettervoting/issues/630) [#1667](https://github.com/Equal-Vote/bettervoting/issues/1667) [#1810](https://github.com/Equal-Vote/bettervoting/issues/1810) |

## Before offering delivery to other people

- **A real voter needs a separate entrance.** A private organizer URL would strand the recipient at the owner sign-in. Decide how a voter proves access, how recovery works and when old invitations expire. Test forwarded links and link scanners. See [#1809](https://github.com/Equal-Vote/bettervoting/issues/1809) and [#1359](https://github.com/Equal-Vote/bettervoting/issues/1359).
- **Sending and receiving are different events.** Plan a test message, retries with a single delivery record, bounce handling, abuse limits and a visible outcome. Never label a provider request as delivered. See [#1018](https://github.com/Equal-Vote/bettervoting/issues/1018) [#1083](https://github.com/Equal-Vote/bettervoting/issues/1083) [#1271](https://github.com/Equal-Vote/bettervoting/issues/1271) [#1333](https://github.com/Equal-Vote/bettervoting/issues/1333).
- **Agree on the time zone and end rule.** Manual closing is the first exercise. Scheduled openings, late delivery and early closure need separate tests. See [#497](https://github.com/Equal-Vote/bettervoting/issues/497) and [#1304](https://github.com/Equal-Vote/bettervoting/issues/1304).
- **Set a retention period before collecting contact information.** Deleting a demo is useful practice. Backups, legal retention and access by other officers need decisions. See [#1810](https://github.com/Equal-Vote/bettervoting/issues/1810) [#1100](https://github.com/Equal-Vote/bettervoting/issues/1100).

The [BetterVoting voter guide](https://docs.bettervoting.com/help/voter_troubleshooting.html) explains invitation problems in its own product. Thanks to BetterVoting contributors for the examples. These are independent design choices for a fictional practice exercise.

## Repeat the screen

Run from the repository root. The script emits counts only.

```sh
gh issue list --repo Equal-Vote/bettervoting --state all --limit 4000 --json number,title,state,body | node scripts/review-issues.mjs
```
