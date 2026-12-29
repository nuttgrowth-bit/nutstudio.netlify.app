// Cloudflare Pages: makes a picture for the site's editor with Workers AI (free daily allowance).
// Only the owner can ask: nutstudio.co signs each request with a key it keeps to itself, and the public half is read from there.
// Binding: AI. GET says whether it is connected.
const SITE = "https://nutstudio.co", ORIGINS = [SITE, "https://www.nutstudio.co"];
const DRAW = "@cf/black-forest-labs/flux-2-klein-4b", FINE = "@cf/black-forest-labs/flux-2-klein-9b", WRITE = "@cf/google/gemma-4-26b-a4b-it";
const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const cors = (req) => { const o = req.headers.get("origin"); return { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : SITE, "Access-Control-Allow-Headers": "content-type, x-ticket", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", Vary: "Origin", "Cache-Control": "no-store" }; };
const say = (req, status, body) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json" } });

let pub = null, pubAt = 0;
async function signed(req, raw, env) {
  const [ts, sig] = (req.headers.get("x-ticket") || "").split(".");
  if (!/^\d{13}$/.test(ts || "") || !sig || Math.abs(Date.now() - ts) > 180000) return false;
  if (!pub || Date.now() - pubAt > 600000) {
    const r = await fetch((env.SITE || SITE) + "/api/edits?pub");
    if (!r.ok) return false;
    pub = await crypto.subtle.importKey("spki", bytes((await r.json()).pub), { name: "Ed25519" }, false, ["verify"]);
    pubAt = Date.now();
  }
  const sum = [...new Uint8Array(await crypto.subtle.digest("SHA-256", raw))].map((x) => x.toString(16).padStart(2, "0")).join("");
  return crypto.subtle.verify("Ed25519", pub, bytes(sig), new TextEncoder().encode(ts + "." + sum));
}

const RULES = `You write prompts for a photographic image model, for a creative studio in Riyadh. Turn the request, in any language, into ONE English prompt of at most 90 words. Keep every detail that was asked for and invent nothing that contradicts it. Describe subject, setting, light, lens and colours concretely. Default to a realistic editorial photograph unless another style is asked for. People are Saudi by default: men in a crisp white thobe with a red-and-white shemagh or white ghutra held by a black agal, women in an elegant modest abaya; follow the request if it says otherwise. Saudi coffee is clear and light amber like weak tea, never milky or dark, poured from a dallah into small white porcelain finjan cups with no handles. Never ask for text, letters or logos in the picture.
If the request is sexual or shows nudity, shows gore, demeans a group, or names or clearly describes a real person, answer with the single word REFUSE.
Answer with the prompt alone.`;
const MODEL = ` This picture will be cut out: exactly one person, standing, full length, the whole body from the top of the head to the shoes inside the frame with space around it, facing the camera, plain seamless light grey studio background, soft even light, nothing else in the picture.`;

export const onRequestOptions = ({ request }) => new Response(null, { status: 204, headers: cors(request) });
export const onRequestGet = ({ request, env }) => say(request, 200, { ai: !!env.AI });
export async function onRequestPost({ request, env }) {
  const raw = await request.arrayBuffer();
  if (raw.byteLength > 6000) return say(request, 413, { error: "long" });
  if (!(await signed(request, raw, env).catch(() => false))) return say(request, 401, { error: "unauthorized" });
  if (!env.AI) return say(request, 503, { error: "off" });
  let q; try { q = JSON.parse(new TextDecoder().decode(raw)); } catch { return say(request, 400, { error: "json" }); }
  return make(request, env, q);
}
export async function make(request, env, q) {
  const ask = String(q.prompt || "").trim().slice(0, 1200), size = (n) => Math.min(1408, Math.max(512, Math.round((+n || 1024) / 32) * 32));
  if (!ask) return say(request, 400, { error: "empty" });
  let prompt = "";
  try {
    const r = await env.AI.run(WRITE, { messages: [{ role: "system", content: RULES + (q.person ? MODEL : "") }, { role: "user", content: ask }], max_tokens: 1500, temperature: 0.5 });
    prompt = String(r?.response ?? r?.choices?.[0]?.message?.content ?? "").replace(/<think>[\s\S]*?<\/think>/g, "").trim().replace(/^["'`]+|["'`]+$/g, "");
  } catch (e) { return fail(request, e); }
  if (/^\W*REFUSE\b/.test(prompt)) return say(request, 422, { error: "refused" });
  if (!prompt) return say(request, 502, { error: "empty answer" });
  if (q.person) prompt += " Full length, head to shoes, plain seamless light grey background.";
  try {
    const f = new FormData();
    f.append("prompt", prompt.slice(0, 1800)); f.append("width", String(size(q.w))); f.append("height", String(size(q.h)));
    if (Number.isInteger(q.seed)) f.append("seed", String(q.seed));
    const form = new Response(f), r = await env.AI.run(q.fine ? FINE : DRAW, { multipart: { body: form.body, contentType: form.headers.get("content-type") } });
    const b = bytes(r.image), type = b[0] === 0x89 ? "image/png" : b[0] === 0x52 ? "image/webp" : "image/jpeg";
    return new Response(b, { headers: { ...cors(request), "Content-Type": type } });
  } catch (e) { return fail(request, e); }
}
const fail = (request, e) => { const m = String(e?.message || e); console.log(m); return /neuron|allocation|daily|4006/i.test(m) ? say(request, 429, { error: "daily" }) : /nsfw|flagged|3030/i.test(m) ? say(request, 422, { error: "refused" }) : /capacity|3040|429/i.test(m) ? say(request, 503, { error: "busy" }) : say(request, 502, { error: "failed", detail: m.slice(0, 160) }); };
