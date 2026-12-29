/* nutstudio.co: shows what was saved, and opens the edit tools at /?edit with the panel's key */
{
const {E,show,ui}=EDIT,KEY='nut.admin.key',redraw=S=>{if(S.has('text'))SITE.refit();else if(S.has('hero'))SITE.hero()};
const get=()=>{try{return localStorage.getItem(KEY)||''}catch{return EDIT.key||''}},set=k=>{EDIT.key=k;try{k?localStorage.setItem(KEY,k):localStorage.removeItem(KEY)}catch{}};
const send=async(q,body,type)=>{let k=get()||prompt('مفتاح لوحة التحكم');if(!k)throw new Error('نحتاج المفتاح');k=k.trim();const r=await fetch('/api/edits'+q,{method:'POST',headers:{'Content-Type':type,'x-admin-key':k},body});if(r.status===401){set('');throw new Error('المفتاح غلط')}if(!r.ok)throw new Error(r.status===413?'الملف كبير':'خطأ '+r.status);set(k);return r.json()};
const json=(id,v)=>send('',JSON.stringify({id,v}),'application/json');
const saved=fetch('/api/edits').then(r=>r.ok?r.json():{}).then(all=>{const S=new Set;for(const id in all){const v=all[id];E[id]={v,j:JSON.stringify(v)};try{S.add(show(id,v))}catch{}}redraw(S)}).catch(()=>{});
if(new URLSearchParams(location.search).has('edit'))saved.then(async()=>{for(;;){try{await send('',JSON.stringify({check:true}),'application/json');return true}catch(e){if(e.message!=='المفتاح غلط')return false}}}).then(ok=>ok&&ui({doc:id=>({set:v=>json(id,v),delete:()=>json(id,null)})},{upload:async b=>{if(b.size>4.4e6)throw new Error('الملف أكبر من 4 ميجا');return send('?file',b,b.type)}})||document.querySelector('#ed').append(Object.assign(document.createElement('button'),{textContent:'اللوحة',style:'margin-inline-start:8px',onclick:()=>location.href='/admin'})));
}
