// netlify/functions/edits.mjs
// Saved texts, pictures and links of the site, edited on the page itself.
// GET  /api/edits        -> { id: value } for everything saved (public)
// POST /api/edits        -> { id, v } saves one item, v:null puts the original back (owner)
// POST /api/edits?file   -> the body is a picture or a clip, answers { id } (owner)
// POST /api/edits        -> { login } or { setup, number } gives the browser the owner's pass
// GET  /_blob/<id>       -> that file
import { getStore } from "@netlify/blobs";
import { timingSafeEqual, createHash, createPrivateKey, createPublicKey, generateKeyPairSync, randomBytes, randomUUID, scryptSync, sign } from "node:crypto";
import pass from "../lib/pass.cjs";

const KINDS = new Set(["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm"]);
const ID = /^[a-z]-#?[A-Za-z0-9_-]{1,40}$/;
const say = (status, body) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const sha = (s) => createHash("sha256").update(String(s)).digest();
const owner = (req) => pass.holds(req.headers.get("cookie"));

/* ---- the owner's secret number: chosen on /admin through a one-time link, kept only as a salted hash ---- */
// the link carries a random token; only its hash is here, and it works once, before this date
const SETUP = { hash: "1426d4661170cf77930ea7f9df5f97e81b747898d404fe66ed520cf69da7cf0a", until: "2027-01-01T00:00:00Z" };
const admin = () => getStore({ name: "nut-admin", consistency: "strong" });
const plain = (s) => String(s).trim().replace(/[٠-٩]/g, (c) => "٠١٢٣٤٥٦٧٨٩".indexOf(c)).normalize("NFC");
const scrypt = (s, salt) => scryptSync(s, Buffer.from(salt, "hex"), 32).toString("hex");
const signedIn = () => { const ok = say(200, { ok: true }); ok.headers.append("Set-Cookie", pass.make()); return ok; };
// after 5 wrong tries: a minute, then twice as long each time, up to an hour. A try is counted before it is checked.
const login = async (given) => {
  const box = admin(), was = await box.getWithMetadata("tries", { type: "json" }), n = was ? was.data.n : 0;
  const left = n < 5 ? 0 : was.data.t + Math.min(3600, 60 * 2 ** (n - 5)) * 1000 - Date.now();
  if (left > 0) return say(429, { ok: false, minutes: Math.ceil(left / 60000) });
  const { modified } = await box.setJSON("tries", { n: n + 1, t: Date.now() }, was ? { onlyIfMatch: was.etag } : { onlyIfNew: true });
  if (!modified) return say(429, { ok: false, minutes: 1 });
  const rec = await box.get("pass", { type: "json" });   // until a number is chosen, ADMIN_KEY itself opens the panel
  const good = rec ? timingSafeEqual(Buffer.from(scrypt(plain(given), rec.salt)), Buffer.from(rec.hash)) : timingSafeEqual(sha(String(given).trim()), sha(process.env.ADMIN_KEY));
  if (!good) return say(401, { ok: false, error: "unauthorized" });
  await box.delete("tries");
  return signedIn();
};
/* ---- pictures are made on Cloudflare (functions/api/image.js), which has no way to know the owner:
   each request is signed here with a key made and kept in this store, and only its public half can be read ---- */
const signer = async () => {
  const box = admin();
  let k = await box.get("signer");
  if (!k) {
    await box.set("signer", generateKeyPairSync("ed25519").privateKey.export({ type: "pkcs8", format: "der" }).toString("base64"), { onlyIfNew: true });
    k = await box.get("signer");
  }
  return createPrivateKey({ key: Buffer.from(k, "base64"), type: "pkcs8", format: "der" });
};
const ticket = async (sum) => { const t = Date.now(); return `${t}.${sign(null, Buffer.from(`${t}.${sum}`), await signer()).toString("base64url")}`; };
const setup = async (token, given) => {
  const box = admin(), used = "setup-" + SETUP.hash.slice(0, 16), number = plain(given || "");
  if (!timingSafeEqual(sha(token), Buffer.from(SETUP.hash, "hex")) || Date.now() > Date.parse(SETUP.until) || (await box.get(used))) return say(410, { ok: false, error: "link" });
  if (number.length < 6 || number.length > 200) return say(400, { ok: false, error: "short" });
  const salt = randomBytes(16).toString("hex");
  await box.setJSON("pass", { salt, hash: scrypt(number, salt) });
  await box.set(used, "1");
  await box.delete("tries");
  return signedIn();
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
  if (req.method === "GET" && url.searchParams.has("pub")) return say(200, { pub: createPublicKey(await signer()).export({ type: "spki", format: "der" }).toString("base64") });
  if (req.method === "GET") {
    const { blobs } = await store.list();
    const all = await Promise.all(blobs.map(async (b) => [decodeURIComponent(b.key), await store.get(b.key, { type: "json" })]));
    return say(200, Object.fromEntries(all.filter((x) => x[1])));
  }
  if (req.method !== "POST") return say(405, { ok: false, error: "method" });
  if (!process.env.ADMIN_KEY) return say(503, { ok: false, error: "ADMIN_KEY is not set" });   // it signs the pass
  const json = (req.headers.get("content-type") || "").startsWith("application/json"), body = json ? await req.json().catch(() => null) : null;
  if (body && typeof body.login === "string") return login(body.login);
  if (body && typeof body.setup === "string") return setup(body.setup, body.number);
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
  if (body && body.check === true) return say(200, { ok: true });
  if (body && /^[0-9a-f]{64}$/.test(body.ticket || "")) return say(200, { ticket: await ticket(body.ticket) });
  if (body && body.type === true) return say(200, { key: await admin().get("type") });   // the key to f/type.bin, for the owner's browser
  if (body && /^[\w-]{43}$/.test(body.type || "")) { await admin().set("type", body.type); return say(200, { ok: true }); }
  if (!body || typeof body.id !== "string" || !ID.test(body.id)) return say(400, { ok: false, error: "id" });
  const key = encodeURIComponent(body.id);
  if (body.v === null) await store.delete(key);
  else if (typeof body.v === "object" && JSON.stringify(body.v).length < 400000) await store.setJSON(key, body.v);
  else return say(400, { ok: false, error: "value" });
  return say(200, { ok: true });
};

export const config = { path: ["/api/edits", "/_blob/*"] };
