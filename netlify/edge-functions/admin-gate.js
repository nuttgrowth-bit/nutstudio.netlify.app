// Gate for the NUT. Visual CMS (admin.html).
// Visitors get a browser sign-in prompt; only the site owner, using the
// same ADMIN_KEY that already protects publishing, gets through.
// Fails closed: if ADMIN_KEY is not set, nobody gets in.

function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export default async (request, context) => {
  const expected = Netlify.env.get("ADMIN_KEY");
  const header = request.headers.get("authorization") || "";

  if (expected && header.startsWith("Basic ")) {
    let decoded = "";
    try {
      decoded = atob(header.slice(6));
    } catch {
      decoded = "";
    }
    const sep = decoded.indexOf(":");
    const password = sep >= 0 ? decoded.slice(sep + 1) : "";
    if (password && safeEqual(password, expected)) {
      return context.next();
    }
  }

  return new Response("Sign in required.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="NUT. admin", charset="UTF-8"',
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
};

export const config = {
  path: ["/admin", "/admin.html"],
  onError: "fail",
};
