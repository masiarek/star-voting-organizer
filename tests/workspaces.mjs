// Local integration check for the built Worker. No external API or persistent data.
import { strict as assert } from "node:assert";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { Miniflare } from "miniflare";

const root = resolve("dist/server");
const config = JSON.parse(readFileSync(resolve(root, "wrangler.json"), "utf8"));
const files = readdirSync(root, { recursive: true }).filter(
  (f) => f.endsWith(".js") && f !== config.main,
);
const mf = new Miniflare({
  modulesRoot: root,
  modules: [config.main, ...files].map((f) => ({
    type: "ESModule",
    path: resolve(root, f),
  })),
  compatibilityDate: config.compatibility_date,
  compatibilityFlags: config.compatibility_flags,
  d1Databases: ["DB"],
  cf: false,
  host: "127.0.0.1",
  port: 0,
});

async function request(user, body, status = 200) {
  // Simulate the two distinct identities that Sites passes to the worker.
  const identity = user
    ? {
        "oai-authenticated-user-id": user,
        "oai-authenticated-user-email": user + "@example.com",
      }
    : {};
  const r = await mf.dispatchFetch("http://localhost/api/workspace", {
    headers: {
      ...identity,
      "content-type": "application/json",
      "x-organizer": "practice",
    },
    method: body ? "POST" : "GET",
    body: body ? JSON.stringify(body) : undefined,
  });
  assert.equal(r.status, status);
  assert.match(r.headers.get("cache-control"), /no-store/);
  return r.json();
}

try {
  const db = await mf.getD1Database("DB");
  const schema = readFileSync("drizzle/0000_organizers.sql", "utf8");
  for (const sql of schema.split("--> statement-breakpoint"))
    await db.prepare(sql.trim()).run();
  const register = { action: "register", club: "Example club", examples: true };
  await request(null, null, 401);
  await request(null, register, 401);
  const first = await request("first", register, 201);
  assert.deepEqual(await request("second"), { club: null, elections: [] });
  const second = await request("second", { ...register, examples: false }, 201);
  assert.deepEqual(second.elections, []);
  const open = first.elections.find((e) => e.status === "Open");
  const draft = first.elections.find((e) => e.status === "Draft");
  const waiting = open.voters.find((v) => !v.voted);
  const sameName = await request(
    "second",
    {
      action: "create",
      draft: {
        title: open.title,
        choices: open.choices,
        addresses: waiting.email,
      },
    },
    201,
  );
  assert.notEqual(sameName.election.id, open.id);
  for (const [item, cmd] of [
    [open, { action: "cast", scores: [5, 2, 0], voter: waiting.id }],
    [open, { action: "close" }],
    [open, { action: "remind" }],
    [draft, { action: "remove" }],
    [draft, { action: "open" }],
    [
      draft,
      {
        action: "save",
        draft: { title: "Updated", choices: ["X", "Y"], addresses: "" },
      },
    ],
  ]) {
    const r = await request(
      "second",
      { ...cmd, id: item.id, revision: item.revision },
      404,
    );
    assert.deepEqual(Object.keys(r), ["error"]);
  }
  assert.deepEqual(await request("first"), first);
  assert.deepEqual((await request("second")).elections, [sameName.election]);
  console.log(
    "Two organizer profiles isolated. Anonymous reads and writes rejected. No cross-account updates.",
  );
} finally {
  await mf.dispose();
}
