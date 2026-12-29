/* live editing. everyone sees the saved texts and pictures; whoever may edit the page also gets the button.
   the site carries no font: new words are drawn from the owner's own Thmanyah file, read on their device only */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],{KW}=SITE,ORIG={...KW},E={},first={};
$$('[data-img]').forEach(e=>first[e.dataset.img]=e.getAttribute('src'));SHOTS.forEach((s,i)=>first['s'+i]=s.src);HERO.forEach((h,i)=>{first['hm'+i]=h.m.src;first['hd'+i]=h.d.src});
const LINK={wa:'https://wa.me/966534243929',ig:'https://www.instagram.com/nutsaudi/',x:'https://x.com/nutsaudi'},NAME={wa:'رقم الواتساب',ig:'رابط انستقرام',x:'رابط إكس'};
const safe=u=>/^https:\/\//.test(u||'')?u:null,wa=v=>'https://wa.me/'+v.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/\D/g,'').replace(/^00/,'').replace(/^0(?=5\d{8}$)/,'966');
const blobUrl=a=>'/_blob/'+encodeURIComponent(a);

/* put one saved item on the page. no value puts the original back */
const part=k=>k[0]==='#'?[$(k)]:/^(wa|ig|x)$/.test(k.slice(2))&&k.slice(0,2)==='l-'?$$(`[data-link="${k.slice(2)}"]`):$$(`[data-img="${k}"]`).map(e=>e.closest('.open,.ph')||e);
const show=(id,v)=>{const k=id.slice(2);let m;
  if(id[0]==='x'){const off=!!v;if(m=/^s(\d)$/.exec(k)){SHOTS[+m[1]].off=off;return}if(m=/^h(\d)$/.exec(k)){HERO[+m[1]].off=off;return'hero'}part(k.replace(/^sec-/,'#')).forEach(e=>e&&e.classList.toggle('gone',off));return'text'}
  if(id[0]==='t'){KW[k]=v?(v.k?JSON.parse(v.k):{a:0,b:0,g:[],t:''}):ORIG[k];return'text'}
  if(id[0]==='l'){const u=v&&safe(v.v)||LINK[k];$$(`[data-link="${k}"]`).forEach(a=>a.href=u);return}
  const src=v&&v.local||(v&&v.asset?blobUrl(v.asset):first[k]),pos=v&&/^\d+% \d+%$/.test(v.pos)?v.pos:'';
  if(m=/^s(\d)$/.exec(k)){SHOTS[+m[1]]={src,pos,off:SHOTS[+m[1]].off};shotsNow();return}
  if(m=/^h([md])(\d)$/.exec(k)){HERO[+m[2]][m[1]]={src};return'hero'}
  $$(`[data-img="${k}"]`).forEach(e=>{if(e.getAttribute('src')!==src){e.src=src;if(e.tagName==='VIDEO')e.play().catch(()=>{})}if(pos)e.style.objectPosition=pos;else e.style.removeProperty('object-position')})};
const redraw=S=>{if(S.has('text'))SITE.refit();else if(S.has('hero'))SITE.hero()};

/* ---- letters ---- */
const load=src=>new Promise((y,n)=>{const s=document.createElement('script');s.src=src;s.onload=y;s.onerror=()=>n(new Error('تعذّر التحميل'));document.head.append(s)});
const T='ـ',R=v=>Math.round(v*10)/10,mark=/[\u064B-\u065F\u0670]/,ends=/[\u0621-\u0625\u0627\u0629\u062F-\u0632\u0648\u0649]/,ar=/[\u0621-\u064A]/;
/* the font package as Thmanyah sends it (.zip), or the .otf itself */
const unzip=async(buf,want)=>{const v=new DataView(buf),u=new Uint8Array(buf);let e=buf.byteLength-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)return null;let p=v.getUint32(e+16,true);for(let n=v.getUint16(e+10,true);n--;){const nl=v.getUint16(p+28,true),name=new TextDecoder().decode(u.subarray(p+46,p+46+nl)),cs=v.getUint32(p+20,true),mt=v.getUint16(p+10,true),o=v.getUint32(p+42,true);
    if(!/__MACOSX/.test(name)&&want.test(name)){const at=o+30+v.getUint16(o+26,true)+v.getUint16(o+28,true),d=u.slice(at,at+cs);return mt?new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()):d}
    p+=46+nl+v.getUint16(p+30,true)+v.getUint16(p+32,true)}return null};
const store=f=>new Promise(y=>{try{const q=indexedDB.open('nut-edit',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onerror=()=>y(null);q.onsuccess=()=>{try{const r=f(q.result.transaction('f','readwrite').objectStore('f'));r.onsuccess=()=>y(r.result);r.onerror=()=>y(null)}catch{y(null)}}}catch{y(null)}});
let eng=null;const use=async d=>{if(!self.createHarfBuzz)await load('f/shape.js');const hb=hbjs(await createHarfBuzz({wasmBinary:Uint8Array.from(atob(HBW),c=>c.charCodeAt(0))})),F=x=>hb.createFont(hb.createFace(hb.createBlob(x),0));eng={hb,black:F(d.black),bold:F(d.bold||d.black)}};
const wake=async()=>{if(eng)return true;const d=await store(s=>s.get('sans'));if(!d)return false;await use(d);return true};
const take=async file=>{const buf=await file.arrayBuffer(),z=new Uint8Array(buf,0,4);let d;if(z[0]===80&&z[1]===75)d={black:await unzip(buf,/sans-Black\.otf$/i),bold:await unzip(buf,/sans-Bold\.otf$/i)};else if(z[0]===0x4F||z[0]===0||z[0]===0x74)d={black:new Uint8Array(buf)};if(!d||!d.black)throw new Error('ما لقيت خط ثمانية سانس في الملف');await use(d);await store(s=>s.put(d,'sans'))};
const shape=(f,t)=>{const{hb}=eng,b=hb.createBuffer();b.addText(t);b.guessSegmentProperties();hb.shape(f,b);let x=0;const o=b.json().map(g=>{const r=[x+g.dx,g.dy,f.glyphToJson(g.g).map(({type,values:v})=>{const p=[];for(let i=0;i<v.length;i+=2)p.push([R(v[i]),R(v[i+1])]);return[type==='Z'?'z':type.toLowerCase(),p]}),g.ax];x+=g.ax;return r});b.destroy();return o};
/* where a word is pulled: its last joint, unless a ـ was typed */
const joint=w=>{let at=-1,al=-1;for(let i=0;i<w.length;i++){if(!ar.test(w[i])||ends.test(w[i]))continue;let j=i+1;while(j<w.length&&mark.test(w[j]))j++;if(j>=w.length||!ar.test(w[j])||w[j]==='ء')continue;const a=/[اأإآ]/.test(w[j]);if(a&&w[i]==='ل')continue;if(a)al=j;else at=j}return at>0?at:al};
const draw=(text,wt='black',pull=true)=>{const f=eng[wt];let t=text.trim().replace(/\s+/g,' '),i=t.indexOf(T);const clean=t.replace(/ـ/g,'');if(i>0)t=clean;else{t=clean.replace(/([نتثبيئ])ك(?=[\u0621-\u064A])/g,'$1ـك');i=joint(t)}
  const adv=G=>G.length?G.at(-1)[0]+G.at(-1)[3]:0;
  if(!pull||i<1){const A=shape(f,t),a=adv(A);return{a,b:a,g:A.map(g=>[g[0],g[0],g[1],g[2],0]),t:clean}}
  const A=shape(f,t.slice(0,i)+T+t.slice(i)),B=shape(f,t.slice(0,i)+T.repeat(5)+t.slice(i));if(A.length!==B.length)return draw(clean,wt,false);
  const g=A.map((a,n)=>{const b=B[n],pb=b[2],sig=o=>o.map(q=>q[0]+q[1].length).join();let pa=a[2];if(sig(pa)!==sig(pb)){const D=b[3]-a[3];pa=pb.map(([o,p])=>[o,p.map(([x,y])=>[R(x-D*Math.min(1,Math.max(0,(x-90)/(D+40)))),y])])}return[a[0],b[0],a[1],pa,JSON.stringify(pa)===JSON.stringify(pb)?0:pb]});
  return{a:adv(A),b:adv(B),g,t:clean}};
window.EDIT={draw,show,take,E};

/* ---- saved work ---- */
let dirty={},assets=null;
const start=async()=>{if(!window.claude)return;const db=await claude.use('db');if(!db)return;const col=db.collection('edits');
  col.onSnapshot(s=>{const S=new Set,seen={};s.docs.forEach(d=>{seen[d.id]=1;const v=d.data(),j=JSON.stringify(v);if(E[d.id]&&E[d.id].j===j)return;E[d.id]={v,j};if(!(d.id in dirty))try{S.add(show(d.id,v))}catch{}});for(const id in E)if(!seen[id]&&!s.metadata.fromCache){delete E[id];if(!(id in dirty))S.add(show(id,null))}redraw(S)},()=>{});
  assets=await claude.use('assets');if(assets)ui(col)};
window.EDIT.ui=(c,a)=>{assets=a;ui(c)};
start().catch(()=>{});

/* ---- the tools ---- */
function ui(col){
  document.head.insertAdjacentHTML('beforeend',`<style>
#ed{position:fixed;z-index:40;left:16px;bottom:16px}#ed button,#sh button{min-height:52px;padding:0 24px;background:var(--k);color:#fff;border:2px solid #fff;font:700 17px/1.2 system-ui,sans-serif}
.ed #ed button{background:var(--li);color:var(--k);border-color:var(--k)}
.ed :is([data-say],[data-line],[data-pull],[data-nav],[data-img],.go a,#shoot .st,#top){outline:2px dashed currentColor;outline-offset:-3px;cursor:pointer}.ed .b{transform:none!important}.ed .open{clip-path:none!important}
#sh{position:fixed;z-index:50;inset:auto 0 0 0;margin:0 auto;width:100%;max-width:620px;max-height:74vh;overflow:auto;overscroll-behavior:contain;border-top:4px solid var(--li);background:var(--k);color:#fff;padding:20px;font:500 17px/1.5 system-ui,sans-serif}#sh[hidden]{display:none}
footer{padding-bottom:110px!important}#sh h3{font-size:21px;margin-bottom:14px}#sh label{display:block;margin-bottom:12px}#sh label span{display:block;margin-bottom:6px}#sh input:not([type=file]){width:100%;min-height:52px;padding:0 14px;font:700 20px system-ui,sans-serif;border:0;border-radius:0;background:#fff;color:var(--k)}#sh input[dir=ltr]{text-align:left;font-size:17px}
#sh .r{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}#sh .go1{background:var(--li);color:var(--k);border-color:var(--li);flex:1 0 auto}#sh .cut{background:#fff;color:var(--k)}#sh label div{display:flex;gap:8px}#sh label input:not([type=file]){flex:1;width:auto}#sh .cut[disabled]{opacity:.5}.ed .say.gone::after{content:'نص محذوف';font:700 22px system-ui,sans-serif}.ed .say.gone svg{display:none}.ed header .gone,.ed .b.gone{min-width:70px;min-height:44px}#sh .im .off{opacity:.3}#sh p{margin:12px 0 8px}#sh p:empty{display:none}
#sh .im{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}#sh .im button{padding:0;height:130px;overflow:hidden}#sh .im img{width:100%;height:100%;object-fit:cover}
#sh .pv{position:relative;width:max-content;max-width:100%;margin:0 auto;cursor:crosshair}#sh .pv :is(img,video){max-height:34vh;max-width:100%;width:auto}#sh .pv i{position:absolute;width:34px;height:34px;margin:-17px;border:4px solid var(--li);border-radius:50%;box-shadow:0 0 0 2px var(--k);pointer-events:none}
</style>`);
  const el=(t,p={},...c)=>{const e=document.createElement(t);for(const k in p)k in e&&k!=='list'?e[k]=p[k]:e.setAttribute(k,p[k]);e.append(...c);return e};
  const root=document.documentElement,go=el('button',{id:'edgo',textContent:'تعديل'}),sh=el('div',{id:'sh',hidden:true,role:'dialog'}),say=el('p',{role:'status'});document.body.append(el('div',{id:'ed'},go),sh);
  const close=()=>{const S=new Set;for(const id in dirty)S.add(show(id,E[id]?E[id].v:null));dirty={};redraw(S);sh.hidden=true;sh.replaceChildren()};
  go.onclick=()=>{const on=root.classList.toggle('ed');go.textContent=on?'خلصت':'تعديل';close();SITE.refit()};
  const busy=async(b,f)=>{b.disabled=true;say.textContent='يحفظ';try{await f();say.textContent=''}catch(e){say.textContent='ما انحفظ، جرّب مرة ثانية'+(e&&e.message?' ('+e.message+')':'')}b.disabled=false};
  const sheet=(title,...c)=>{sh.replaceChildren(el('h3',{textContent:title}),...c,say);say.textContent='';sh.hidden=false;sh.scrollTop=0;seat()};
  const vv=window.visualViewport,seat=()=>{sh.style.bottom=vv?Math.max(0,innerHeight-vv.height-vv.offsetTop)+'px':'0';if(vv)sh.style.maxHeight=Math.round(vv.height*.74)+'px'};if(vv){vv.addEventListener('resize',seat);vv.addEventListener('scroll',seat)}
  const cut=(id,label='احذف')=>{const gone=!!E[id],b=el('button',{className:'cut',textContent:gone?'رجّع المحذوف':label});b.onclick=()=>busy(b,async()=>{await put(id,gone?null:{gone:true});dirty={};close()});return b};
  const foot=(save,reset,...more)=>{const s=el('button',{className:'go1',textContent:'حفظ'}),r=el('button',{textContent:'رجّع الأصل'}),x=el('button',{textContent:'إلغاء',onclick:close});s.onclick=()=>busy(s,async()=>{await save();dirty={};close()});r.onclick=()=>busy(r,async()=>{await reset();dirty={};close()});return el('div',{className:'r'},s,r,...more,x)};
  const put=async(id,v)=>{if(v){await col.doc(id).set(v);E[id]={v,j:JSON.stringify(v)}}else{if(E[id])await col.doc(id).delete();delete E[id]}dirty[id]=1;redraw(new Set([show(id,v)]))};

  /* the owner's font, asked for once on each device */
  const fontBox=again=>{const f=el('input',{type:'file',accept:'.zip,.otf,.ttf',hidden:true}),b=el('button',{type:'button',className:'go1',textContent:'اختر ملف الخط'}),x=el('div',{id:'fontbox'},el('p',{textContent:'عشان أرسم الكلمة الجديدة أحتاج ملف خط ثمانية اللي وصلك (zip). مرة وحدة على هذا الجهاز.'}),el('div',{className:'r'},b,f));b.onclick=()=>f.click();f.onchange=async()=>{if(!f.files[0])return;say.textContent='يجهّز الخط';try{await take(f.files[0]);say.textContent='';x.remove();again()}catch(e){say.textContent=e.message}};return x};
  /* texts: what is typed is drawn on the page straight away */
  const field=(k,label)=>{const id='t-'+k,i=el('input',{id:'f-'+k,value:KW[k].t,autocomplete:'off'}),b=el('button',{type:'button',className:'cut',textContent:'احذف'});
    const type=async()=>{const v=i.value;if(!v.trim()){dirty[id]={k:'',t:''};show(id,dirty[id]);SITE.refit();return}if(v===ORIG[k].t){dirty[id]={orig:1};show(id,null);SITE.refit();return}
      if(!await wake().catch(()=>false)){if(!$('#fontbox'))say.before(fontBox(()=>sh.querySelectorAll('input[id^=f-]').forEach(n=>n.dispatchEvent(new Event('input')))));return}
      if(i.value!==v||sh.hidden)return;try{dirty[id]={k:JSON.stringify(draw(v,/^nav/.test(k)?'bold':'black',!/^(nav|old|fkra|c(wa|ig|x)$)/.test(k))),t:v};show(id,dirty[id]);SITE.refit();say.textContent=''}catch{say.textContent='ما قدرت أرسم هذا النص'}};
    i.oninput=type;b.onclick=()=>{i.value='';type()};return el('label',{},el('span',{textContent:label}),el('div',{},i,b))};
  const keep=(keys,...more)=>foot(async()=>{for(const k of keys){const v=dirty['t-'+k];if(!v)continue;if(v.orig)await put('t-'+k,null);else await put('t-'+k,{k:v.k,t:v.t})}},async()=>{for(const k of keys)await put('t-'+k,null)},...more);
  const texts=(keys,title,sec)=>sheet(title,...keys.map((k,i)=>field(k,keys.length>1?'السطر '+(i+1):'اكتب النص')),keep(keys,...(sec?[cut('x-sec-'+sec,'احذف القسم كامل')]:[])));

  /* pictures: choose one, then tap the part that must stay in view */
  const small=async f=>{if(/^video\//.test(f.type)){if(f.size>30e6)throw new Error('الفيديو أكبر من 30 ميجا');return f}const u=URL.createObjectURL(f),m=new Image;m.src=u;try{await m.decode()}catch{throw new Error('الصورة ما انفتحت')}const z=Math.min(1,1800/Math.max(m.naturalWidth,m.naturalHeight)),c=el('canvas');c.width=Math.round(m.naturalWidth*z);c.height=Math.round(m.naturalHeight*z);c.getContext('2d').drawImage(m,0,0,c.width,c.height);URL.revokeObjectURL(u);const b=await new Promise(y=>c.toBlob(y,'image/jpeg',.88));if(!b)throw new Error('الصورة ما انفتحت');return b};
  const srcOf=k=>{const v=E['i-'+k];return v&&v.v.asset?blobUrl(v.v.asset):first[k]};
  const picture=k=>{const id='i-'+k,cur=E[id]&&E[id].v,vid=/^v\d$/.test(k),still=vid||/^h/.test(k);let blob=null,pos=cur&&cur.pos||'50% 50%',src=srcOf(k);const box=el('div',{className:'pv'}),dot=el('i'),file=el('input',{type:'file',accept:vid?'video/mp4,video/webm':'image/*',hidden:true}),pick=el('button',{textContent:vid?'اختر فيديو':'اختر صورة'});
    const paint=()=>{const m=el(vid?'video':'img',{src});if(vid)Object.assign(m,{muted:true,loop:true,playsInline:true});box.replaceChildren(m,...(still?[]:[dot]));[dot.style.left,dot.style.top]=pos.split(' ');if(vid)m.play().catch(()=>{})};paint();
    const preview=()=>{dirty[id]=1;redraw(new Set([show(id,{asset:cur&&cur.asset,local:blob?src:'',pos})]))};
    pick.onclick=()=>file.click();file.onchange=async()=>{const f=file.files[0];if(!f)return;say.textContent='';try{blob=await small(f);src=URL.createObjectURL(blob);pos='50% 50%';paint();preview()}catch(e){say.textContent=e.message}};
    box.onclick=e=>{if(still)return;const b=box.getBoundingClientRect(),q=(a,o,n)=>Math.min(100,Math.max(0,Math.round((a-o)/n*100)));pos=`${q(e.clientX,b.left,b.width)}% ${q(e.clientY,b.top,b.height)}%`;paint();preview()};
    sheet(vid?'الفيديو':'الصورة',box,...(still?[]:[el('p',{textContent:'المس أهم جزء في الصورة عشان يبقى ظاهر'})]),el('div',{className:'r'},pick,file),foot(async()=>{let asset=cur&&cur.asset||'';if(blob)asset=(await assets.upload(blob)).id;await put(id,{asset,pos})},()=>put(id,null),...(/^h/.test(k)?[]:[cut('x-'+k)])))};
  const tiles=keys=>el('div',{className:'im'},...keys.map(k=>el('button',{onclick:()=>{picture(k)},'aria-label':'غيّر الصورة'},el('img',{src:srcOf(k),alt:'',className:E['x-'+k]?'off':''}))));
  const shut=()=>el('div',{className:'r'},el('button',{textContent:'إغلاق',onclick:close}));
  const links=()=>{const now=k=>E['l-'+k]?E['l-'+k].v.v:LINK[k],I={};for(const k in LINK)I[k]=el('input',{id:'k-'+k,dir:'ltr',inputMode:k==='wa'?'tel':'url',value:k==='wa'?now(k).replace('https://wa.me/',''):now(k)});
    sheet('روابط التواصل',...Object.keys(I).map(k=>el('label',{},el('span',{textContent:NAME[k]}),el('div',{},I[k],cut('x-l-'+k)))),foot(async()=>{for(const k in I){let v=I[k].value.trim();if(k==='wa')v=wa(v);else{if(!/^https?:/.test(v))v='https://'+(/\./.test(v)?v:(k==='ig'?'www.instagram.com/':'x.com/')+v.replace(/^@/,''));v=v.replace(/^http:/,'https:')}if(k==='wa'&&v.length<24)throw new Error('الرقم ناقص');if(v!==now(k))await put('l-'+k,{v})}},async()=>{for(const k in I)await put('l-'+k,null)}))};
  const hero=()=>{const n=HERO.map((_,i)=>i);sheet('الواجهة',el('div',{className:'r'},el('button',{className:'go1',textContent:'عدّل الكلمات',onclick:()=>texts(n.map(i=>'h'+i),'كلمات الواجهة')})),el('div',{className:'r'},...n.map(i=>{const b=cut('x-h'+i);b.textContent=(E['x-h'+i]?'رجّع ':'احذف ')+(KW['h'+i].t||i+1);return b})),el('p',{textContent:'صور الجوال'}),tiles(n.map(i=>'hm'+i)),el('p',{textContent:'صور الكمبيوتر'}),tiles(n.map(i=>'hd'+i)),shut())};

  document.addEventListener('click',e=>{if(!root.classList.contains('ed')||e.target.closest('#sh,#ed'))return;const at=s=>e.target.closest(s);let m;e.preventDefault();e.stopPropagation();if(!sh.hidden)close();const spot=at('[data-say],[data-line],[data-pull],.open,.ph,[data-img]');if(spot&&!at('header,#top'))scrollTo({top:spot.getBoundingClientRect().top+scrollY-84,behavior:'instant'});
    if(at('[data-link]')&&!at('header'))return links();if(at('.logo,#big'))return;
    if(m=at('[data-nav]'))return texts([m.dataset.nav],'القائمة');
    if(at('#write'))return texts(['old','nktb','mhtw','ybr'],'السطر القديم ثم الجديد','write');
    if(m=at('[data-say]'))return texts(m.dataset.say.replace(/\*/g,'').split(' '),'النص',m.closest('section')&&m.closest('section').id);
    if(m=at('[data-line]'))return texts([m.dataset.line],'النص');if(m=at('[data-pull]'))return texts([m.dataset.pull],'النص');
    if(at('#shoot .st'))return sheet('صور التصوير',tiles(SHOTS.map((_,i)=>'s'+i)),shut());
    if(at('#top'))return hero();
    if(at('#build .cmp'))return sheet('الرسم والموقع',tiles(['wire','real']),shut());
    if(m=at('.ph'))return picture(m.querySelector('[data-img]').dataset.img);
    if(m=at('.open'))return picture(m.firstElementChild.dataset.img);if(m=at('[data-img]'))return picture(m.dataset.img)},true);
}
}
