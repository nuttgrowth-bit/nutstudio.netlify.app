/* nutstudio.co: shows what was saved, and opens the edit tools at /?edit for whoever signed in at /admin */
{
const {E,apply,ui}=EDIT;
const send=async(q,body,type)=>{const r=await fetch('/api/edits'+q,{method:'POST',headers:{'Content-Type':type},body});if(r.status===401)throw new Error('انتهى دخولك، ادخل من جديد');if(!r.ok)throw new Error(r.status===413?'الملف كبير':'خطأ '+r.status);return r.json()};
const json=o=>send('',JSON.stringify(o),'application/json');
/* the letters are kept here locked; only the signed-in owner is given the key */
EDIT.limit=4.4e6;
EDIT.type=async()=>{const{key}=await json({type:true});if(!key)return null;const raw=Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),box=new Uint8Array(await(await fetch('f/type.bin')).arrayBuffer()),k=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']),d=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:box.subarray(0,12)},k,box.subarray(12))),n=new DataView(d.buffer).getUint32(0);return{black:d.slice(4,4+n),bold:d.slice(4+n)}};
/* a picture from words: signed here, made on Cloudflare */
const WHY={refused:'ما نقدر نولّد هذا الوصف، جرّب غيره',daily:'خلص رصيد اليوم المجاني، يتجدد ٣ الفجر',busy:'الخدمة مزدحمة، جرّب بعد شوي',long:'الوصف طويل، اختصره',off:'التوليد مو مربوط'};
EDIT.make=async q=>{const body=JSON.stringify(q),sum=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(body)))].map(x=>x.toString(16).padStart(2,'0')).join(''),{ticket}=await json({ticket:sum});let r;try{r=await fetch('https://nutstudio.pages.dev/api/image',{method:'POST',headers:{'Content-Type':'application/json','x-ticket':ticket},body})}catch{throw new Error('ما فيه اتصال')}if(!r.ok){const e=await r.json().catch(()=>({}));throw new Error(WHY[e.error]||'ما ضبطت، جرّب مرة ثانية')}return r.blob()};
const saved=fetch('/api/edits').then(r=>r.ok?r.json():{}).then(all=>{for(const id in all)E[id]={v:all[id],j:JSON.stringify(all[id])};apply(Object.keys(all))}).catch(()=>{});
if(new URLSearchParams(location.search).has('edit')){const k=(/^#type=([\w-]{43})$/.exec(location.hash)||[])[1];if(k)history.replaceState(null,'','/?edit');
  saved.then(()=>json({check:true})).then(()=>k?json({type:k}).catch(()=>{}):0).then(()=>true,()=>{location.replace('/admin'+(k?'#type='+k:''))}).then(ok=>{if(!ok)return;ui({doc:id=>({set:v=>json({id,v}),delete:()=>json({id,v:null})})},{upload:async b=>{if(b.size>EDIT.limit)throw new Error('الملف أكبر من 4 ميجا');return send('?file',b,b.type)}});document.querySelector('#ed').append(Object.assign(document.createElement('button'),{textContent:'اللوحة',onclick:()=>location.href='/admin'}))})}
}
