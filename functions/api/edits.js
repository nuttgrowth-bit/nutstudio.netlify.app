// Cloudflare Pages: saved texts, pictures and links of the site (twin of netlify/functions/edits.mjs).
// Bindings: NUT_DB (D1) keeps the edits, WORKS_KV keeps the pictures, ADMIN_KEY is the panel's key.
import { same, pass, holds } from "../_key.js";
const KINDS = new Set(["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm"]);
const ID = /^[a-z]-#?[A-Za-z0-9_-]{1,40}$/;
const say = (status, body) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export async function onRequestGet({ env }) {
  try {
    const { results } = await env.NUT_DB.prepare("SELECT id, v FROM edits").all();
    return say(200, Object.fromEntries(results.map((r) => [r.id, JSON.parse(r.v)])));
  } catch { return say(200, {}); }   // nothing saved yet
}
export async function onRequestPost({ request, env }) {
  const json = (request.headers.get("content-type") || "").startsWith("application/json"), body = json ? await request.json().catch(() => null) : null;
  if (body && typeof body.setup === "string") return say(410, { ok: false, error: "link" });
  if (body && typeof body.login === "string") {
    if (!(await same(body.login.trim(), env.ADMIN_KEY))) return say(401, { ok: false, error: "unauthorized" });
    const ok = say(200, { ok: true });
    ok.headers.append("Set-Cookie", await pass(env.ADMIN_KEY));
    return ok;
  }
  if (!(await holds(request, env.ADMIN_KEY))) return say(401, { ok: false, error: "unauthorized" });
  if (new URL(request.url).searchParams.has("file")) {
    const type = (request.headers.get("content-type") || "").split(";")[0];
    if (!KINDS.has(type)) return say(415, { ok: false, error: "type" });
    const data = await request.arrayBuffer();
    if (!data.byteLength) return say(400, { ok: false, error: "empty" });
    if (data.byteLength > 24e6) return say(413, { ok: false, error: "large" });
    const id = crypto.randomUUID();
    await env.WORKS_KV.put("file/" + id, data, { metadata: { type } });
    return say(200, { ok: true, id });
  }
  if (body && body.check === true) return say(200, { ok: true });
  if (body && body.type === true) return say(200, { key: await env.WORKS_KV.get("type") });
  if (body && /^[\w-]{43}$/.test(body.type || "")) { await env.WORKS_KV.put("type", body.type); return say(200, { ok: true }); }
  if (!body || typeof body.id !== "string" || !ID.test(body.id)) return say(400, { ok: false, error: "id" });
  await env.NUT_DB.prepare("CREATE TABLE IF NOT EXISTS edits (id TEXT PRIMARY KEY, v TEXT NOT NULL)").run();
  if (body.v === null) await env.NUT_DB.prepare("DELETE FROM edits WHERE id = ?").bind(body.id).run();
  else {
    const v = JSON.stringify(body.v);
    if (!body.v || typeof body.v !== "object" || v.length > 400000) return say(400, { ok: false, error: "value" });
    await env.NUT_DB.prepare("INSERT INTO edits (id, v) VALUES (?1, ?2) ON CONFLICT(id) DO UPDATE SET v = ?2").bind(body.id, v).run();
  }
  return say(200, { ok: true });
}
