// Cloudflare Pages: the panel has no door of its own. Anyone who opens it lands on the home page.
// The owner opens /?edit, gives the key once, and gets a pass (see _key.js).
import { holds } from "./_key.js";
export async function onRequest({ request, env, next }) {
  let path = new URL(request.url).pathname;
  try { path = decodeURIComponent(path); } catch {}
  path = path.toLowerCase().replace(/[\\/]+/g, "/").replace(/\/$/, "");
  const home = () => new Response(null, { status: 302, headers: { Location: "/", "Cache-Control": "no-store" } });
  if (path === "/nut-website.html" || path === "/nut-website") return Response.redirect(new URL("/", request.url), 301);
  if (path !== "/admin" && path !== "/admin.html") return next();
  if (!(await holds(request, env.ADMIN_KEY))) return home();
  const page = await next(), r = new Response(page.body, page);
  r.headers.set("Cache-Control", "no-store");
  r.headers.set("X-Robots-Tag", "noindex, nofollow");
  return r;
}
