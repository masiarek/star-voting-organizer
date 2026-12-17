// Run only with npm run dev in a disposable workspace.
import { strict as assert } from "node:assert";
const base = "http://127.0.0.1:5173";
const url = base + "/api/workspace";
const login = await fetch(base + "/signin-with-chatgpt?return_to=/", {
  redirect: "manual",
});
const cookie = login.headers.get("set-cookie").split(";")[0];
const headers = {
  cookie,
  "content-type": "application/json",
  "x-organizer": "practice",
};
const post = (body, extra = {}) =>
  fetch(url, {
    method: "POST",
    headers: { ...headers, ...extra },
    body: JSON.stringify(body),
  });
const workspace = () => fetch(url, { headers }).then((r) => r.json());
assert.equal((await fetch(url)).status, 401);
assert.equal((await post({}, { "x-organizer": "" })).status, 403);
assert.equal((await post({}, { "sec-fetch-site": "cross-site" })).status, 403);
if (!(await workspace()).club)
  assert.equal(
    (await post({ action: "register", club: "Example Club", examples: true }))
      .status,
    201,
  );
let current = (
  await (
    await post({
      action: "create",
      draft: {
        title: "Concurrency example",
        choices: ["A", "B"],
        addresses: "a@example.com\nb@example.com",
      },
    })
  ).json()
).election;
const change = (action, props = {}) =>
  post({ action, id: current.id, revision: current.revision, ...props });
async function advance(action) {
  const response = await change(action);
  assert.equal(response.status, 200);
  current = (await response.json()).election;
}
await advance("open");
assert.equal((await change("remove")).status, 400);
await advance("invite");
async function race(calls) {
  const answers = await Promise.all(calls);
  assert.deepEqual(answers.map((r) => r.status).sort(), [200, 409]);
  const record = (await workspace()).elections.find((e) => e.id === current.id);
  assert.equal(record.revision, current.revision + 1);
  current = record;
}
const [first, second] = current.voters.map((v) => v.id);
const cast = (voter) => change("cast", { voter, scores: [5, 2] });
await race([cast(first), cast(first)]);
assert.equal((await cast(first)).status, 400);
assert.equal(current.result, null);
assert.equal("count" in current, false);
await race([change("close"), cast(second)]);
if (current.status === "Open") await advance("close");
const n = current.voters.filter((v) => v.voted).length;
assert.deepEqual(current.result.stars, [5 * n, 2 * n]);
assert.deepEqual(current.result.votes, [n, 0]);
assert.equal((await cast(second)).status, 400);
assert.equal((await change("remove")).status, 200);
console.log("Concurrent ballot and closure tests passed.");
