// The owner's pass: a cookie with an end date, signed with ADMIN_KEY. The browser keeps it, scripts can't read it.
// The edge gate (admin-gate.js) reads the same cookie.
const { createHmac, timingSafeEqual } = require("node:crypto");
const AGE = 30 * 86400;
const sign = (t) => createHmac("sha256", process.env.ADMIN_KEY).update("nut-panel." + t).digest("hex");
exports.make = () => {
  const t = Math.floor(Date.now() / 1000) + AGE;
  return `nut_panel=${t}.${sign(t)}; Path=/; Max-Age=${AGE}; HttpOnly; Secure; SameSite=Strict`;
};
exports.holds = (cookie) => {
  const m = /(?:^|;\s*)nut_panel=(\d{1,12})\.([0-9a-f]{64})(?:;|$)/.exec(cookie || "");
  return !!process.env.ADMIN_KEY && !!m && +m[1] > Date.now() / 1000 && timingSafeEqual(Buffer.from(m[2]), Buffer.from(sign(m[1])));
};
