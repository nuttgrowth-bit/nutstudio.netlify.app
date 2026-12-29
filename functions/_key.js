const enc = (s) => new TextEncoder().encode(s);
const equal = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i]; return d === 0; };
// compares hashes, so the time it takes says nothing about the key
export async function same(given, key) {
  if (!given || !key) return false;
  const [a, b] = await Promise.all([given, key].map(async (s) => new Uint8Array(await crypto.subtle.digest("SHA-256", enc(s)))));
  return equal(a, b);
}
// the owner's pass to the panel: an end date signed with the key. The browser keeps it, scripts can't read it.
const sign = async (key, t) => {
  const k = await crypto.subtle.importKey("raw", enc(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", k, enc("nut-panel." + t)))].map((x) => x.toString(16).padStart(2, "0")).join("");
};
export async function pass(key) {
  const t = Math.floor(Date.now() / 1000) + 30 * 86400;
  return `nut_panel=${t}.${await sign(key, t)}; Path=/; Max-Age=${30 * 86400}; HttpOnly; Secure; SameSite=Strict`;
}
export async function holds(request, key) {
  const m = /(?:^|;\s*)nut_panel=(\d{1,12})\.([0-9a-f]{64})(?:;|$)/.exec(request.headers.get("cookie") || "");
  return !!key && !!m && +m[1] > Date.now() / 1000 && equal(enc(m[2]), enc(await sign(key, m[1])));
}
