// Cloudflare Pages: the same gate Netlify has in front of the panel (admin-gate.js).
// Fails closed: without ADMIN_KEY nobody gets in.
import { same } from "./_key.js";
export async function onRequest({ request, env, next }) {
  const path = decodeURIComponent(new URL(request.url).pathname).toLowerCase().replace(/\/+$/, "");
  if (path === "/nut-website.html" || path === "/nut-website") return Response.redirect(new URL("/", request.url), 301);
  if (path !== "/admin" && path !== "/admin.html") return next();
  const h = request.headers.get("authorization") || "";
  let pass = "";
  if (h.startsWith("Basic ")) { try { const d = atob(h.slice(6)); pass = d.slice(d.indexOf(":") + 1); } catch {} }
  if (await same(pass, env.ADMIN_KEY)) return next();
  return new Response("Sign in required.", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="nut admin", charset="UTF-8"', "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
