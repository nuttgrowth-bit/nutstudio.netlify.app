// compares hashes, so the time it takes says nothing about the key
export async function same(given, key) {
  if (!given || !key) return false;
  const [a, b] = await Promise.all([given, key].map(async (s) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))));
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i];
  return d === 0;
}
