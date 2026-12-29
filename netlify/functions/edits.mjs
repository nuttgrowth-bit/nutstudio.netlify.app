// netlify/functions/edits.mjs
// Saved texts, pictures and links of the site, edited on the page itself.
// GET  /api/edits        -> { id: value } for everything saved (public)
// POST /api/edits        -> { id, v } saves one item, v:null puts the original back (x-admin-key)
// POST /api/edits?file   -> the body is a picture or a clip, answers { id } (x-admin-key)
// GET  /_blob/<id>       -> that file
import { getStore } from "@netlify/blobs";
import { timingSafeEqual, createHash, createHmac, randomUUID } from "node:crypto";

const KINDS = new Set(["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm"]);
const ID = /^[a-z]-#?[A-Za-z0-9_-]{1,40}$/;
const say = (status, body) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const sha = (s) => createHash("sha256").update(String(s)).digest();
const owner = (req) => {
  const key = process.env.ADMIN_KEY;
  return !!key && timingSafeEqual(sha(req.headers.get("x-admin-key") || ""), sha(key));
};

export default async (req) => {
  const url = new URL(req.url);
  if (url.pathname.startsWith("/_blob/")) {
    const id = url.pathname.slice(7);
    if (!/^[0-9a-f-]{36}$/.test(id)) return new Response("Not found", { status: 404 });
    const f = await getStore("nut-files").getWithMetadata(id, { type: "arrayBuffer" });
    if (!f) return new Response("Not found", { status: 404 });
    const type = KINDS.has(f.metadata.type) ? f.metadata.type : "application/octet-stream";
    const head = { "Content-Type": type, "X-Content-Type-Options": "nosniff", "Accept-Ranges": "bytes", "Cache-Control": "public, max-age=31536000, immutable" };
    // Safari plays a clip only when it can ask for a part of it
    const size = f.data.byteLength, r = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") || "");
    if (r && (r[1] || r[2])) {
      const from = r[1] ? +r[1] : Math.max(0, size - +r[2]), to = r[1] && r[2] ? Math.min(+r[2], size - 1) : size - 1;
      if (from > to) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
      return new Response(f.data.slice(from, to + 1), { status: 206, headers: { ...head, "Content-Range": `bytes ${from}-${to}/${size}` } });
    }
    return new Response(f.data, { headers: head });
  }

  const store = getStore({ name: "nut-edits", consistency: "strong" });
  if (req.method === "GET") {
    const { blobs } = await store.list();
    const all = await Promise.all(blobs.map(async (b) => [decodeURIComponent(b.key), await store.get(b.key, { type: "json" })]));
    return say(200, Object.fromEntries(all.filter((x) => x[1])));
  }
  if (req.method !== "POST") return say(405, { ok: false, error: "method" });
  if (!owner(req)) return say(401, { ok: false, error: "unauthorized" });

  if (url.searchParams.has("file")) {
    const type = (req.headers.get("content-type") || "").split(";")[0];
    if (!KINDS.has(type)) return say(415, { ok: false, error: "type" });
    const data = await req.arrayBuffer();
    if (!data.byteLength) return say(400, { ok: false, error: "empty" });
    const id = randomUUID();
    await getStore("nut-files").set(id, data, { metadata: { type } });
    return say(200, { ok: true, id });
  }
  const body = await req.json().catch(() => null);
  if (body && body.check === true) {   // the page asks before it shows the tools, and the owner gets the pass to the panel (read by admin-gate.js)
    const age = 30 * 86400, t = Math.floor(Date.now() / 1000) + age, sig = createHmac("sha256", process.env.ADMIN_KEY).update("nut-panel." + t).digest("hex");
    const ok = say(200, { ok: true });
    ok.headers.append("Set-Cookie", `nut_panel=${t}.${sig}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Strict`);
    return ok;
  }
  if (!body || typeof body.id !== "string" || !ID.test(body.id)) return say(400, { ok: false, error: "id" });
  const key = encodeURIComponent(body.id);
  if (body.v === null) await store.delete(key);
  else if (typeof body.v === "object" && JSON.stringify(body.v).length < 400000) await store.setJSON(key, body.v);
  else return say(400, { ok: false, error: "value" });
  return say(200, { ok: true });
};

export const config = { path: ["/api/edits", "/_blob/*"] };
