const KINDS = new Set(["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm"]);
export async function onRequestGet({ params, env, request }) {
  const no = () => new Response("Not found", { status: 404 });
  if (!/^[0-9a-f-]{36}$/.test(params.id)) return no();
  const { value, metadata } = await env.WORKS_KV.getWithMetadata("file/" + params.id, "arrayBuffer");
  if (!value) return no();
  const head = { "Content-Type": KINDS.has(metadata?.type) ? metadata.type : "application/octet-stream", "X-Content-Type-Options": "nosniff", "Accept-Ranges": "bytes", "Cache-Control": "public, max-age=31536000, immutable" };
  // Safari plays a clip only when it can ask for a part of it
  const size = value.byteLength, r = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") || "");
  if (r && (r[1] || r[2])) {
    const from = r[1] ? +r[1] : Math.max(0, size - +r[2]), to = r[1] && r[2] ? Math.min(+r[2], size - 1) : size - 1;
    if (from > to) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    return new Response(value.slice(from, to + 1), { status: 206, headers: { ...head, "Content-Range": `bytes ${from}-${to}/${size}` } });
  }
  return new Response(value, { headers: head });
}
