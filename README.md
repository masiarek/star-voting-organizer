# STAR Voting Organizer

[Open STAR Voting Organizer](https://star-voting-organizer.mobileoleander3.chatgpt.site/) · [Report a problem](https://github.com/masiarek/star-voting-organizer/issues/new/choose) · [BetterVoting review](docs/bettervoting.md)

Practice managing a one-winner STAR vote from a saved draft to the final count. This is a separate teaching project. Use only made-up names and addresses at example.com. All invitations stay in a practice inbox. There is no assurance of eligibility or ballot secrecy.

The [Lab](https://masiarek.github.io/star-secure-spec/phase1/play.html) explores the arithmetic. The [Room](https://star-voting-room.mobileoleander3.chatgpt.site/) lets a class practice together. Organizer lets one person rehearse both sides of an invitation. The [STAR Secure research project](https://masiarek.github.io/star-secure-spec/) is separate.

## First visit

1. Anyone with a ChatGPT account can sign in and create a separate organizer profile. Choose a fictional practice group and keep the sample elections enabled. Use the same account to come back on another computer.
2. Try **Manage** for the open book club vote. Two of five fictional members have already voted. Send three reminders and open **Practice inbox**. Each reminder updates the original invitation.
3. Open a message. To inspect it in a mail reader, choose **Preview in an email app** and save the example email. Only the organizer who created that election can use its link.
4. Score the choices, check the ballot and cast it. Choose **Manage election**, then **Close voting** and confirm. No totals appear before closure. To run again, copy just the question and choices to a fresh draft.

For your own example, choose **New election**. Try the snack example or add up to six choices and up to 50 fictional voters. A draft can have an empty list. Opening requires at least one voter. Sending messages is a separate action. Each email has one practice place. Each organizer plays every role in their own simulation. Use **Copy sign-up link** to share the homepage. Your elections and test messages stay in your workspace. The source code on GitHub is public and holds none of that data.

## Check the arithmetic

In the finished example five ballots score Vanilla, Chocolate and Mint. The rows are (5,0,0), two copies of (5,4,1) and two copies of (0,5,2). Chocolate gets 18 stars, Vanilla 15 and Mint 6. Three ballots score Vanilla above Chocolate and two prefer Chocolate. Vanilla wins 3–2.

For this exercise every choice needs a whole score from 0 to 5. The saved opening draw resolves ties that survive the [practice tiebreaks](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/Tie_Breaking_STAR/index.html#which-round-tied). No ballots means no winner. Three 5–5 ballots give both finalists 15 stars and three equal preferences. The runoff is 0–0 before tiebreaks.

## Development

See [Mac setup and hosting](docs/mac.md) for local startup and production gaps. The hosted version uses Sites identity and Cloudflare D1. The server restricts each operation to the signed-in owner. A conditional update writes participation and aggregate counts together. The application saves no individual score rows. Test addresses, aggregate counts and participation remain visible to the service. An organizer can remove a draft or closed exercise.

Run checks from the repository root after installation. The last two commands need a running **local** preview with a disposable workspace. The browser check also requires Playwright Chromium and WebKit.

```sh
node_modules/.bin/tsc --noEmit
node --test tests/election.mjs
npm run build
node tests/workspaces.mjs
node tests/concurrency.mjs
uv run --no-project --with playwright python tests/browser.py
```

The workspace test runs the built Worker with two invented identities in an isolated local database. The concurrency test exercises competing writes. The browser exercise covers both organizer and voter screens. Passing these tests gives no evidence of external email delivery, real voter authentication or election security.

## Licence

Free to use, change and republish under the [MIT licence](https://github.com/masiarek/star-voting-organizer/blob/main/LICENSE). The vendored `scripts/vite/sites-vite-plugin.ts` keeps its [own MIT notice](scripts/vite/sites-vite-plugin.LICENSE).
