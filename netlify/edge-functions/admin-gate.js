// /admin asks for the key (ADMIN_KEY) on a page of its own; /api/edits checks it and gives the browser a pass.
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

const LOGIN = "<!DOCTYPE html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"robots\" content=\"noindex,nofollow\"><title>دخول · نت</title><link rel=\"icon\" href=\"/favicon.ico?v=2\" sizes=\"32x32\"><link rel=\"icon\" href=\"/favicon.svg?v=2\" type=\"image/svg+xml\"><style>\n*{box-sizing:border-box}body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-items:center;background:#7A5CFF;color:#fff;font:700 18px/1.4 system-ui,sans-serif;padding:24px}\nmain{width:100%;max-width:360px;display:grid;gap:40px;justify-items:center}svg{width:132px}form{width:100%;display:grid;gap:12px}label{font-size:20px}\ninput,button{width:100%;min-height:60px;border:0;border-radius:0;font:inherit;padding:0 18px}input{background:#fff;color:#0B0B0C;font-size:22px;direction:ltr;text-align:center}button{background:#B6F23C;color:#0B0B0C;cursor:pointer}button:disabled{opacity:.6}\n:focus-visible{outline:4px solid #0B0B0C;outline-offset:0}[hidden]{display:none!important}form label.n{margin-top:6px}p{margin:0;min-height:26px;text-align:center}.u{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}\n</style></head><body><main><a href=\"/\" aria-label=\"الصفحة الرئيسية\"><svg viewBox=\"0 0 340 340\" aria-hidden=\"true\"><g fill=\"#fff\"><path d=\"M0,170V127.5A127.5,127.5 0 0 1 255,127.5V170H170V127.5A42.5,42.5 0 0 0 85,127.5V170Z\"/><path d=\"M85,170V212.5A127.5,127.5 0 0 0 340,212.5V170H255V212.5A42.5,42.5 0 0 1 170,212.5V170Z\"/></g></svg></a>\n<form id=\"f\"><input class=\"u\" name=\"username\" autocomplete=\"username\" value=\"nut\" tabindex=\"-1\" aria-hidden=\"true\" readonly><label for=\"k\" id=\"l\">الرقم السري</label><input id=\"k\" type=\"password\" autocomplete=\"current-password\" required autofocus><label for=\"k2\" class=\"n\" hidden>اكتبه مرة ثانية</label><input id=\"k2\" class=\"n\" type=\"password\" autocomplete=\"new-password\" hidden><button>دخول</button><p role=\"status\" id=\"s\"></p></form></main>\n<script>\nconst $=i=>document.getElementById(i),f=$('f'),k=$('k'),k2=$('k2'),s=$('s'),b=f.querySelector('button'),T=(/^#new=([\\w-]{20,})$/.exec(location.hash)||[])[1];\nif(T){document.querySelectorAll('.n').forEach(e=>e.hidden=false);k2.required=true;k.autocomplete='new-password';$('l').textContent='اختر رقمك السري الجديد';b.textContent='احفظ وادخل';s.textContent='٦ خانات أو أكثر'}\nf.onsubmit=async e=>{e.preventDefault();const v=k.value.trim();if(T&&v.length<6){s.textContent='لازم ٦ خانات أو أكثر';return}if(T&&v!==k2.value.trim()){s.textContent='الرقمين مو متطابقين';return}b.disabled=true;s.textContent='';\ntry{const r=await fetch('/api/edits',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(T?{setup:T,number:v}:{login:v})});\nif(r.ok){try{localStorage.setItem('nut.admin.key','signed-in')}catch(e){}if(/^#type=/.test(location.hash)){location.replace('/?edit'+location.hash);return}history.replaceState(null,'','/admin');location.reload();return}\nconst j=await r.json().catch(()=>({}));s.textContent=r.status===401?'الرقم السري غلط':r.status===429?'محاولات كثيرة، انتظر '+(j.minutes||1)+' دقيقة':r.status===410?'هذا الرابط استُخدم أو انتهى':'صار خطأ، جرّب مرة ثانية';if(r.status===401){k.value='';k.focus()}}catch(e){s.textContent='ما فيه اتصال'}b.disabled=false};\n<\/script></body></html>\n";

export default async (request, context) => {
  if (!(await holds(request, Netlify.env.get("ADMIN_KEY"))))
    return new Response(LOGIN, { status: 401, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "X-Frame-Options": "DENY" } });
  const page = await context.next(), r = new Response(page.body, page);
  r.headers.set("Cache-Control", "no-store");
  r.headers.set("X-Robots-Tag", "noindex, nofollow");
  return r;
};

export const config = {
  path: ["/admin", "/admin.html"],   // Netlify matches these in any letter case, with or without the last slash
  onError: "fail",
};
