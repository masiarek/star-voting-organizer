# Where should I run Organizer?

**For a second computer, use [the hosted site](https://star-voting-organizer.mobileoleander3.chatgpt.site/).** Anyone can start their own organizer workspace. Sign in with the same ChatGPT account to return to yours. No router change, home server, new Mac or email provider is needed for this version. The hosted site and its database operate separately from the computer used to write the code. Your GitHub sign-in is needed only for source and issues.

## Try a local copy

The current Intel iMac has ample memory for one person to run the practice app. A Mac mini or Mac Studio can run the same project. Use a current Node.js LTS with npm (the project requires at least Node 22.13), Git and a web browser. Allow a few GB of free disk space for packages and builds. You can use the existing project folder or clone the private repository.

```sh
git clone https://github.com/masiarek/star-voting-organizer.git
cd star-voting-organizer
./Start\ Organizer.command
```

On a Mac with the project already present, double-click **Start Organizer.command**. The script installs missing dependencies, builds the app and prepares a separate local database. Open [the preview](http://127.0.0.1:5173/) in Safari. Choose Sign in with ChatGPT. On this local address the development plugin supplies a fictional test identity. Only the hosted version uses your real ChatGPT sign-in. All local sessions share the test identity.

Leave the terminal open while practicing. Control-C stops the server. Restart with the same script. Local practice data stays under `.wrangler/state/` in this folder. It does not sync to the hosted site. Keep this checkout on an attached drive while running. Never publish a copy of the state directory. Avoid exposing port 5173 or tunneling to this preview. Its simulated sign-in is for this Mac alone.

## If we later host a small pilot at home

I would use an existing always-on Mac mini with wired Ethernet, internal storage for persistent data and a dedicated non-administrator service account. Buying a Studio for this workload alone would add little. A home pilot would be a separate deployment project.

| Need | First decision |
| --- | --- |
| Runtime and identity | Package a production server and database. Replace the local test identity with a verified identity provider and authorize each organizer. The hosted app uses Sites identity and a D1 database. A standalone installation needs equivalents for both. |
| Availability | Enable automatic restart for the service, monitor power and connectivity, and plan for an outage while voting is open. Check [Apple’s sleep settings](https://support.apple.com/guide/mac-help/set-sleep-and-wake-settings-mchle41a6ccd/mac). Do a restore test on another machine. |
| Remote access | Use authenticated private access for the operator. A possible future route is [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/) with an [access policy](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/). An outbound tunnel alone does not decide who can operate the app. |
| Invitations | Design a distinct voter route before enabling delivery. A recipient who registers gets a separate organizer workspace and cannot use another organizer’s practice ballot. Use a verified sending domain, a transactional mail provider, single-use access with expiry and replacement, delivery status, retry limits and abuse controls. Keep provider secrets off the client and out of Git. |
| Privacy and recovery | Use synthetic groups first. Review who can see participation, what to retain and for how long. Test backups, simultaneous submissions and closing during an outage. Small-group totals can disclose individual preferences. |

No system settings, always-on services, tunnels, router rules or sending accounts are required or installed by the local launcher. This rehearsal is unsuitable for consequential decisions.
