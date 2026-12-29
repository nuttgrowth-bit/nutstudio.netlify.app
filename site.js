{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,seg=(t,a,d)=>cl((t-a)/d),io=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},expo=x=>x<=0?0:x>=1?1:x<.5?2**(20*x-10)/2:(2-2**(-20*x+10))/2,back=(x,k=.9)=>{x=cl(x);return 1+(k+1)*(x-1)**3+k*(x-1)**2},sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const VI='#7A5CFF',K='#0B0B0C',LI='#B6F23C',W='#fff',NS='http://www.w3.org/2000/svg';

/* ---- letters. d(k,u) draws word k with its joining stroke pulled to u; the right edge sits at 0 ---- */
function d(k,u,ox=0,oy=0,s=1){let o='';const T=(ops,x,y)=>{for(const[c,a]of ops){const f=p=>((ox+(x+p[0])*s).toFixed(1)+' '+(oy+(y-p[1])*s).toFixed(1));o+=c==='m'?'M'+f(a[0]):c==='l'?'L'+f(a[0]):c==='c'&&a.length===3?'C'+f(a[0])+' '+f(a[1])+' '+f(a[2]):c==='z'||c==='c'?'Z':''}};
  const uy=Math.min(u,1)+Math.max(0,1-Math.exp(-(u-1)*.9))*.9*(u>1),w=mix(k.a,k.b,u);
  for(const[xa,xb,y,A,B]of k.g){const x=mix(xa,xb,u)-w;T(B?A.map(([c,p],i)=>[c,p.map((q,j)=>{const b=B[i][1][j];return[mix(q[0],b[0],u),mix(q[1],b[1],uy)]})]):A,x,-y)}return o}
const wU2=(k,w)=>k.b-k.a<1?0:wU(k,w);const wU=(k,w)=>(w-k.a)/(k.b-k.a),wMin=k=>mix(k.a,k.b,0);
const svg=(vb,p='')=>{const e=document.createElementNS(NS,'svg');e.setAttribute('viewBox',vb);e.setAttribute('aria-hidden','true');e.innerHTML=p;return e};
const probe=svg('0 0 10 10','<path/>');probe.style.cssText='position:absolute;width:0;height:0;visibility:hidden';document.body.append(probe);
const ink=p=>{const e=probe.firstChild;e.setAttribute('d',p);const b=e.getBBox();return[b.x,b.y,b.x+b.width,b.y+b.height]};

/* the least line spacing at which no dot or tail of one line comes near the letters of the next */
const gc=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
const gaps=(P,w,z)=>{const W=360,k=W/w,Z=z*k,H=Math.ceil(Z*2.4),B=Math.round(Z*1.4),R=Math.round(Z*.09);gc.canvas.width=W;gc.canvas.height=H;const q=P.map(p=>{gc.setTransform(1,0,0,1,0,0);gc.clearRect(0,0,W,H);gc.setTransform(k,0,0,k,0,B);gc.fillStyle='#000';gc.fill(p);const D=gc.getImageData(0,0,W,H).data,t=[],b=[];for(let x=0;x<W;x++){t[x]=1e9;b[x]=-1e9;for(let y=0;y<H;y++)if(D[(y*W+x)*4+3]>110){if(t[x]>1e8)t[x]=y;b[x]=y}}return[t,b]});let g=Z*1.2;for(let i=1;i<q.length;i++)for(let x=0;x<W;x++)for(let j=Math.max(0,x-R);j<=Math.min(W-1,x+R);j++)g=Math.max(g,q[i-1][1][j]-q[i][0][x]+Z*.24);return g/Z};
/* a line of the page: '*' marks the pulled word. it always ends exactly on both margins */
class Say{constructor(el){this.el=el;this.p=-1;this.t=calm?1:0;this.L=el.dataset.say.split(' ').filter(Boolean).map(s=>s[0]==='*'?{key:s.slice(1),pull:1,base:1}:{key:s});this.all=this.L;this.sr=document.createElement('span');this.sr.className='sr';el.append(this.sr);this.s=svg('0 0 100 100');el.append(this.s);this.L.forEach(l=>{l.e=document.createElementNS(NS,'path');this.s.append(l.e)})}
  fit(){this.L=this.all.filter(l=>KW[l.key].t);this.all.forEach(l=>{l.pull=l.base;if(l.e)l.e.style.display=KW[l.key].t?'':'none'});this.el.classList.toggle('gone',!this.L.length);if(!this.L.length)return;if(!this.L.some(l=>l.pull))this.L[0].pull=1;this.L.length<2&&!this.el.closest('footer')?this.el.style.setProperty('--say','clamp(190px,30vw,400px)'):this.el.style.removeProperty('--say');const w=this.s.getBoundingClientRect().width||this.el.clientWidth;if(!w)return;this.w=w;this.L.forEach(l=>l.k=KW[l.key]);this.sr.textContent=this.L.map(l=>l.k.t).join(' ');const n=this.L.length,gap=.24,mid=this.L.find(l=>l.pull),long=this.L.reduce((a,l)=>a+(l.pull?wMin(l.k)*1.15:l.k.a)/1000,0)+gap*(n-1),row=w>=720||this.el.closest('footer')||w/long>=26;let z;
    if(row&&n>1){const st=this.L.reduce((a,l)=>a+(l.pull?0:l.k.a),0)/1000+gap*(n-1);z=Math.min(w/(st+wMin(mid.k)/1000*1.35),w*.2);let x=w;for(const l of this.L){const W_=l.pull?w-st*z:l.k.a*z/1000;Object.assign(l,{x,y:0,W:W_,z,c:0});x-=W_+gap*z}}
    else{z=n>1?Math.min(w*.25,...this.L.map(l=>w/(l.k.a/1000*1.03))):Math.min(w*.31,w/(wMin(mid.k)/1000*1.1));this.L.forEach((l,i)=>Object.assign(l,{x:w,y:0,W:w,z,c:1}))}
    mid.dx=0;for(let r=0;r<3;r++){const b=ink(this.L.map(l=>this.path(l,1)).join(''));if(row&&n>1){const e=b[2]-w;if(Math.abs(e)>.3)this.L.forEach(l=>l.x-=e);const f=b[0]-e;mid.W+=f;let on=0;this.L.forEach(l=>{if(on)l.x-=f;if(l.pull)on=1})}else for(const l of this.L){const q=ink(this.path(l,1));l.x-=q[2]-w;if(l.k.b-l.k.a>1)l.W-=(q[2]-q[0])-w;else l.x-=(w-(q[2]-q[0]))/2}}
    if(!row||n<2){const g=z*gaps(this.L.map(l=>new Path2D(d(l.k,l.k.b-l.k.a>1?Math.max(0,wU(l.k,l.W/z*1000)):0,l.x,0,z/1000))),w,z);this.L.forEach((l,i)=>l.y=i*g)}
    const b=ink(this.L.map(l=>this.path(l,1)).join(''));this.s.setAttribute('viewBox',`0 ${b[1].toFixed(1)} ${w} ${(b[3]-b[1]).toFixed(1)}`);this.L.forEach(l=>{l.e.removeAttribute('transform');if(!l.pull&&!l.c)l.e.setAttribute('d',this.path(l,1))});this.s.style.transform='';this.p=-1}
  path(l,p){if(!l.pull&&!l.c)return d(l.k,0,l.x,l.y,l.z/1000);const s=l.z/1000;if(l.k.b-l.k.a<1)return d(l.k,0,l.x,l.y,s);const W_=mix(Math.min(wMin(l.k)*s,l.W),l.W,p),x=l.c?l.x-(l.W-W_)/2:l.x;l.now=W_;return d(l.k,Math.max(0,wU(l.k,W_/s)),x,l.y,s)}
  draw(p){if(!this.L.length||!this.w)return;if(Math.abs(p-this.p)<.0004)return;this.p=p;let gone=0;for(const l of this.L){if(l.pull||l.c){l.e.setAttribute('d',this.path(l,p));gone=l.W-l.now}else if(!l.c)l.e.setAttribute('transform',gone?`translate(${gone.toFixed(1)} 0)`:'')}
    if(!this.L[0].c&&this.L.length>1)this.s.style.transform=`translateX(${-gone/2}px)`}}
const says=$$('[data-say]').map(e=>new Say(e));
const lk=(c='')=>svg(`0 0 ${LOCKW} 340`,MARK.map(p=>`<path d="${p}"/>`).join('')+`<path d="${NAME}"/>`);
$('.logo').append(lk());$('#big').append(lk());
const line=(k,u=0)=>{const p=d(k,u),b=ink(p);return svg(`${b[0]} ${b[1]} ${b[2]-b[0]} ${b[3]-b[1]}`,`<path d="${p}"/>`)};
const navs=()=>$$('[data-nav]').forEach(a=>{const k=KW[a.dataset.nav];a.classList.toggle('gone',!k.t);if(!k.t)return a.replaceChildren();const p=d(k,0),b=ink(p);a.replaceChildren(svg(`${b[0]} -780 ${b[2]-b[0]} 1080`,`<path d="${p}"/>`))});navs();

/* ---- work ---- */
const GAL={work:{el:$('#grid'),kind:'grid',rest:['g2','g4'],def:[['g0','bill',8,'44vw',12,'66vw'],['g1','shoulder',4,'44vw',6,'66vw','45% 60%'],['g5','sign',7,'46vw',6,'66vw','44% 50%'],['g3','bus',5,'46vw',12,'100vw','42% 52%'],['g6','brick',4,'48vw',6,'74vw','45% 60%'],['g7','phone',4,'48vw',6,'74vw'],['g8','ivy',4,'48vw',12,'80vw','20% 40%'],['g2','s-man',4,'48vw',6,'66vw','50% 40%'],['g4','s-hand',4,'48vw',6,'66vw','50% 62%']]},
  design:{el:$('#rail'),kind:'rail',def:['p-man','p-hand','p-riyadh','p-cam','p-big','p-crew'].map((n,i)=>['r'+i,n])},move:{el:$('#reel'),kind:'reel',def:[['v0','move'],['v1','draw'],['v2','think']]}};
const SIZE={l:[12,'56vw',12,'66vw'],m:[8,'44vw',12,'66vw'],s:[4,'44vw',6,'66vw']};
/* L: [key, size] in order. nothing given: the original set */
const gal=(id,L)=>{const G=GAL[id],D={};G.def.forEach(q=>D[q[0]]=q);G.L=L||G.def.filter(q=>!(G.rest||[]).includes(q[0])).map(q=>[q[0]]); /* rest: pictures the posters below already show; an order the owner saved still finds them */
  G.el.replaceChildren(...G.L.map(([k,z])=>{const q=D[k],src=q?`a/${q[1]}.${G.kind==='reel'?'mp4':'webp'}`:'';
  if(G.kind==='reel'){const v=document.createElement('video');Object.assign(v,{muted:true,loop:true,playsInline:true,preload:'metadata'});v.dataset.img=k;if(src)v.src=src;return v}
  const m=document.createElement('img');m.dataset.img=k;m.loading='lazy';m.alt=G.kind==='rail'?'تصميم من حملة نت':'';if(src)m.src=src;if(G.kind==='rail'){m.width=1080;m.height=1350;return m}
  const b=document.createElement('button'),t=z&&SIZE[z]||q&&q.slice(2)||SIZE.s;b.className='open';b.dataset.see='';b.setAttribute('aria-label','كبّر الصورة');['w','h','s','g'].forEach((n,i)=>b.style.setProperty('--'+n,t[i]));b.style.setProperty('--p',q&&q[6]||'50% 50%');b.append(m);return b}));watch(G.el)};
const box=$('#box');document.addEventListener('click',e=>{const b=e.target.closest('.grid button.open');if(b){box.firstElementChild.src=b.firstElementChild.src;box.showModal()}});box.lastElementChild.onclick=()=>box.close();

/* ---- ideas: rings that all look alike, until one of them steps aside. touch any of them ---- */
{const p=$('#pick');for(let i=0;i<27;i++)p.append(svg('0 0 340 340',`<g>${MARK.map(q=>`<path d="${q}"/>`).join('')}</g>`));let t=0,k=0,me;const wide=()=>innerWidth>760,O=()=>wide()?[13,6,20,10,25,3,17]:[12,8,16,3,11,19,5],to=e=>{if(me)me.classList.remove('me');me=e;e.classList.add('me')},next=()=>to(p.children[O()[k++%7]]);
 p.onclick=e=>{const q=e.target.closest('svg');if(q){clearInterval(t);to(q);t=setInterval(next,2600)}};new IntersectionObserver(E=>{clearInterval(t);if(calm)return me||next();if(E[0].isIntersecting){if(!me)setTimeout(next,350);t=setInterval(next,1800)}},{threshold:.3}).observe(p)}

/* ---- things that open, roll or play when they come into view ---- */
const see=new IntersectionObserver(E=>E.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');see.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px'});
const vids=new IntersectionObserver(E=>E.forEach(e=>e.isIntersecting&&!calm?e.target.play().catch(()=>{}):e.target.pause()),{threshold:.2});
function watch(el){el.querySelectorAll('[data-see]').forEach(e=>see.observe(e));el.querySelectorAll('video').forEach(v=>vids.observe(v))}for(const id in GAL)gal(id);
$$('[data-roll]').forEach(f=>{let mine=0,run=0,y=0;const stop=()=>mine=1;['pointerdown','wheel','touchstart','keydown'].forEach(n=>f.addEventListener(n,stop,{passive:true}));
  new IntersectionObserver(E=>{run=E[0].isIntersecting;if(run&&!calm)roll()},{threshold:.5}).observe(f);let t0=0;const roll=()=>{if(!run||mine)return;const post=f.clientWidth*(f.closest('.ph').style.getPropertyValue('--g')==='#000'?469/390:654.3/390);y=(y+post>f.scrollHeight-f.clientHeight-4)?0:y+post;f.scrollTo({top:y,behavior:'smooth'});clearTimeout(t0);t0=setTimeout(roll,1700)}});

/* ---- build: from the drawing to the page ---- */
{const c=$('.cmp'),r=c.querySelector('input');let mine=0;const set=v=>c.style.setProperty('--x',v+'%');r.oninput=()=>{mine=1;set(r.value)};r.style.pointerEvents='none';c.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')c.setPointerCapture(e.pointerId)});c.addEventListener('pointermove',e=>{{mine=1;const b=c.getBoundingClientRect(),v=cl((e.clientX-b.left)/b.width)*100;r.value=v;set(v)}});
 new IntersectionObserver((E,o)=>{if(!E[0].isIntersecting||calm)return;o.disconnect();const t0=performance.now();(function f(n){if(mine)return;const q=(n-t0)/1800,v=100-expo(q)*62;r.value=v;set(v);if(q<1)requestAnimationFrame(f)})(t0)},{threshold:.18}).observe(c);if(!calm)set(100)}

/* ---- shoot: a real shutter, and the next picture. a picture can hold a model, placed by the owner in shares of the picture itself ---- */
const stand=(box,md,sh,g,m)=>{const z=Math.max(g.w/g.nw,g.h/g.nh),pw=g.nw*z,ph=g.nh*z,x=(g.w-pw)*g.px/100+pw*m.x/100,y=(g.h-ph)*g.py/100+ph*m.y/100,H=ph*m.s/100,w=H*(md.naturalWidth||1)/(md.naturalHeight||1);
  Object.assign(md.style,{left:x-w/2+'px',top:y-H+'px',width:w+'px',height:H+'px',transform:m.f?'scaleX(-1)':'',filter:m.l&&m.l!==1?`brightness(${m.l})`:''});Object.assign(sh.style,{display:m.sh===false?'none':'',left:x-w*.55+'px',top:y-H*.03+'px',width:w*1.1+'px',height:H*.06+'px'})};
{const P=['wide','crew','night','cam','face','riyadh','man','plane'],st=$('.st'),fg=st.querySelector('.fg'),bg=st.querySelector('.bg'),a=new Audio('a/shutter.mp3');let i=0;const S=window.SHOTS=P.map(n=>({src:`a/${n}.webp`})),pre=n=>{const q=new Image;if(S[n].src)q.src=S[n].src;if(S[n].m)new Image().src=S[n].m.src};
 const mw=document.createElement('div'),sh=document.createElement('i'),md=document.createElement('img');mw.className='mw';md.alt='';mw.append(sh,md);fg.after(mw);
 const seat=()=>{const m=S[i].m;mw.hidden=!m||!fg.naturalWidth||!md.naturalWidth;if(mw.hidden)return;Object.assign(mw.style,{left:fg.offsetLeft+'px',top:fg.offsetTop+'px',width:fg.offsetWidth+'px',height:fg.offsetHeight+'px'});const p=(S[i].pos||'50% 50%').split(' ').map(parseFloat);stand(mw,md,sh,{w:fg.offsetWidth,h:fg.offsetHeight,nw:fg.naturalWidth,nh:fg.naturalHeight,px:p[0],py:p[1]},m)};fg.onload=md.onload=seat;new ResizeObserver(seat).observe(st);
 const put=()=>{if(S[i].off){const n=S.findIndex(q=>!q.off);if(n>=0)i=n}fg.src=bg.src=S[i].src;fg.style.objectPosition=S[i].pos||'';if(S[i].m){if(md.getAttribute('src')!==S[i].m.src)md.src=S[i].m.src}else md.removeAttribute('src');seat()};window.shotsNow=n=>{if(n>=0)i=n;put()};shotsNow.at=()=>i;
 $('#snap').onclick=()=>{for(let q=0;q<S.length;q++){i=(i+1)%S.length;if(!S[i].off)break}a.currentTime=0;a.play().catch(()=>{});st.classList.remove('c');void st.offsetWidth;st.classList.add('c');setTimeout(()=>{put();fg.alt='';for(let q=1;q<S.length;q++){const n=(i+q)%S.length;if(!S[n].off){pre(n);break}}},60)};pre(1)}

/* ---- sound: press the mark, its halves step apart and ring ---- */
const m1=new Path2D(MARK[0]),m2=new Path2D(MARK[1]);
const half=(c,p,x,y,s,col)=>{c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=col;c.fill(p);c.restore()};
{const cv=$('#rings'),c=cv.getContext('2d'),a=new Audio('a/logo.mp3'),H=[.12,.72,.92,1.12,1.42];let t0=-1e9,w,h,ink_=K;const fit=()=>{ink_=getComputedStyle(cv).color;const q=Math.min(2,devicePixelRatio);w=cv.clientWidth;h=cv.clientHeight;cv.width=w*q;cv.height=h*q;c.setTransform(q,0,0,q,0,0);draw(9)};
 const draw=u=>{c.clearRect(0,0,w,h);const s=Math.min(w,h)*.5/340,k=u>4.3?1:back(io(seg(u,.62,.22)),1.1),cy=h/2,cx=w/2-42.5*s*k,dx=85*s*k,x0=w/2-170*s;c.strokeStyle=ink_;for(const e of H){const q=u-e;if(q<0||q>3)continue;const r=127.5*s+12+q*Math.max(w,h)*.5;c.lineWidth=Math.max(0,s*15*Math.exp(-q*1.5));c.beginPath();c.arc(cx,cy,r,Math.PI,0);c.stroke();c.beginPath();c.arc(cx+dx,cy,r,0,Math.PI);c.stroke()}
  const pu=1+H.reduce((q,e)=>q+(u>e?.055*Math.exp(-(u-e)*14):0),0);c.save();c.translate(w/2,cy);c.scale(pu,pu);c.translate(-w/2,-cy);const ex=mix(42.5*s,0,k);half(c,m1,x0+ex,cy-170*s,s,ink_);half(c,m2,x0+ex-85*s*(1-k),cy-170*s,s,ink_);if(k<.02){c.fillStyle=ink_;c.fillRect(x0+ex,cy-1.5,85*s,3);c.fillRect(x0+ex+170*s,cy-1.5,85*s,3)}c.restore()};
 const loop=()=>{const u=(performance.now()-t0)/1000;draw(u);if(u<4.4)requestAnimationFrame(loop)};$('#play').onclick=()=>{a.currentTime=0;a.play().catch(()=>{});const idle=performance.now()-t0>4400;t0=performance.now()+40;if(idle)loop()};new ResizeObserver(fit).observe(cv);cv.fit=fit}

/* ---- write: the old line goes, ours is pulled into its place ---- */
let W_=says.find(s=>s.el.parentElement.id==='write');let wt=-1;
let oldLine;{const o=$('#old');oldLine=()=>{const k=KW.old;if(!k.t){W_.sel=()=>{};return o.replaceChildren()}const p=d(k,0),b=ink(p),w=b[2]-b[0],h=b[3]-b[1];o.replaceChildren(svg(`${b[0]-60} ${b[1]-60} ${w+120} ${h+120}`,`<defs><clipPath id="cp"><rect id="cr" x="${b[2]+60}" y="${b[1]-60}" width="0" height="${h+120}"/></clipPath></defs><rect id="sr" x="${b[2]+60}" y="${b[1]-60}" width="0" height="${h+120}"/><path class="t" d="${p}"/><path class="s" d="${p}" clip-path="url(#cp)"/>`));o.firstChild.style.cssText='width:min(100%,900px);height:auto;margin:auto';
 W_.sel=q=>{const f=(w+120)*q;for(const e of[$('#cr'),$('#sr')])if(e){e.setAttribute('x',b[2]+60-f);e.setAttribute('width',f)}}};oldLine();
 if(calm){o.remove();wt=1e9}else{W_.s.style.opacity=0;new IntersectionObserver((E,ob)=>{if(E[0].isIntersecting){ob.disconnect();wt=performance.now()}},{threshold:.55}).observe(W_.el)}}

/* ---- contact ---- */
const lines=()=>$$('[data-line]').forEach(e=>{const has=KW[e.dataset.line].t;e.classList.toggle('gone',!has);if(!has)return e.replaceChildren();e.replaceChildren(line(KW[e.dataset.line]));e.setAttribute('aria-label',KW[e.dataset.line].t)});lines();

/* ---- the opening: the film's own grammar, live. a word is pulled, its stroke opens, the work is inside ---- */
const hero=$('#hero'),hc=hero.getContext('2d'),SEQ=[['nbt',K,W,'wide','night',.5,.62],['nsmm',VI,W,'s-man','bus',.5,.52],['nbny',LI,K,'nightm','bill',.55,.1],['nswr',W,K,'crew','crew',.42,.55],['nrs',VI,W,'s-hand','wall',.5,.5],['nktb',W,K,'riyadh','ivy',.45,.45]],LEN=4.2,HI=window.HERO=[],smooth=x=>{x=cl(x);return x*x*x*(x*(6*x-15)+10)};SEQ.forEach((s,i)=>{KW['h'+i]=KW[s[0]];s[0]='h'+i;HI[i]={m:{src:`a/${s[3]}.webp`},d:{src:`a/${s[4]}.webp`}}});let hw,hh,hq,him=[],hT=0,hL=0,hInk=W;
const hfit=()=>{hq=Math.min(2,devicePixelRatio);hw=hero.clientWidth;hh=hero.clientHeight;hero.width=hw*hq;hero.height=hh*hq;const tall=hh>hw;him=SEQ.map((s,i)=>{const n=HI[i][tall?'m':'d'].src,q=him[i]&&him[i].n===n?him[i]:Object.assign(new Image,{n});if(!q.src)q.src=n;return q});
  SEQ.forEach(s=>{const k=KW[s[0]],m=Math.max(20,Math.min(72,hw*.06)),M=hw-2*m;let z=Math.min(hw*.3,hh*.42,M/((k.b-k.a<1?k.a:wMin(k))/1000*1.12))/1000,W0=M,x=hw-m;for(let r=0;r<3;r++){const b=ink(d(k,Math.max(0,wU2(k,W0/z)),x,0,z));if(k.b-k.a<1){x-=(b[0]+b[2])/2-hw/2}else{x-=b[2]-(hw-m);W0-=(b[2]-b[0])-M}}const b=ink(d(k,Math.max(0,wU2(k,W0/z)),x,0,z)),full=new Path2D(d(k,Math.max(0,wU2(k,W0/z)),x,0,z));s.g={k,z,W0,x,m,y:hh/2-(b[1]+b[3])/2,sh:x-W0/2-hw/2,full};
    /* where the pulled stroke runs */const q=document.createElement('canvas');q.width=hw;q.height=Math.ceil(z*1400);const c=q.getContext('2d',{willReadFrequently:true}),Y0=Math.round(z*1000);c.translate(0,Y0);c.fill(full);const px=c.getImageData(0,0,q.width,q.height).data,C=[];for(let X=0;X<q.width;X++){let n=0,a=-1,e=0;for(let y=Math.round(Y0-z*550);y<Y0+z*120;y++)if(px[(y*q.width+X)*4+3]>128){n++;if(a<0)a=y;e=y}C.push([n&&e-a+1===n?n:0,a,e])}
    const v=C.map(q=>q[0]).filter(q=>q>4).sort((a,b)=>a-b),md=v[Math.floor(v.length*.12)]||9;let st=0,l=0,S=0,G=0;for(let X=0;X<=q.width;X++){if(X<q.width&&C[X][0]>md*.7&&C[X][0]<md*1.35){if(!l)st=X;l++}else{if(l>G){G=l;S=st}l=0}}const e=C[S+(G>>1)]||[0,Y0-20,Y0];s.g.b=[S+3,e[1]-Y0,S+G-3,e[2]-Y0+1]})};
const pic=(i,q)=>{const m=him[i],s=SEQ[i];hc.fillStyle=K;hc.fillRect(0,0,hw,hh);if(!m.complete||!m.naturalWidth)return;const z=Math.max(hw/m.width,hh/m.height)*(1.08-.05*(1-Math.pow(1-cl(q/2.2),3))),w=m.width*z,h=m.height*z,tall=hh>hw;hc.drawImage(m,(hw-w)*(tall?s[5]:.5),(hh-h)*s[6],w,h);const g=hc.createLinearGradient(0,0,0,hh*.2);g.addColorStop(0,'rgba(11,11,12,.42)');g.addColorStop(1,'rgba(11,11,12,0)');hc.fillStyle=g;hc.fillRect(0,0,hw,hh*.2)};
const wordAt=(i,p,a=1)=>{const s=SEQ[i],g=s.g,w=mix(wMin(g.k)*g.z,g.W0,p);hc.fillStyle=s[2];hc.save();hc.translate(0,g.y);const q=.94+.06*a;hc.translate(hw/2,0);hc.scale(q,q);hc.translate(-hw/2,0);hc.globalAlpha=a;hc.fill(p===1?g.full:new Path2D(d(g.k,Math.max(0,wU2(g.k,w/g.z)),hw/2+w/2+g.sh,0,g.z)));hc.restore()};
const clip=(x,y,w,h,f)=>{hc.save();hc.beginPath();hc.rect(x,y,w,h);hc.clip();f();hc.restore()};
const hdraw=t=>{hc.setTransform(hq,0,0,hq,0,0);let ids=SEQ.map((_,i)=>i).filter(i=>!HI[i].off);if(!ids.length)ids=[0];const n=ids.length,at=Math.floor(t/LEN)%n,i=ids[at],u=t%LEN,s=SEQ[i],g=s.g,b=g.b,page=()=>{hc.fillStyle=s[1];hc.fillRect(0,0,hw,hh)};
  /* every change is one page pushing the other up: nothing is cut, the word always leaves whole */
  const up=.72,o1=1.75,OD=.72,pv=ids[(at+n-1)%n],first=t<LEN,word=p=>{page();wordAt(i,p)},push=(k,A,B)=>{const y=Math.round(hh*(1-smooth(k)));clip(0,0,hw,y,()=>{hc.translate(0,y-hh);A()});clip(0,y,hw,hh-y,()=>{hc.translate(0,y);B()});return y};
  if(u<up&&!first){const y=push(seg(u,0,up),()=>pic(pv,LEN-o1+u),()=>word(0));hInk=y<38?s[2]:W;return}
  const k=seg(u,o1,OD),P=back(smooth(seg(u,first?.25:up-.12,.6)),.45);
  if(k>=1){hInk=W;pic(i,u-o1)}else if(k<=0){hInk=s[2];word(P)}else hInk=push(k,()=>word(1),()=>pic(i,u-o1))<38?W:s[2]};
$('#skip').onclick=()=>{hT=Math.ceil((hT+.01)/LEN)*LEN};

/* ---- one clock for the page ---- */
const bar=$('#bar'),root=document.documentElement;let inks=$$('[data-ink]'),last=0,hv=1,fr=0;const barH=bar.offsetHeight;new IntersectionObserver(E=>hv=E[0].isIntersecting).observe(hero);
const fitAll=()=>{hfit();says.forEach(s=>s.fit())};let ww=0;addEventListener('resize',()=>{if(innerWidth!==ww){ww=innerWidth;fitAll()}else hfit()});ww=innerWidth;fitAll();
window.go=t=>{hT=t;hdraw(t)};
/* what the editor may change */
window.SITE={KW,stand,GAL,SEQ,gal,watch,refit(){navs();lines();oldLine();fitAll()},hero(){hfit()},inks(){inks=$$('[data-ink]');$('#rings').fit()},
  /* a heading gets new words, or a new section gets its heading */
  say(el,words){const i=says.findIndex(s=>s.el===el),o=says[i];el.replaceChildren();el.dataset.say=words;const n=new Say(el);n.t=o?o.t:calm?1:0;if(i<0)says.push(n);else says[i]=n;if(o&&o===W_){n.sel=o.sel;n.s.style.opacity=o.s.style.opacity;W_=n}n.fit()},
  drop(el){const i=says.findIndex(s=>s.el===el);if(i>=0)says.splice(i,1)}};
(function tick(n){const dt=cl((n-last)/1000||0,0,.05);last=n;if(hv){if(!calm)hT+=dt;hdraw(calm?1.2:hT)}
  const vh=innerHeight,end=innerHeight+scrollY>document.documentElement.scrollHeight-60;for(const s of says){const r=s.el.getBoundingClientRect();if(r.bottom<-80||r.top>vh+80)continue;if(calm){s.draw(1);continue}if(s===W_){if(wt<0)continue;const u=(n-wt)/1000+(KW.old.t?0:1.3);s.sel(expo(seg(u,.55,.4)));if(u>1.15){$('#old').style.opacity=0;s.s.style.opacity=1}s.draw(back(io(seg(u,1.45,.6))));continue}
    const g=end?1:smooth(cl((vh*.86-r.top-r.height*.3)/(vh*.44)));s.t+=(g-s.t)*(1-Math.exp(-dt*9));if(Math.abs(g-s.t)<.001)s.t=g;s.draw(s.t)}
  if(++fr%3===0){let c=W,g='transparent';const cr=$('#contact').getBoundingClientRect();bar.classList.toggle('there',cr.top<innerHeight*.7);for(const e of inks){const r=e.getBoundingClientRect();if(r.top<=barH&&r.bottom>barH/2){c=e.dataset.ink;g=e.dataset.over!==undefined?'transparent':getComputedStyle(e).backgroundColor}}bar.style.color=c==='hero'?hInk:c;bar.style.background=g}
  requestAnimationFrame(tick)})(performance.now());
}
