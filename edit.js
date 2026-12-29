/* live editing. everyone sees what was saved; whoever may edit the page also gets the button.
   the site carries no open font: new words are drawn from the owner's own Thmanyah file, on their device only.
   what is saved, by the first letter of its id:
   n a new section or a new opening word · w the words of a heading · t a single word · g the list of a gallery · o the order of the sections
   b colours · i a picture or a clip · m a model standing in a studio picture · l a link · x something removed */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],{KW,GAL,SEQ}=SITE,ORIG={...KW},E={},first={};
$$('[data-img]').forEach(e=>first[e.dataset.img]=e.getAttribute('src'));SHOTS.forEach((s,i)=>first['s'+i]=s.src);HERO.forEach((h,i)=>{first['hm'+i]=h.m.src;first['hd'+i]=h.d.src});
const LINK={wa:'https://wa.me/966534243929',ig:'https://www.instagram.com/nutsaudi/',x:'https://x.com/nutsaudi'},NAME={wa:'رقم الواتساب',ig:'رابط انستقرام',x:'رابط إكس'};
const safe=u=>/^https:\/\//.test(u||'')?u:null,wa=v=>'https://wa.me/'+v.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/\D/g,'').replace(/^00/,'').replace(/^0(?=5\d{8}$)/,'966');
const blobUrl=a=>'/_blob/'+encodeURIComponent(a);

/* colours: a page is its ground and its ink; the ink is chosen to read well unless the owner picks one */
const HEX=/^#[0-9a-f]{6}$/i,VI='#7A5CFF',LI='#B6F23C',WH='#FFFFFF',BK='#0B0B0C',lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]},ratio=(a,b)=>{a=lum(a);b=lum(b);return(Math.max(a,b)+.05)/(Math.min(a,b)+.05)},inkOn=b=>ratio(b,WH)>=3.6?WH:BK;
const same=(a,b)=>!!a&&!!b&&a.toUpperCase()===b.toUpperCase();
const secs=()=>$$('body>section:not(#top)'),HOME=secs().map(e=>e.id),sayOf=id=>id==='end'?$('footer .say'):$('#'+id+'>.say'),ground=id=>id==='end'?$('footer'):$('#'+id);
const WORDS={},FG={};[...HOME,'end'].forEach(id=>{const s=sayOf(id);if(s)WORDS[id]=s.dataset.say;FG[id]=ground(id).dataset.ink});
const SEQ0=SEQ.map(s=>s.slice());

/* what is on the page now: a change not saved yet, else the saved one */
let dirty={};const now=id=>id in dirty?dirty[id]:E[id]?E[id].v:null;

/* put one item on the page. no value puts the original back */
const part=k=>k==='#end'?[$('footer')]:k==='big'?[$('#big')]:k[0]==='#'?[$(k)]:/^(wa|ig|x)$/.test(k.slice(2))&&k.slice(0,2)==='l-'?$$(`[data-link="${k.slice(2)}"]`):$$(`[data-img="${k}"]`).map(e=>e.closest('.open,.ph')||e);
const word=v=>v&&v.k?JSON.parse(v.k):{a:0,b:0,g:[],t:''};
const media=k=>{const v=now('i-'+k);return{src:v&&v.local||(v&&v.asset?blobUrl(v.asset):first[k]||''),pos:v&&/^\d+% \d+%$/.test(v.pos)?v.pos:'',clip:!!(v&&v.clip)}};
const shot=n=>{while(SHOTS.length<=n)SHOTS.push({off:true});const q=media('s'+n),m=now('m-s'+n);SHOTS[n]={src:q.src,pos:q.pos,off:!q.src||!!now('x-s'+n),m:m&&(m.local||m.asset)?{...m,src:m.local||blobUrl(m.asset)}:null}};
const show=(id,v)=>{const k=id.slice(2);let m;switch(id[0]){
  case'n':{if(m=/^h(\d+)$/.exec(k)){const n=+m[1];if(!v){if(HERO[n])HERO[n].off=true;return'hero'}while(SEQ.length<=n){const i=SEQ.length;SEQ.push(['h'+i,BK,WH,'wide','night',.5,.5]);HERO[i]={m:{src:'a/wide.webp'},d:{src:'a/night.webp'},off:true};KW['h'+i]=KW['h'+i]||KW.h0;first['hm'+i]='a/wide.webp';first['hd'+i]='a/night.webp';SEQ0[i]=SEQ[i].slice()}HERO[n].off=!!now('x-h'+n);return'hero'}
    const old=$('#'+k);if(!v){if(old){const s=old.querySelector('.say');if(s)SITE.drop(s);old.remove();delete GAL[k];SITE.inks()}return}if(old)return;
    const e=document.createElement('section');e.id=k;e.className='wh new'+(v.type==='text'?' txt':'');e.dataset.ink=BK;const h=document.createElement('h2');h.className='say';h.dataset.say='';e.append(h);
    if(v.type==='pics'){const g=document.createElement('div');g.className='grid';e.append(g);GAL[k]={el:g,kind:'grid',def:[],L:[]}}
    if(v.type==='wide'){const g=document.createElement('div');g.className='wide';const p=document.createElement('img');p.alt='';p.dataset.img=k+'m';g.append(p);e.append(g)}
    WORDS[k]='';FG[k]=BK;$('#contact').before(e);SITE.say(h,'');SITE.inks();return'page'}
  case'w':{const e=sayOf(k);if(!e)return;const L=v&&Array.isArray(v.ws)?v.ws:null;if(!L)SITE.say(e,WORDS[k]||'');else{L.forEach((q,i)=>KW[`w_${k}_${i}`]=word(q));SITE.say(e,L.map((q,i)=>(i===(v.p||0)?'*':'')+`w_${k}_${i}`).join(' '))}return'text'}
  case't':KW[k]=v?word(v):ORIG[k]||KW.h0;return'text';
  case'g':if(!GAL[k])return;SITE.gal(k,v&&Array.isArray(v.v)?v.v:null);GAL[k].L.forEach(([q])=>{show('i-'+q);if(now('x-'+q))show('x-'+q,1)});return'page';
  case'o':{const L=[...(v&&v.v||HOME)],all=secs().map(e=>e.id);all.forEach(i=>{if(!L.includes(i)){const c=L.indexOf('contact');L.splice(c<0?L.length:c,0,i)}});let at=$('#top');L.forEach(i=>{const e=i!=='top'&&$('body>section[id="'+CSS.escape(i)+'"]');if(e){if(at.nextElementSibling!==e)at.after(e);at=e}});return'page'}
  case'b':{const b=v&&HEX.test(v.b)?v.b:null,c=v&&HEX.test(v.c)?v.c:b?inkOn(b):null;if(m=/^h(\d+)$/.exec(k)){const q=SEQ[+m[1]];if(!q)return;q[1]=b||SEQ0[+m[1]][1];q[2]=c||SEQ0[+m[1]][2];return'hero'}
    const e=ground(k);if(!e)return;const S=e.style;b?S.setProperty('--b',b):S.removeProperty('--b');c?S.setProperty('--c',c):S.removeProperty('--c');b?S.setProperty('--hi',ratio(b,VI)>1.9?VI:LI):S.removeProperty('--hi');e.dataset.ink=c||FG[k];SITE.inks();return}
  case'm':if(m=/^s(\d+)$/.exec(k)){shot(+m[1]);shotsNow()}return;
  case'p':{const e=k==='big'?$('#big'):$('footer .say'),S=e.style,q=v||{};for(const[n,d]of[['x',.5],['z',1]])S.setProperty('--'+n,Number.isFinite(q[n])?q[n]:d);S.setProperty('--y',(Number.isFinite(q.y)?q.y:0)+'px');if(k==='big')S.order=q.o?1:0;return'text'} case'l':{const u=v&&safe(v.v)||LINK[k];$$(`[data-link="${k}"]`).forEach(a=>a.href=u);return}
  case'x':{const off=!!v;if(m=/^s(\d+)$/.exec(k)){shot(+m[1]);SHOTS[+m[1]].off=off||!SHOTS[+m[1]].src;shotsNow();return}if(m=/^h(\d+)$/.exec(k)){if(HERO[+m[1]])HERO[+m[1]].off=off;return'hero'}part(k.replace(/^sec-/,'#')).forEach(e=>e&&e.classList.toggle('gone',off));return'text'}
  case'i':{const q=media(k);if(m=/^s(\d+)$/.exec(k)){shot(+m[1]);shotsNow();return}if(m=/^h([md])(\d+)$/.exec(k)){if(HERO[+m[2]])HERO[+m[2]][m[1]]={src:q.src};return'hero'}
    $$(`[data-img="${k}"]`).forEach(e=>{if(q.clip!==(e.tagName==='VIDEO')&&e.parentElement.className==='wide'){const n=document.createElement(q.clip?'video':'img');if(q.clip)Object.assign(n,{muted:true,loop:true,playsInline:true});else n.alt='';n.dataset.img=k;e.replaceWith(n);e=n;SITE.watch(n.parentElement)}
      if((e.getAttribute('src')||'')!==q.src){if(q.src)e.src=q.src;else e.removeAttribute('src');if(e.tagName==='VIDEO'&&q.src)e.play().catch(()=>{})}if(q.pos)e.style.objectPosition=q.pos;else e.style.removeProperty('object-position')})}}};
const redraw=S=>{if(S.has('text')||S.has('page'))SITE.refit();else if(S.has('hero'))SITE.hero()};
const RANK='nwtgobimxlp';
/* many at once, new sections first */
const apply=ids=>{const S=new Set;ids.sort((a,b)=>RANK.indexOf(a[0])-RANK.indexOf(b[0])).forEach(id=>{try{S.add(show(id,now(id)))}catch(e){console.warn(id,e)}});redraw(S)};

/* ---- letters ---- */
const load=src=>new Promise((y,n)=>{const s=document.createElement('script');s.src=src;s.onload=y;s.onerror=()=>n(new Error('تعذّر التحميل'));document.head.append(s)});
const T='ـ',R=v=>Math.round(v*10)/10,mark=/[\u064B-\u065F\u0670]/,ends=/[\u0621-\u0625\u0627\u0629\u062F-\u0632\u0648\u0649]/,ar=/[\u0621-\u064A]/;
/* the font package as Thmanyah sends it (.zip), or the .otf itself */
const unzip=async(buf,want)=>{const v=new DataView(buf),u=new Uint8Array(buf);let e=buf.byteLength-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)return null;let p=v.getUint32(e+16,true);for(let n=v.getUint16(e+10,true);n--;){const nl=v.getUint16(p+28,true),name=new TextDecoder().decode(u.subarray(p+46,p+46+nl)),cs=v.getUint32(p+20,true),mt=v.getUint16(p+10,true),o=v.getUint32(p+42,true);
    if(!/__MACOSX/.test(name)&&want.test(name)){const at=o+30+v.getUint16(o+26,true)+v.getUint16(o+28,true),d=u.slice(at,at+cs);return mt?new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()):d}
    p+=46+nl+v.getUint16(p+30,true)+v.getUint16(p+32,true)}return null};
const store=f=>new Promise(y=>{try{const q=indexedDB.open('nut-edit',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onerror=()=>y(null);q.onsuccess=()=>{try{const r=f(q.result.transaction('f','readwrite').objectStore('f'));r.onsuccess=()=>y(r.result);r.onerror=()=>y(null)}catch{y(null)}}}catch{y(null)}});
let eng=null;const use=async d=>{if(!self.createHarfBuzz)await load('f/shape.js');const hb=hbjs(await createHarfBuzz({wasmBinary:Uint8Array.from(atob(HBW),c=>c.charCodeAt(0))})),F=x=>hb.createFont(hb.createFace(hb.createBlob(x),0));eng={hb,black:F(d.black),bold:F(d.bold||d.black)}};
const wake=async()=>{if(eng)return true;let d=await store(s=>s.get('sans'));if(!d&&EDIT.type){d=await EDIT.type().catch(()=>null);if(d)await store(s=>s.put(d,'sans'))}if(!d)return false;await use(d);return true};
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
window.EDIT={draw,show,take,use,store,E,apply};

/* ---- saved work ---- */
let assets=null;
const start=async()=>{if(!window.claude)return;const db=await claude.use('db');if(!db)return;const col=db.collection('edits');
  col.onSnapshot(s=>{const C=[],seen={};s.docs.forEach(d=>{seen[d.id]=1;const v=d.data(),j=JSON.stringify(v);if(E[d.id]&&E[d.id].j===j)return;E[d.id]={v,j};if(!(d.id in dirty))C.push(d.id)});for(const id in E)if(!seen[id]&&!s.metadata.fromCache){delete E[id];if(!(id in dirty))C.push(id)}apply(C)},()=>{});
  assets=await claude.use('assets');if(assets)ui(col)};
window.EDIT.ui=(c,a)=>{assets=a;ui(c)};
start().catch(()=>{});

/* ---- the tools ---- */
function ui(col){
  document.head.insertAdjacentHTML('beforeend',`<style>
#ed{position:fixed;z-index:40;left:16px;bottom:16px;display:flex;gap:8px;flex-wrap:wrap}#ed button,#sh button,.tb button,.add{min-height:50px;padding:0 20px;background:var(--k);color:#fff;border:2px solid #fff;font:700 16px/1.2 system-ui,sans-serif}#ed button[hidden]{display:none}#ed button[disabled]{opacity:.5}
.ed #edgo{background:var(--li);color:var(--k);border-color:var(--k)}
.ed :is(.say,[data-line],[data-nav],[data-img],.go a,#shoot .st,#top){outline:2px dashed currentColor;outline-offset:-3px;cursor:pointer}.ed .open{clip-path:none!important}
.tb{display:flex;gap:6px;flex-wrap:wrap;align-items:center;justify-content:center;background:var(--k);padding:10px var(--m);border-block:2px solid var(--li)}.tb button{min-height:46px;padding:0 14px;border-color:#6b6b73}.tb .plus{background:var(--li);color:var(--k);border-color:var(--li);flex:1 0 100%}.tb button[disabled]{opacity:.3}
.add{background:var(--li);color:var(--k);border:0;grid-column:1/-1!important;height:64px!important}.add.in{position:absolute;z-index:4;top:84px;inset-inline:var(--m)}.rail .add{flex:none;height:auto!important;width:160px}
#sh{position:fixed;z-index:50;inset:auto 0 0 0;margin:0 auto;width:100%;max-width:620px;max-height:74vh;overflow:auto;overscroll-behavior:contain;border-top:4px solid var(--li);background:var(--k);color:#fff;padding:20px;font:500 17px/1.5 system-ui,sans-serif}#sh[hidden]{display:none}
.ed footer{padding-bottom:140px}.ed.low footer{padding-bottom:78vh}.ed #big,.ed footer .say{touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;outline:2px dashed currentColor;outline-offset:8px}#sh h3{font-size:21px;margin-bottom:14px}#sh label{display:block;margin-bottom:12px}#sh label span{display:block;margin-bottom:6px}#sh :is(input[type=text],input:not([type])){width:100%;min-height:52px;padding:0 14px;font:700 20px system-ui,sans-serif;border:0;border-radius:0;background:#fff;color:var(--k)}#sh input[dir=ltr]{text-align:left;font-size:17px}#sh input[type=range]{width:100%;height:40px;accent-color:var(--li)}
#sh .r{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}#sh .go1{background:var(--li);color:var(--k);border-color:var(--li);flex:1 0 auto}#sh .cut{background:#fff;color:var(--k)}#sh label div{display:flex;gap:8px}#sh textarea{width:100%;padding:12px 14px;font:600 18px/1.5 system-ui,sans-serif;border:0;border-radius:0;background:#fff;color:var(--k);resize:vertical}#sh [hidden]{display:none}#sh label input:not([type=file],[type=range]){flex:1;width:auto}#sh button[disabled]{opacity:.5}#sh .on{outline:4px solid var(--li);outline-offset:2px}
.ed .say.gone{min-height:90px;padding-block:28px!important}.ed .say.gone::after{content:'+ أضف نص';font:700 22px system-ui,sans-serif}.ed .say.gone svg{display:none}.ed header .gone{min-width:70px;min-height:44px}#sh .im .off{opacity:.3}#sh p{margin:12px 0 8px}#sh p:empty{display:none}
.ed .wide:has(img:not([src]))::after,.ed .wide:has(video:not([src]))::after{content:'اضغط واختر صورة أو فيديو';position:absolute;inset:auto 0 45%;text-align:center;font:700 22px system-ui,sans-serif;pointer-events:none}
#sh .im{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}#sh .im button{padding:0;height:130px;overflow:hidden}#sh .im img{width:100%;height:100%;object-fit:cover}
#sh .sw{display:flex;gap:10px;flex-wrap:wrap}#sh .sw :is(button,input){width:58px;min-height:58px;height:58px;padding:0;border:2px solid #fff;background:var(--q)}#sh .sw .no{width:auto;padding:0 16px;background:var(--k)}#sh .sw input{padding:0;cursor:pointer;background:conic-gradient(red,#ff0,#0f0,#0ff,#00f,#f0f,red);appearance:none}#sh .sw input::-webkit-color-swatch{opacity:0}
#sh .pv{position:relative;width:max-content;max-width:100%;margin:0 auto;cursor:crosshair;overflow:hidden}#sh .pv>:is(img,video){max-height:34vh;max-width:100%;width:auto}#sh .pv>i{position:absolute;width:34px;height:34px;margin:-17px;border:4px solid var(--li);border-radius:50%;box-shadow:0 0 0 2px var(--k);pointer-events:none}
#sh .pv.mo{touch-action:none;cursor:grab}#sh .pv.mo>img{max-height:42vh}#sh .pv .mw{inset:0}#sh .pv b{position:absolute;inset-block:0;border-inline:2px dashed #fff;box-shadow:0 0 0 999px rgba(0,0,0,.35);pointer-events:none}
#tst{position:fixed;z-index:60;top:84px;left:50%;translate:-50% 0;background:var(--li);color:var(--k);padding:12px 20px;font:700 17px system-ui,sans-serif}#tst:empty{display:none}
</style>`);
  const el=(t,p={},...c)=>{const e=document.createElement(t);for(const k in p)k in e&&k!=='list'?e[k]=p[k]:e.setAttribute(k,p[k]);e.append(...c);return e},btn=(t,f,c='')=>el('button',{type:'button',textContent:t,className:c,onclick:f});
  const root=document.documentElement,go=el('button',{id:'edgo',textContent:'تعديل'}),back=el('button',{id:'edun',textContent:'تراجع',hidden:true}),sh=el('div',{id:'sh',hidden:true,role:'dialog'}),say=el('p',{role:'status'}),tst=el('div',{id:'tst',role:'status'});document.body.append(el('div',{id:'ed'},go,back),sh,tst);
  let tt=0;const toast=(t,stay)=>{tst.textContent=t;clearTimeout(tt);if(!stay)tt=setTimeout(()=>tst.textContent='',2200)};
  const why=e=>'ما انحفظ، جرّب مرة ثانية'+(e&&e.message?' ('+e.message+')':'');
  const close=()=>{root.classList.remove('low');const D=Object.keys(dirty);dirty={};apply(D);sh.hidden=true;sh.replaceChildren();bars()};

  /* every save is remembered, so the last one can be taken back */
  const past=[];let step=null;
  const raw=async(id,v)=>{if(v){await col.doc(id).set(v);E[id]={v,j:JSON.stringify(v)}}else{if(E[id])await col.doc(id).delete();delete E[id]}};
  const put=async(id,v)=>{const was=E[id]?E[id].v:null;await raw(id,v||null);if(step)step.push([id,was]);delete dirty[id];apply([id])};
  const group=async f=>{step=[];try{await f()}finally{if(step.length)past.push(step);step=null;back.hidden=!past.length||!root.classList.contains('ed')}};
  back.onclick=async()=>{const s=past.pop();if(!s)return;back.disabled=true;close();toast('يرجّع',1);try{for(const[id,v]of s.slice().reverse())await raw(id,v);apply(s.map(q=>q[0]));toast('رجّعت آخر تعديل')}catch(e){toast(why(e))}back.disabled=false;back.hidden=!past.length;bars()};
  const busy=async(b,f)=>{b.disabled=true;say.textContent='يحفظ';try{await group(f);say.textContent=''}catch(e){say.textContent=why(e)}b.disabled=false};
  const quick=async(f,ok='انحفظ')=>{toast('يحفظ',1);try{await group(f);toast(ok)}catch(e){toast(why(e))}bars()};

  const sheet=(title,...c)=>{sh.replaceChildren(el('h3',{textContent:title}),...c,say);say.textContent='';sh.hidden=false;sh.scrollTop=0;seat()};
  const vv=window.visualViewport,seat=()=>{sh.style.bottom=vv?Math.max(0,innerHeight-vv.height-vv.offsetTop)+'px':'0';if(vv)sh.style.maxHeight=Math.round(vv.height*.74)+'px'};if(vv){vv.addEventListener('resize',seat);vv.addEventListener('scroll',seat)}
  const foot=(save,reset,...more)=>{const s=btn('حفظ',null,'go1');s.onclick=()=>busy(s,async()=>{await save();close()});const L=[s];if(reset){const r=btn('رجّع الأصل');r.onclick=()=>busy(r,async()=>{await reset();close()});L.push(r)}return el('div',{className:'r'},...L,...more,btn('إلغاء',close))};
  const cut=(id,label='احذف')=>{const gone=!!E[id],b=btn(gone?'رجّع المحذوف':label,null,'cut');b.onclick=()=>busy(b,async()=>{await put(id,gone?null:{gone:true});close()});return b};
  const uid=p=>p+Math.random().toString(36).slice(2,8);

  /* ---- words ---- */
  const fontBox=again=>{const f=el('input',{type:'file',accept:'.zip,.otf,.ttf',hidden:true}),b=btn('اختر ملف الخط',()=>f.click(),'go1'),x=el('div',{id:'fontbox'},el('p',{textContent:'عشان أرسم الكلمة الجديدة أحتاج ملف خط ثمانية (zip). مرة وحدة على هذا الجهاز.'}),el('div',{className:'r'},b,f));f.onchange=async()=>{if(!f.files[0])return;say.textContent='يجهّز الخط';try{await take(f.files[0]);say.textContent='';x.remove();again()}catch(e){say.textContent=e.message}};return x};
  const ready=async again=>{if(await wake().catch(()=>false))return true;if(!$('#fontbox'))say.before(fontBox(again));return false};
  const label=(t,...c)=>el('label',{},el('span',{textContent:t}),el('div',{},...c));
  /* a heading is one sentence; any of its words can be the stretched one */
  const sentence=(sid,title,box=[])=>{const id='w-'+sid,e=sayOf(sid),keys=e.dataset.say.split(' ').filter(Boolean),i=el('input',{type:'text',id:'f-say',autocomplete:'off',value:keys.map(k=>KW[k.replace('*','')].t).filter(Boolean).join(' ')}),chips=el('div',{className:'r'}),v0=i.value;let p=Math.max(0,keys.findIndex(k=>k[0]==='*')),pick=false,made=null;
    const paint=()=>{const W=i.value.trim().split(/\s+/).filter(Boolean);chips.replaceChildren(...(W.length>1?W.map((w,n)=>btn(w,()=>{p=n;pick=true;type()},n===p?'on':'')):[]));tip.textContent=W.length>1?'اختر الكلمة اللي تنسحب':''};
    const type=async()=>{const W=i.value.trim().split(/\s+/).filter(Boolean);if(W.length>9){say.textContent='كثيرة، خلها ٩ كلمات أو أقل';return}if(p>=W.length)p=0;paint();if(i.value.trim()===v0&&!pick)return;
      if(!W.length){made={ws:[],p:0}}else{if(!await ready(type))return;if(i.value.trim().split(/\s+/).filter(Boolean).join()!==W.join())return;try{made={p,ws:W.map(t=>{const k=draw(t,'black',true);return{k:JSON.stringify(k),t:k.t}})}}catch{say.textContent='ما قدرت أرسم هذا النص';return}}
      say.textContent='';dirty[id]=made;apply([id])};
    const tip=el('p');let t=0;i.oninput=()=>{clearTimeout(t);t=setTimeout(type,140)};paint();sheet(title,label('اكتب الجملة',i),tip,chips,...box.map(q=>q.node),foot(async()=>{clearTimeout(t);await type();for(const q of box)await q.save();if(made)await put(id,made)},HOME.includes(sid)||sid==='end'?async()=>{await put(id,null);for(const q of box)await q.reset()}:null,btn('احذف النص',()=>{i.value='';pick=true;type()},'cut')))};
  const one=(k,t,wt='black',pull=true)=>{const id='t-'+k,i=el('input',{type:'text',id:'f-'+k,value:KW[k].t,autocomplete:'off'}),v0=KW[k].t;let made;const type=async()=>{const v=i.value.trim();if(v===v0&&!made)return;if(!v)made={k:'',t:''};else{if(!await ready(type))return;if(i.value.trim()!==v)return;try{const q=draw(v,wt,pull);made={k:JSON.stringify(q),t:q.t}}catch{say.textContent='ما قدرت أرسم هذا النص';return}}say.textContent='';dirty[id]=made;apply([id])};let n=0;i.oninput=()=>{clearTimeout(n);n=setTimeout(type,140)};return{node:label(t,i),save:async()=>{clearTimeout(n);await type();if(made)await put(id,made)},reset:()=>put(id,null)}};

  /* ---- colours ---- */
  const colours=(id,title)=>{const v=now('b-'+id)||{},g=/^h\d+$/.test(id)?null:getComputedStyle(ground(id)),hex=c=>'#'+c.match(/\d+/g).slice(0,3).map(n=>(+n).toString(16).padStart(2,'0')).join('');let b=v.b||(g?hex(g.backgroundColor):SEQ[+id.slice(1)][1]),c=v.c||null,touched=false;if(b.length===4)b='#'+[...b.slice(1)].map(q=>q+q).join('');
    const row=(cur,set,auto)=>{const L=[['بنفسجي',VI],['ليموني',LI],['أبيض',WH],['أسود',BK]].map(([n,h])=>{const q=btn('',()=>set(h),same(cur,h)?'on':'');q.style.setProperty('--q',h);q.setAttribute('aria-label',n);return q}),pick=el('input',{type:'color',value:cur||'#888888','aria-label':'لون ثاني'});pick.oninput=()=>set(pick.value,1);if(cur&&!L.some(q=>q.className))pick.className='on';return el('div',{className:'sw'},...L,pick,...(auto?[btn('تلقائي',()=>set(null),'no'+(cur?'':' on'))]:[]))};
    const A=el('div'),B=el('div'),tip=el('p'),paint=()=>{A.replaceChildren(row(b,(h,live)=>{b=h;touched=true;push(live)}));B.replaceChildren(row(c,(h,live)=>{c=h;touched=true;push(live)},true));tip.textContent=c&&ratio(b,c)<2.5?'اللونين قريبين من بعض، النص ما بينقرأ زين':''},push=live=>{dirty['b-'+id]={b,...(c?{c}:{})};apply(['b-'+id]);if(!live)paint();else tip.textContent=c&&ratio(b,c)<2.5?'اللونين قريبين من بعض، النص ما بينقرأ زين':''};paint();
    sheet(title,el('p',{textContent:'لون الخلفية'}),A,el('p',{textContent:'لون النص'}),B,tip,foot(async()=>{if(touched)await put('b-'+id,{b,...(c?{c}:{})})},()=>put('b-'+id,null)))};

  /* ---- pictures ---- */
  const LIMIT=EDIT.limit||30e6;
  const small=async(f,alpha)=>{if(/^video\//.test(f.type)){if(f.size>LIMIT)throw new Error('الفيديو أكبر من '+Math.floor(LIMIT/1e6)+' ميجا');return f.type==='video/quicktime'?new Blob([f],{type:'video/mp4'}):f}const u=URL.createObjectURL(f),m=new Image;m.src=u;try{await m.decode()}catch{throw new Error('الصورة ما انفتحت')}const z=Math.min(1,(alpha?1500:1800)/Math.max(m.naturalWidth,m.naturalHeight));let c=el('canvas');c.width=Math.round(m.naturalWidth*z);c.height=Math.round(m.naturalHeight*z);let x=c.getContext('2d',{willReadFrequently:true});x.drawImage(m,0,0,c.width,c.height);URL.revokeObjectURL(u);
    if(alpha){const see=x.getImageData(0,0,c.width,c.height).data;let holes=0;for(let q=3;q<see.length;q+=4)if(see[q]<25)holes++;if(holes<c.width*c.height*.02){alpha('يفرّغ الخلفية، أول مرة تاخذ وقت أطول');if(!self.cutOut)await load('f/cut.js');await new Promise(y=>setTimeout(y,40));c=await cutOut(c);x=c.getContext('2d',{willReadFrequently:true})}const D=x.getImageData(0,0,c.width,c.height).data;let l=c.width,r=-1,t=c.height,b=-1;for(let y=0;y<c.height;y++)for(let q=0;q<c.width;q++){if(D[(y*c.width+q)*4+3]>24){if(q<l)l=q;if(q>r)r=q;if(y<t)t=y;b=y}}if(r<l)throw new Error('ما لقيت شخص واضح في الصورة');const half=b>=c.height-3,o=el('canvas');o.width=r-l+1;o.height=b-t+1;o.getContext('2d').drawImage(c,-l,-t);c=o;let q=await new Promise(y=>c.toBlob(y,'image/webp',.9));if(!q||q.size>LIMIT){const n=el('canvas');n.width=c.width>>1;n.height=c.height>>1;n.getContext('2d').drawImage(c,0,0,n.width,n.height);q=await new Promise(y=>n.toBlob(y,'image/webp',.9))}q.half=half;return q}
    const b=await new Promise(y=>c.toBlob(y,'image/jpeg',.88));if(!b)throw new Error('الصورة ما انفتحت');return b};
  const files=(accept,multiple,f)=>{const i=el('input',{type:'file',accept,multiple,hidden:true});i.onchange=()=>{const L=[...i.files];i.remove();if(L.length)f(L)};document.body.append(i);i.click()};
  const upload=async f=>{const b=await small(f);return{asset:(await assets.upload(b)).id,pos:'50% 50%',...(/^video\//.test(b.type)?{clip:true}:{})}};

  /* ---- a picture from words. what was made stays at hand until the page is left ---- */
  const SHAPES={tall:['طولية',832,1216],wide:['عرضية',1216,832],box:['مربعة',1024,1024]},made=[];
  const make=({title='ولّد صورة',shape='tall',person=false,use,undo=close})=>{let at=person?null:shape,fine=false,busyNow=false,sel=null;const old=made.filter(q=>q.person===person),t=el('textarea',{id:'f-gen',rows:3,maxLength:900,placeholder:person?'مثال: شاب سعودي بثوب وشماغ، يبتسم ويده في جيبه':'مثال: فنجان قهوة سعودية على طاولة خشب بضوء الصباح',value:old[0]?old[0].prompt:''}),shapes=el('div',{className:'r'}),out=el('div',{className:'pv'}),row=el('div',{className:'im'}),take2=btn(person?'حطه في الصورة':'استخدمها',()=>{const b=sel.blob;use(b)},'go1');
    const paint=()=>{shapes.replaceChildren(...(person?[]:Object.keys(SHAPES).map(k=>btn(SHAPES[k][0],()=>{at=k;paint()},k===at?'on':''))),btn('جودة أعلى',()=>{fine=!fine;say.textContent=fine?'الجودة الأعلى تاخذ من رصيد اليوم أكثر':'';paint()},fine?'on':''));out.replaceChildren(...(sel?[el('img',{src:sel.url})]:[]));const L=made.filter(q=>q.person===person);row.replaceChildren(...(L.length>1?L.map(q=>el('button',{type:'button',className:q===sel?'on':'','aria-label':'اختر هذي',onclick:()=>{sel=q;paint()}},el('img',{src:q.url}))):[]));take2.hidden=!sel;go1.textContent=busyNow?'يولّد':sel?'ولّد غيرها':'ولّد';go1.disabled=busyNow;go1.className=sel?'':'go1'};
    const go1=btn('ولّد',async()=>{const prompt=t.value.trim();if(prompt.length<3){say.textContent='اكتب وصف الصورة أول';return}busyNow=true;paint();const t0=Date.now(),tick=setInterval(()=>{if(!t.isConnected)return clearInterval(tick);say.textContent='يرسم الصورة، تاخذ لين نص دقيقة ('+Math.round((Date.now()-t0)/1000)+')'},1000);say.textContent='يرسم الصورة، تاخذ لين نص دقيقة';
      try{const S=person?[0,832,1408]:SHAPES[at],blob=await EDIT.make({prompt,person,w:S[1],h:S[2],fine,seed:Math.floor(Math.random()*1e9)}),q={blob,url:URL.createObjectURL(blob),person,prompt};made.unshift(q);if(made.length>12)URL.revokeObjectURL(made.pop().url);sel=q;if(t.isConnected)say.textContent=''}catch(e){if(t.isConnected)say.textContent=e.message}clearInterval(tick);busyNow=false;if(t.isConnected){paint();if(sel)out.scrollIntoView({block:'nearest',behavior:'smooth'})}});
    sel=old[0]||null;paint();sheet(title,el('label',{},el('span',{textContent:person?'اوصف الشخص: لبسه ووقفته وتعبيره':'اوصف الصورة، بالعربي عادي'}),t),shapes,out,row,el('div',{className:'r'},take2,go1,btn('رجوع',undo)));if(!old.length)t.focus()};

  /* where a picture sits in its gallery: order, size, out */
  const home=k=>Object.keys(GAL).find(g=>GAL[g].L.some(q=>q[0]===k)),listOf=g=>GAL[g].L.map(q=>q.slice()),keepL=(g,L)=>put('g-'+g,{v:L.map(q=>q[1]?[q[0],q[1]]:[q[0]])});
  const picture=(k,given)=>{const id='i-'+k,cur=E[id]&&E[id].v,g=home(k),any=/m$/.test(k)&&!!$(`.wide [data-img="${k}"]`),vid=/^v/.test(k)||g&&GAL[g].kind==='reel',still=vid||/^h[md]\d/.test(k)||g&&GAL[g].kind==='rail';let blob=null,q=media(k),pos=q.pos||'50% 50%',src=q.src,clip=vid||q.clip;const box=el('div',{className:'pv'}),dot=el('i');
    const paint=()=>{if(!src){box.replaceChildren();return}const m=el(clip?'video':'img',{src});if(clip)Object.assign(m,{muted:true,loop:true,playsInline:true});box.replaceChildren(m,...(still||clip?[]:[dot]));[dot.style.left,dot.style.top]=pos.split(' ');if(clip)m.play().catch(()=>{})};paint();
    const preview=()=>{dirty[id]={asset:cur&&cur.asset||'',local:blob?src:'',pos,...(clip&&!vid?{clip:true}:{})};apply([id])};
    const pick=btn(vid?'اختر فيديو':any?'اختر صورة أو فيديو':src?'بدّل الصورة كلها':'اختر صورة',()=>files(vid?'video/mp4,video/webm,video/quicktime':any?'image/*,video/mp4,video/quicktime':'image/*',false,async([f])=>{say.textContent='';try{blob=await small(f);clip=/^video\//.test(blob.type);src=URL.createObjectURL(blob);pos='50% 50%';paint();preview()}catch(e){say.textContent=e.message}}),src?'':'go1'),gen=!vid&&EDIT.make?[btn('ولّد صورة بدالها',()=>{close();make({shape:/^hd|^real|^wire/.test(k)||any?'wide':'tall',undo:()=>{close();picture(k)},use:b=>{close();picture(k,b)}})})]:[];
    box.onclick=e=>{if(still||clip)return;const b=box.getBoundingClientRect(),q=(a,o,n)=>Math.min(100,Math.max(0,Math.round((a-o)/n*100)));pos=`${q(e.clientX,b.left,b.width)}% ${q(e.clientY,b.top,b.height)}%`;paint();preview()};
    const more=[],m=/^s(\d+)$/.exec(k);
    if(g){const L=listOf(g),at=L.findIndex(q=>q[0]===k),mv=n=>{const M=listOf(g),x=M.splice(at,1)[0];M.splice(n,0,x);close();quick(()=>keepL(g,M)).then(()=>{const e=$(`[data-img="${k}"]`);if(e)e.scrollIntoView({block:'center',behavior:'smooth'})})};more.push(el('div',{className:'r'},el('button',{type:'button',textContent:'قدّمها',disabled:at<1,onclick:()=>mv(at-1)}),el('button',{type:'button',textContent:'أخّرها',disabled:at>=L.length-1,onclick:()=>mv(at+1)})));
      if(GAL[g].kind==='grid')more.push(el('p',{textContent:'الحجم'}),el('div',{className:'r'},...[['l','بالعرض'],['m','كبيرة'],['s','صغيرة']].map(([z,t])=>btn(t,()=>{const M=listOf(g);M[at][1]=z;close();quick(()=>keepL(g,M)).then(()=>picture(k))},L[at][1]===z?'on':''))))}
    if(m)more.push(el('div',{className:'r'},btn(now('m-'+k)?'عدّل المودل':'حط مودل على الصورة',()=>{close();model(k)},'go1')));
    const added=!first[k],del=g?btn('احذف',null,'cut'):m&&added?btn('احذف',null,'cut'):null;if(del)del.onclick=()=>busy(del,async()=>{if(g)await keepL(g,listOf(g).filter(q=>q[0]!==k));if(added){await put(id,null);if(m)await put('m-'+k,null)}close()});
    sheet(clip?'الفيديو':'الصورة',box,...(still||clip||!src?[]:[el('p',{textContent:'المس أهم جزء في الصورة عشان يبقى ظاهر'})]),...(m?more:[]),el('div',{className:'r'},pick,...gen),...(m?[]:more),foot(async()=>{let asset=cur&&cur.asset||'';if(blob)asset=(await assets.upload(blob)).id;if(blob||cur||pos!=='50% 50%')await put(id,{asset,pos,...(clip&&!vid?{clip:true}:{})})},added?null:()=>put(id,null),...(del?[del]:/^h/.test(k)||any||/^(wire|real)$/.test(k)?[]:[cut('x-'+k)])));if(given)(async()=>{try{blob=await small(given);clip=false;src=URL.createObjectURL(blob);pos='50% 50%';paint();preview()}catch(e){say.textContent=e.message}})()};
  const addPics=(g,build)=>files(!build&&GAL[g].kind==='reel'?'video/mp4,video/webm,video/quicktime':'image/*',true,F=>{putPics(g,F,build)});
  const putPics=(g,F,build)=>{quick(async()=>{if(build)await build();const L=listOf(g);for(const f of F){const k=uid(GAL[g].kind==='reel'?'va':'a');await put('i-'+k,await upload(f));L.push(GAL[g].kind==='grid'?[k,F.length===1&&!L.length?'l':'s']:[k])}await keepL(g,L)},F.length>1?'انضافت الصور':'انضافت').then(()=>build&&to(g))};
  const tiles=keys=>el('div',{className:'im'},...keys.map(k=>el('button',{type:'button',onclick:()=>{picture(k)},'aria-label':'غيّر الصورة'},el('img',{src:media(k).src,alt:'',className:now('x-'+k)?'off':''}))));
  const shut=(...c)=>el('div',{className:'r'},...c,btn('إغلاق',close));

  /* ---- a model on a studio picture: dragged into place, sized, lit ---- */
  const model=(k,direct,given)=>{const id='m-'+k,n=+k.slice(1),cur=E[id]&&E[id].v,ph=media(k),pp=(ph.pos||'50% 50%').split(' ').map(parseFloat);const own=k==='s0'&&!ph.asset&&ph.src===first.s0,full=own?{x:52,y:68,s:31,l:.8,sh:true}:{x:50,y:94,s:62,l:.9,sh:true},half=own?{x:62,y:100.5,s:40,l:.75,sh:false}:{x:50,y:100.5,s:60,l:.9,sh:false};let v=cur?{...cur}:{...full,f:false},blob=null,src=cur?blobUrl(cur.asset):'';let placed=!!cur;shotsNow(n);
    const back0=el('img',{src:ph.src}),mw=el('div',{className:'mw'}),sd=el('i'),md=el('img',{alt:''}),fr=el('b'),box=el('div',{className:'pv mo'},back0,mw,fr);mw.append(sd,md);if(src)md.src=src;
    const lay=()=>{const w=back0.clientWidth,h=back0.clientHeight;if(!w||!back0.naturalWidth)return;const fw=Math.min(w,h*390/844);fr.style.cssText=`width:${fw}px;left:${(w-fw)*pp[0]/100}px`;mw.hidden=!md.naturalWidth;if(!mw.hidden)SITE.stand(mw,md,sd,{w,h,nw:back0.naturalWidth,nh:back0.naturalHeight,px:50,py:50},v)};back0.onload=md.onload=lay;
    const push=()=>{lay();if(!src)return;dirty[id]={...v,...(blob?{local:src}:{})};apply([id])};
    let g=null;box.onpointerdown=e=>{if(!src)return;box.setPointerCapture(e.pointerId);g=[e.clientX,e.clientY,v.x,v.y];e.preventDefault()};box.onpointermove=e=>{if(!g)return;v.x=Math.round(Math.max(-20,Math.min(120,g[2]+(e.clientX-g[0])/back0.clientWidth*100))*10)/10;v.y=Math.round(Math.max(10,Math.min(170,g[3]+(e.clientY-g[1])/back0.clientHeight*100))*10)/10;push()};box.onpointerup=box.onpointercancel=()=>g=null;
    const slide=(t,key,min,max,z)=>{const i=el('input',{type:'range',min,max,step:1,value:v[key]*z,'aria-label':t});i.oninput=()=>{v[key]=i.value/z;push()};return el('label',{},el('span',{textContent:t}),i)};
    const tools=el('div'),draw2=()=>{tools.replaceChildren(...(src?[el('p',{textContent:'اسحبه بإصبعك لمكانه. الخط المنقّط هو اللي يبان في الجوال'}),slide('الحجم','s',15,160,1),slide('الإضاءة','l',40,140,100),el('div',{className:'r'},btn('اقلبه',()=>{v.f=!v.f;push()}),btn(v.sh===false?'رجّع الظل':'شيل الظل',()=>{v.sh=v.sh===false;push();draw2()}))]:[el('p',{textContent:'ارفع أي صورة لشخص، والخلفية تنشال من نفسها ويوقف في الصورة. صورة الاستوديو تبقى مثل ما هي'})]))};draw2();
    const bring=async f=>{say.textContent='يجهّز الصورة';pick.disabled=true;try{blob=await small(f,t=>say.textContent=t);pick.disabled=false;src=URL.createObjectURL(blob);md.src=src;await md.decode();if(!placed){v={...v,...(blob.half?half:full)};placed=true}say.textContent=blob.half?'الصورة نصفية، صورة كاملة من الراس للقدم توقف أحسن':'';pick.textContent='غيّر المودل';pick.className='';draw2();push()}catch(e){pick.disabled=false;say.textContent=e.message}},pick=btn(src?'غيّر المودل':'اختر صورة المودل',()=>files('image/*',false,([f])=>bring(f)),src?'':'go1'),gen=EDIT.make?[btn('ولّد مودل',()=>{close();make({title:'ولّد مودل',person:true,undo:()=>{close();model(k)},use:b=>{close();model(k,false,b)}})},src?'':'go1')]:[];
    sheet(own?'مودل قدام الشعار':'مودل في الصورة',box,el('div',{className:'r'},pick,...gen),tools,el('div',{className:'r'},btn('غيّر صور التصوير نفسها',()=>{close();shots()})),foot(async()=>{if(!src)return;let asset=cur&&cur.asset;if(blob)asset=(await assets.upload(blob)).id;const{local,...w}=v;await put(id,{...w,asset})},null,...(cur?[(()=>{const b=btn('شيل المودل',null,'cut');b.onclick=()=>busy(b,async()=>{await put(id,null);close()});return b})()]:[])));requestAnimationFrame(lay);if(given)bring(given)};
  const shots=()=>sheet('صور التصوير',tiles(SHOTS.map((q,i)=>q.src?'s'+i:0).filter(Boolean)),shut(btn('+ أضف صور',()=>files('image/*',true,F=>{close();quick(async()=>{let n=SHOTS.length;for(const f of F)await put('i-s'+n++,await upload(f))},'انضافت')}),'go1'),...(EDIT.make?[btn('+ ولّد صورة',()=>{close();make({undo:()=>{close();shots()},use:b=>{close();quick(async()=>{const n=SHOTS.length;await put('i-s'+n,await upload(b));shotsNow(n)},'انضافت')}})},'go1')]:[])));

  /* ---- the opening ---- */
  const heroOn=()=>SEQ.map((_,i)=>i).filter(i=>i<6||now('n-h'+i));
  const heroOne=i=>{const w=one('h'+i,'الكلمة'),n=i>=6,b=btn(now('x-h'+i)?'رجّعها':'احذفها',null,'cut');b.onclick=()=>busy(b,async()=>{if(n){await put('n-h'+i,null);await put('t-h'+i,null)}else await put('x-h'+i,now('x-h'+i)?null:{gone:true});close()});go2(i);sheet('كلمة الواجهة',w.node,el('div',{className:'r'},btn('اللون',()=>{close();go2(i);colours('h'+i,'لون الكلمة')}),btn('صورة الجوال',()=>{close();picture('hm'+i)}),btn('صورة الكمبيوتر',()=>{close();picture('hd'+i)})),foot(w.save,n?null:w.reset,b))},go2=i=>{const L=SEQ.map((_,i)=>i).filter(i=>!HERO[i].off),a=L.indexOf(i);if(a>=0)window.go(a*4.2+1.2)};
  const hero=()=>sheet('الواجهة',el('p',{textContent:'اختر الكلمة اللي تبي تعدّلها'}),el('div',{className:'r'},...heroOn().map(i=>btn(KW['h'+i].t||'فاضية',()=>heroOne(i),now('x-h'+i)?'cut':''))),shut(btn('+ أضف كلمة',()=>{const n=Math.max(6,SEQ.length);let i=6;while(now('n-h'+i))i++;if(i>13){say.textContent='وصلت للحد';return}quick(async()=>{await put('n-h'+i,{type:'hero'})},'انضافت').then(()=>heroOne(i))},'go1')));

  /* ---- links ---- */
  const links=()=>{const nowL=k=>E['l-'+k]?E['l-'+k].v.v:LINK[k],I={};for(const k in LINK)I[k]=el('input',{type:'text',id:'k-'+k,dir:'ltr',inputMode:k==='wa'?'tel':'url',value:k==='wa'?nowL(k).replace('https://wa.me/',''):nowL(k)});
    sheet('روابط التواصل',...Object.keys(I).map(k=>el('label',{},el('span',{textContent:NAME[k]}),el('div',{},I[k],cut('x-l-'+k)))),foot(async()=>{for(const k in I){let v=I[k].value.trim();if(k==='wa')v=wa(v);else{if(!/^https?:/.test(v))v='https://'+(/\./.test(v)?v:(k==='ig'?'www.instagram.com/':'x.com/')+v.replace(/^@/,''));v=v.replace(/^http:/,'https:')}if(k==='wa'&&v.length<24)throw new Error('الرقم ناقص');if(v!==nowL(k))await put('l-'+k,{v})}},async()=>{for(const k in I)await put('l-'+k,null)}))};

  /* ---- sections: a bar above each one ---- */
  const order=()=>secs().map(e=>e.id),to=id=>{const e=$('#'+id);if(e)scrollTo({top:e.getBoundingClientRect().top+scrollY-150,behavior:'smooth'})};
  const addAt=n=>sheet('أضف قسم',el('div',{className:'r'},...[['text','جملة كبيرة'],['pics','معرض صور'],['wide','صورة أو فيديو بعرض الشاشة']].map(([type,t])=>btn(t,()=>{const id=uid('n'),L=order();L.splice(n,0,id);close();const make=async()=>{await put('n-'+id,{type});await put('o-page',{v:L})};if(type==='pics')return addPics(id,make);quick(make,'انضاف القسم').then(()=>{to(id);if(type==='text')sentence(id,'النص');if(type==='wide')picture(id+'m')})},'go1'))),shut());
  const bars=()=>{$$('.tb,.add').forEach(e=>e.remove());if(!root.classList.contains('ed'))return;const L=order();
    L.forEach((id,n)=>{const e=$('#'+id),x='x-sec-'+id,gone=!!now(x),mine=!!now('n-'+id),mv=d=>{const M=order(),q=M.splice(n,1)[0];M.splice(n+d,0,q);quick(()=>put('o-page',{v:M})).then(()=>to(id))};
      const del=btn(gone?'رجّع القسم':'احذف القسم',()=>quick(async()=>{if(mine){const G=GAL[id],K=G?G.L.map(q=>q[0]):[id+'m'];await put('n-'+id,null);await put('o-page',{v:order().filter(q=>q!==id)});for(const q of['w-'+id,'b-'+id,'g-'+id,...K.map(k=>'i-'+k)])if(E[q])await put(q,null)}else await put(x,gone?null:{gone:true})},gone?'رجع':'انحذف'));
      e.before(el('div',{className:'tb'},btn('+ أضف قسم هنا',()=>addAt(n),'plus'),el('button',{type:'button',textContent:'↑ فوق',disabled:!n,onclick:()=>mv(-1)}),el('button',{type:'button',textContent:'↓ تحت',disabled:n===L.length-1,onclick:()=>mv(1)}),btn('اللون',()=>{to(id);colours(id,'لون القسم')}),del))});
    $('footer').before(el('div',{className:'tb'},btn('+ أضف قسم هنا',()=>addAt(L.length),'plus'),btn('لون آخر الصفحة',()=>{colours('end','لون آخر الصفحة');low()}),btn('الشعار اللي تحت',()=>place('big')),btn(now('x-sec-end')?'رجّع آخر الصفحة':'احذف آخر الصفحة',()=>quick(()=>put('x-sec-end',now('x-sec-end')?null:{gone:true})))));
    const st=btn('+ حط مودل قدام الشعار',()=>{const k='s0';shotsNow(0);$('#shoot .st').scrollIntoView({block:'start'});model(k,true)},'add in');$('#shoot .st').append(st);
    for(const g in GAL)GAL[g].el.append(btn(GAL[g].kind==='reel'?'+ أضف فيديو':'+ أضف صور',()=>addPics(g),'add'),...(EDIT.make&&GAL[g].kind!=='reel'?[btn('+ ولّد صورة بالذكاء',()=>make({shape:GAL[g].kind==='rail'?'tall':'box',use:b=>{close();putPics(g,[b])}}),'add')]:[]))};
  /* ---- the logo and the line at the bottom: dragged on the page itself, sized in the sheet ---- */
  const low=()=>{root.classList.add('low');scrollTo({top:$('footer').getBoundingClientRect().top+scrollY-90,behavior:'instant'})};
  const spotOf=k=>({x:.5,y:0,z:1,...(now('p-'+k)||{})}),itemOf=k=>k==='big'?$('#big'):$('footer .say');
  const place=k=>{const id='p-'+k,v=spotOf(k),big=k==='big',set=()=>{dirty[id]={...v};apply([id])},row=el('div',{className:'r'}),paint=()=>{row.replaceChildren(...[['يمين',1],['وسط',.5],['يسار',0]].map(([t,x])=>btn(t,()=>{v.x=x;set();paint()},Math.abs(v.x-x)<.01?'on':'')),...(big?[btn(v.o?'فوق الجملة':'تحت الجملة',()=>{v.o=!v.o;set();paint()})]:[]))},sl=(t,key,min,max,z)=>{const i=el('input',{type:'range',min,max,step:1,value:v[key]*z,'aria-label':t});i.oninput=()=>{v[key]=i.value/z;set()};return el('label',{},el('span',{textContent:t}),i)};paint();
    sheet(big?'الشعار اللي تحت':'الجملة اللي تحت',row,sl('الحجم','z',40,big?320:400,100),sl('المسافة فوقه','y',0,260,1),foot(()=>put(id,{...v}),()=>put(id,null),...(big?[cut('x-big','احذف الشعار')]:[])));low()};
  let dr=null,held=0;const from=e=>root.classList.contains('ed')&&sh.hidden&&e.target.closest?e.target.closest('#big')?'big':e.target.closest('footer .say:not(.gone)')?'say':null:null;
  document.addEventListener('pointerdown',e=>{const k=from(e);if(!k||e.button)return;dr={k,e:itemOf(k),X:e.clientX,Y:e.clientY,on:false,id:e.pointerId}});
  document.addEventListener('pointermove',e=>{if(!dr||e.pointerId!==dr.id)return;const a=e.clientX-dr.X,b=e.clientY-dr.Y;if(!dr.on&&Math.hypot(a,b)<7)return;if(!dr.on){dr.on=true;dr.e.setPointerCapture(e.pointerId)}dr.e.style.transform=`translate(${a}px,${b}px)`});
  const drop=e=>{if(!dr||e.pointerId!==dr.id)return;const d=dr;dr=null;if(!d.on)return;held=Date.now();const other=itemOf(d.k==='big'?'say':'big'),m=d.e.getBoundingClientRect(),o=other.getBoundingClientRect(),W=$('.end').getBoundingClientRect(),v=spotOf(d.k),B=spotOf('big');d.e.style.transform='';if(e.type==='pointercancel')return;
    const free=W.width-m.width;v.x=free>1?Math.round(Math.min(1,Math.max(0,(m.left-W.left)/free))*1000)/1000:.5;if(Math.abs(v.x-.5)<.03)v.x=.5;
    const bigLow=(d.k==='big'?m.top+m.height/2>o.top+o.height/2:o.top+o.height/2>m.top+m.height/2)&&!!o.height,was=!!B.o;v.y=bigLow===was?Math.round(Math.min(260,Math.max(0,v.y+e.clientY-d.Y))):0;
    if(d.k==='big'){v.o=bigLow;quick(()=>put('p-big',v))}else quick(async()=>{await put('p-say',v);if(bigLow!==was)await put('p-big',{...B,o:bigLow})})};
  document.addEventListener('pointerup',drop);document.addEventListener('pointercancel',drop);
  go.onclick=()=>{const on=root.classList.toggle('ed');go.textContent=on?'خلصت':'تعديل';close();back.hidden=!on||!past.length;SITE.refit()};

  document.addEventListener('click',e=>{if(!root.classList.contains('ed')||e.target.closest('#sh,#ed,.tb,.add,input[type=file]'))return;const at=s=>e.target.closest(s);let m;e.preventDefault();e.stopPropagation();if(Date.now()-held<350)return;if(!sh.hidden)close();const spot=at('.say,.open,.ph,[data-img],.wide');if(spot&&!at('header,#top'))scrollTo({top:spot.getBoundingClientRect().top+scrollY-84,behavior:'instant'});
    if(at('[data-link]')&&!at('header'))return links();if(at('.logo'))return toast('الشعار اللي فوق ثابت');if(at('#big'))return place('big');
    if(m=at('[data-nav]')){const w=one(m.dataset.nav,'النص','bold',false);return sheet('القائمة',w.node,foot(w.save,w.reset))}
    if(at('#write')){const w=one('old','السطر القديم اللي ينشال','black',false);return sentence('write','النص',[w])}
    if(at('footer .say')){sentence('end','النص');sh.lastElementChild.before(el('div',{className:'r'},btn('مكان الجملة وحجمها',()=>{close();place('say')})));return low()}if(m=at('.say'))return sentence(m.closest('section').id,'النص');
    if(at('#shoot .st'))return model('s'+shotsNow.at());
    if(at('#top'))return hero();
    if(at('#build .cmp'))return sheet('الرسم والموقع',tiles(['wire','real']),shut());
    if(m=at('.wide'))return picture(m.firstElementChild.dataset.img);
    if(m=at('.ph'))return picture(m.querySelector('[data-img]').dataset.img);
    if(m=at('.open'))return picture(m.firstElementChild.dataset.img);if(m=at('[data-img]'))return picture(m.dataset.img)},true);
}
}
