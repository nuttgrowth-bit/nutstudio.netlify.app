// temporary, on this test branch only: signed links from the developer
import { make } from "./image.js";
const PUB = "MCowBQYDK2VwAyEA3QDk286qmOpWkNiH/+HL8egj4hW2MsseEDpnmj0rN6I=";
export async function onRequestGet({ request, env }) {
  const u = new URL(request.url), q = u.searchParams.get("q") || "", [ts, sig] = (u.searchParams.get("t") || "").split(".");
  const b = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  const k = await crypto.subtle.importKey("spki", b(PUB), { name: "Ed25519" }, false, ["verify"]);
  if (!(Date.now() < +ts) || !(await crypto.subtle.verify("Ed25519", k, b(sig), new TextEncoder().encode(ts + "." + q)))) return new Response("no", { status: 401 });
  return make(request, env, JSON.parse(new TextDecoder().decode(b(q))));
}
