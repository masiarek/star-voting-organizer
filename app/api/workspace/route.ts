import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../../chatgpt-auth";
import {
  draft,
  Invalid,
  label,
  samples,
  update,
  view,
  type Election,
} from "../../../lib/election";

export const dynamic = "force-dynamic";
const answer = (body: object, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const failed = (error: string, status = 400) => answer({ error }, status);
const conflict = () =>
  failed(
    "This election changed in another tab. Reload to see what was saved.",
    409,
  );
const unauthorized = () =>
  failed("Sign in to access your organizer workspace.", 401);
const profile = (owner: string) =>
  env.DB.prepare("SELECT club FROM organizers WHERE owner=?")
    .bind(owner)
    .first<{ club: string }>();
const insert = (owner: string, e: Election) =>
  env.DB.prepare(
    "INSERT INTO elections(id,owner,revision,contents) VALUES(?,?,?,?)",
  ).bind(e.id, owner, e.revision, JSON.stringify(e));

export async function GET() {
  const owner = (await getChatGPTUser())?.userId;
  if (!owner) return unauthorized();
  const workspace = await profile(owner);
  if (!workspace) return answer({ club: null, elections: [] });
  const rows = await env.DB.prepare(
    "SELECT contents FROM elections WHERE owner=? ORDER BY rowid DESC",
  )
    .bind(owner)
    .all<{ contents: string }>();
  return answer({
    club: workspace.club,
    elections: rows.results.map((r) => view(JSON.parse(r.contents))),
  });
}

export async function POST(req: Request) {
  const owner = (await getChatGPTUser())?.userId;
  if (!owner) return unauthorized();
  // No cross-origin access or form posts. All changes require the signed-in owner.
  const origin = req.headers.get("sec-fetch-site");
  if (
    (origin && origin !== "same-origin") ||
    req.headers.get("x-organizer") !== "practice"
  )
    return failed("Use your organizer page.", 403);
  if (req.headers.get("content-type") !== "application/json")
    return failed("JSON required.", 415);
  if (!req.body || Number(req.headers.get("content-length")) > 16384)
    return failed("Use a shorter request.", 413);
  const stream = req.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0,
    input = "";
  for (;;) {
    const chunk = await stream.read();
    if (chunk.done) break;
    bytes += chunk.value.length;
    if (bytes > 16384) {
      await stream.cancel();
      return failed("Use a shorter request.", 413);
    }
    input += decoder.decode(chunk.value, { stream: true });
  }
  try {
    const change = JSON.parse(input + decoder.decode());
    if (!change || typeof change !== "object")
      return failed("Choose an action.");
    const workspace = await profile(owner);
    if (change.action === "register") {
      if (workspace) return conflict();
      const club = label(change.club, 50, "a practice group name");
      const examples = change.examples === true ? samples() : [];
      await env.DB.batch([
        env.DB.prepare("INSERT INTO organizers(owner,club) VALUES (?,?)").bind(
          owner,
          club,
        ),
        ...[...examples].reverse().map((e) => insert(owner, e)),
      ]);
      return answer({ club, elections: examples.map(view) }, 201);
    }
    if (!workspace) return failed("Create your organizer profile first.", 403);
    if (change.action === "create") {
      const e = draft(change.draft);
      const added = await env.DB.prepare(
        "INSERT INTO elections(id,owner,revision,contents) SELECT ?,?,0,? WHERE (SELECT COUNT(*) FROM elections WHERE owner=?)<30",
      )
        .bind(e.id, owner, JSON.stringify(e), owner)
        .run();
      if (!added.meta.changes)
        return failed(
          "This practice workspace holds 30 elections. Remove a draft or closed election first.",
        );
      return answer({ election: view(e) }, 201);
    }
    if (typeof change.id !== "string" || !Number.isSafeInteger(change.revision))
      return failed("Choose a saved election.");
    const row = await env.DB.prepare(
      "SELECT contents FROM elections WHERE owner=? AND id=?",
    )
      .bind(owner, change.id)
      .first<{ contents: string }>();
    if (!row) return failed("Election not found in your workspace.", 404);
    const current: Election = JSON.parse(row.contents);
    if (current.revision !== change.revision) return conflict();
    if (change.action === "remove") {
      if (current.status === "Open")
        return failed("Close voting before removing this election.");
      const removed = await env.DB.prepare(
        "DELETE FROM elections WHERE owner=? AND id=? AND revision=?",
      )
        .bind(owner, current.id, current.revision)
        .run();
      return removed.meta.changes
        ? answer({ removed: current.id })
        : conflict();
    }
    const next = update(current, change);
    // The single conditional write records the used invitation and totals together.
    const saved = await env.DB.prepare(
      "UPDATE elections SET contents=?,revision=? WHERE owner=? AND id=? AND revision=?",
    )
      .bind(
        JSON.stringify(next),
        next.revision,
        owner,
        current.id,
        current.revision,
      )
      .run();
    return saved.meta.changes ? answer({ election: view(next) }) : conflict();
  } catch (error) {
    if (error instanceof SyntaxError)
      return failed("Check the submitted data.");
    if (error instanceof Invalid) return failed(error.message);
    return failed(
      "Could not confirm the change. Reload before trying again.",
      503,
    );
  }
}
