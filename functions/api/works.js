// Cloudflare Pages Function: live works storage in KV (binding WORKS_KV).
// GET public, POST requires x-admin-key matching env ADMIN_KEY.
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, x-admin-key",
};
export async function onRequest(context) {
  const { request, env } = context;
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (request.method === "GET") {
    let data = null;
    try { data = await env.WORKS_KV.get("works", "json"); } catch (e) {}
    return new Response(JSON.stringify(data || []), {
      headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }
  if (request.method === "POST") {
    const key = request.headers.get("x-admin-key");
    if (!env.ADMIN_KEY || key !== env.ADMIN_KEY)
      return new Response(JSON.stringify({ ok: false }), { status: 401, headers: CORS });
    const body = await request.text();
    if (body.length > 5.5 * 1024 * 1024)
      return new Response(JSON.stringify({ ok: false, reason: "too-large" }), { status: 413, headers: CORS });
    JSON.parse(body);
    await env.WORKS_KV.put("works", body);
    return new Response(JSON.stringify({ ok: true }), { headers: { ...CORS, "Content-Type": "application/json" } });
  }
  return new Response("Method not allowed", { status: 405, headers: CORS });
}
