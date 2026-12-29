// The panel has no door of its own. Anyone who opens /admin lands on the home page.
// The owner opens /?edit, gives the key once, and gets a pass from /api/edits.
// Fails closed: if ADMIN_KEY is not set, nobody gets in.
const enc = (s) => new TextEncoder().encode(s);
const equal = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i]; return d === 0; };
const sign = async (key, t) => {
  const k = await crypto.subtle.importKey("raw", enc(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", k, enc("nut-panel." + t)))].map((x) => x.toString(16).padStart(2, "0")).join("");
};
async function holds(request, key) {
  const m = /(?:^|;\s*)nut_panel=(\d{1,12})\.([0-9a-f]{64})(?:;|$)/.exec(request.headers.get("cookie") || "");
  return !!key && !!m && +m[1] > Date.now() / 1000 && equal(enc(m[2]), enc(await sign(key, m[1])));
}

export default async (request, context) => {
  if (!(await holds(request, Netlify.env.get("ADMIN_KEY"))))
    return new Response(null, { status: 302, headers: { Location: "/", "Cache-Control": "no-store" } });
  const page = await context.next(), r = new Response(page.body, page);
  r.headers.set("Cache-Control", "no-store");
  r.headers.set("X-Robots-Tag", "noindex, nofollow");
  return r;
};

export const config = {
  path: ["/admin", "/admin.html"],   // Netlify matches these in any letter case, with or without the last slash
  onError: "fail",
};
