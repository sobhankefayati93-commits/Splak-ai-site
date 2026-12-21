(()=>{
'use strict';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const style=document.createElement('style');
style.textContent=".sv-visual-panel{display:grid;gap:12px;margin-top:12px;min-width:0}.sv-visual-card{background:var(--sf);border:1px solid var(--line);border-radius:16px;padding:14px;min-width:0;overflow:hidden}.sv-visual-title{font-weight:800;font-size:14px;margin-bottom:10px}.sv-chart-svg{display:block;width:100%;height:auto;max-height:360px;overflow:visible}.sv-table-scroll{overflow:auto;max-width:100%}.sv-table{border-collapse:collapse;width:100%;font-size:12px}.sv-table th,.sv-table td{padding:9px 10px;border-bottom:1px solid var(--line);text-align:start}.sv-table th{background:var(--soft)}.sv-table td[contenteditable=true]{min-width:55px;outline-offset:-2px}.sv-progress-list{display:grid;gap:14px}.sv-progress-head{display:flex;justify-content:space-between;gap:8px;font-size:12px}.sv-track{height:11px;background:var(--soft);border-radius:20px;overflow:hidden;margin-top:6px}.sv-track span{display:block;height:100%;background:linear-gradient(90deg,#3978ff,#8b5cf6);border-radius:20px}.sv-meta{display:flex;gap:8px;flex-wrap:wrap;color:var(--mu);font-size:11px;margin-top:10px}.sv-meta span{background:var(--soft);padding:3px 8px;border-radius:8px}.sv-source-list{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.sv-source-list a{font-size:11px}.sv-edit-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-top:12px}.sv-edit-item{display:flex;align-items:center;gap:8px;font-size:11px}.sv-edit-item input{width:78px;min-width:0;border:1px solid var(--line);background:var(--bg);color:var(--tx);border-radius:8px;padding:5px;direction:ltr}.sv-note{font-size:11px;color:var(--mu);margin-top:8px}.sv-range{width:100%;accent-color:var(--bl)}@media(max-width:760px){.sv-visual-panel{width:100%}.sv-chart-svg{max-height:280px}}";
document.head.appendChild(style);
function safeUrl(u){try{const x=new URL(u);return x.protocol==='https:'||x.protocol==='http:'?x.href:''}catch{return''}}
function normalSeries(d){
 if(Array.isArray(d.series)&&d.series.length)return d.series.map((s,i)=>({name:String(s.name||s.label||('مجموعه '+(i+1))),points:Array.isArray(s.points)?s.points:Array.isArray(s.data)?s.data:[]}));
 const items=Array.isArray(d.items)?d.items:Array.isArray(d.labels)?d.labels.map((label,i)=>({label,value:d.values?.[i]})):[];
 return [{name:String(d.seriesName||d.title||'مقدار'),points:items.map(x=>({date:x.date||x.label||'',label:x.label||x.date||'',value:Number(x.value)||0}))}];
}
function svgFor(d){
 const rawType=String(d.type||'bar').toLowerCase(),type=rawType==='doughnut'?'donut':rawType==='column'?'bar':rawType,series=normalSeries(d),items=Array.isArray(d.items)?d.items:[];
 if(type==='progress'){
  const rows=items.length?items:series[0]?.points||[];
  return '<div class="sv-progress-list">'+rows.map((p,i)=>{const v=Math.max(0,Math.min(100,Number(p.value)||0));return '<div><div class="sv-progress-head"><b>'+esc(p.label||p.date||('مورد '+(i+1)))+'</b><strong>'+v.toLocaleString('fa-IR')+'٪</strong></div><input class="sv-range" type="range" min="0" max="100" value="'+v+'"><div class="sv-track"><span style="width:'+v+'%"></span></div></div>'}).join('')+'</div>';
 }
 if(type==='pie'||type==='donut'){
  const rows=items.length?items:series[0]?.points||[],total=rows.reduce((a,p)=>a+Math.max(0,Number(p.value)||0),0)||1,colors=['#3978ff','#8b5cf6','#10b981','#f59e0b','#ef5b75','#06b6d4'];let a=-Math.PI/2;
  const paths=rows.map((p,i)=>{const v=Math.max(0,Number(p.value)||0),b=a+v/total*Math.PI*2,x1=150+105*Math.cos(a),y1=135+105*Math.sin(a),x2=150+105*Math.cos(b),y2=135+105*Math.sin(b),large=b-a>Math.PI?1:0,path='M150 135 L'+x1+' '+y1+' A105 105 0 '+large+' 1 '+x2+' '+y2+' Z';a=b;return '<path d="'+path+'" fill="'+colors[i%colors.length]+'"><title>'+esc(p.label||p.date)+': '+v+'</title></path>'}).join('');
  return '<svg class="sv-chart-svg" viewBox="0 0 300 270" role="img" aria-label="'+esc(d.title||'نمودار دایره‌ای')+'">'+paths+(type==='donut'?'<circle cx="150" cy="135" r="58" fill="var(--sf)"/>':'')+'</svg><div class="sv-note">'+rows.map((p,i)=>'<span style="margin-inline-end:12px">● '+esc(p.label||p.date)+' '+Number(p.value||0).toLocaleString('fa-IR')+'</span>').join('')+'</div>';
 }
 const all=series.flatMap(s=>s.points.map(p=>Number(p.value)||0)),max=Math.max(1,...all),W=720,H=330,L=54,R=24,T=22,B=68,iw=W-L-R,ih=H-T-B;
 if(type==='line'){
  const colors=['#3978ff','#8b5cf6','#10b981','#f59e0b','#ef5b75'];const count=Math.max(1,...series.map(s=>s.points.length));
  const x=i=>L+(count===1?iw/2:i*iw/(count-1)),y=v=>T+ih-(Number(v)||0)/max*ih;
  let grid='';for(let j=0;j<=4;j++){const yy=T+j*ih/4;grid+='<path d="M'+L+' '+yy+' H'+(W-R)+'" stroke="var(--line)" stroke-dasharray="4 5"/><text x="'+(L-9)+'" y="'+(yy+4)+'" text-anchor="end" font-size="11" fill="currentColor">'+Math.round(max*(1-j/4)).toLocaleString('fa-IR')+'</text>'}
  const lines=series.map((s,si)=>{const pts=s.points.map((p,i)=>({x:x(i),y:y(p.value),p}));const path=pts.map((q,i)=>(i?'L':'M')+q.x+' '+q.y).join(' ');return '<path d="'+path+'" fill="none" stroke="'+colors[si%colors.length]+'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'+pts.map(q=>'<circle cx="'+q.x+'" cy="'+q.y+'" r="5" fill="'+colors[si%colors.length]+'"><title>'+esc(q.p.date||q.p.label||'')+': '+Number(q.p.value||0)+'</title></circle>').join('')}).join('');
  const labels=(series[0]?.points||[]).map((p,i)=>'<text x="'+x(i)+'" y="'+(H-34)+'" text-anchor="middle" font-size="10" fill="currentColor">'+esc(String(p.date||p.label||'').slice(0,12))+'</text>').join('');
  const legend=series.map((s,i)=>'<span style="font-size:11px;margin-inline-end:12px;color:'+colors[i%colors.length]+'">● '+esc(s.name)+'</span>').join('');
  return '<svg class="sv-chart-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(d.title||'نمودار خطی')+'">'+grid+lines+labels+'</svg><div class="sv-note">'+legend+'</div>';
 }
 const rows=items.length?items:series[0]?.points||[],barMax=Math.max(1,...rows.map(p=>Math.abs(Number(p.value)||0))),bw=Math.min(58,iw/Math.max(1,rows.length)*.58);
 const bars=rows.map((p,i)=>{const v=Number(p.value)||0,h=Math.max(2,Math.abs(v)/barMax*ih),cx=L+(i+.5)*iw/rows.length;return '<rect x="'+(cx-bw/2)+'" y="'+(T+ih-h)+'" width="'+bw+'" height="'+h+'" rx="8" fill="'+(['#3978ff','#8b5cf6','#10b981','#f59e0b','#ef5b75'][i%5])+'"><title>'+esc(p.label||p.date)+': '+v+'</title></rect><text x="'+cx+'" y="'+(T+ih-h-8)+'" text-anchor="middle" font-size="12" fill="currentColor">'+v.toLocaleString('fa-IR')+'</text><text x="'+cx+'" y="'+(H-34)+'" text-anchor="middle" font-size="11" fill="currentColor">'+esc(String(p.label||p.date||'').slice(0,13))+'</text>'}).join('');
 return '<svg class="sv-chart-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(d.title||'نمودار میله‌ای')+'"><path d="M'+L+' '+T+' V'+(T+ih)+' H'+(W-R)+'" fill="none" stroke="var(--line)" stroke-width="2"/>'+bars+'</svg>';
}
function localDay(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function saveDaily(d){
 if(d.trackDaily!==true)return null;
 try{
  const key='splak.visual.daily.v1',db=JSON.parse(localStorage.getItem(key)||'{}'),name=String(d.title||'نمودار').slice(0,100),today=localDay(),rows=Array.isArray(d.items)?d.items:[];
  if(!rows.length)return null;
  db[name]=Array.isArray(db[name])?db[name]:[];
  const snap={date:today,items:rows.map(x=>({label:String(x.label||''),value:Number(x.value)||0})),source:d.source||'',checkedAt:d.checkedAt||''};
  const i=db[name].findIndex(x=>x.date===today);if(i>=0)db[name][i]=snap;else db[name].push(snap);
  db[name]=db[name].sort((a,b)=>a.date.localeCompare(b.date)).slice(-30);localStorage.setItem(key,JSON.stringify(db));return db[name];
 }catch{return null}
}
function addMeta(card,d,history){
 const meta=document.createElement('div');meta.className='sv-meta';
 const checked=d.checkedAt?new Date(d.checkedAt):null;
 meta.innerHTML='<span>زمان بررسی: '+(checked&&!isNaN(checked)?esc(checked.toLocaleString('fa-IR')):'ثبت نشده')+'</span>'+(d.period?'<span>بازه: '+esc(d.period)+'</span>':'')+(d.dataStatus?'<span>'+esc(d.dataStatus)+'</span>':'');
 card.appendChild(meta);
 const sources=Array.isArray(d.sources)?d.sources:(d.source?[{title:'منبع داده',url:d.source}]:[]);
 if(sources.length){const box=document.createElement('div');box.className='sv-source-list';box.innerHTML=sources.map(s=>{const u=safeUrl(s.url);return u?'<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+esc(s.title||'مشاهده منبع')+'</a>':''}).join('');card.appendChild(box)}
 if(d.trackDaily===true){const note=document.createElement('div');note.className='sv-note';note.textContent='ثبت روزانه در همین مرورگر فعال است؛ نمودار با هر بار دریافت دادهٔ تازه به‌روز می‌شود. روزهای قبلی فقط از زمان شروع ثبت در دسترس‌اند.'+(history?' تعداد روزهای ثبت‌شده: '+history.length:'');card.appendChild(note)}
}
function enhanceChat(){
 document.querySelectorAll('#messages .am').forEach(node=>{
  if(node.dataset.visualEnhanced==='1')return;
  const content=node.firstElementChild;if(!content)return;
  const blocks=[...content.querySelectorAll('pre code')].filter(c=>['splak-chart','splak-table'].includes((c.dataset.lang||'').toLowerCase()));
  if(!blocks.length){node.dataset.visualEnhanced='1';return}
  const panel=document.createElement('div');panel.className='sv-visual-panel';
  blocks.forEach(code=>{
   let d;try{d=JSON.parse(code.textContent.trim())}catch{const err=document.createElement('section');err.className='sv-visual-card';err.textContent='ساختار دادهٔ نمودار معتبر نیست؛ کد خام پنهان شد.';panel.appendChild(err);code.closest('pre').remove();return}
   const isChart=(code.dataset.lang||'').toLowerCase()==='splak-chart',card=document.createElement('section');card.className='sv-visual-card';
   const h=document.createElement('div');h.className='sv-visual-title';h.textContent=d.title||(isChart?'نمودار':'جدول');card.appendChild(h);
   if(isChart){
    const history=saveDaily(d);
    if(d.trackDaily===true&&history?.length){const names=[...new Set(history.flatMap(s=>s.items.map(x=>x.label)))];d.type='line';d.series=names.map(name=>({name,points:history.map(s=>({date:s.date,value:s.items.find(x=>x.label===name)?.value??null})).filter(p=>p.value!==null)}))}
    const chart=document.createElement('div');chart.className='sv-chart-host';chart.innerHTML=svgFor(d);card.appendChild(chart);
    const rows=Array.isArray(d.items)?d.items:[];
    if(rows.length){const edit=document.createElement('div');edit.className='sv-edit-grid';edit.innerHTML=rows.map((p,i)=>'<label class="sv-edit-item"><span>'+esc(p.label||('مورد '+(i+1)))+'</span><input type="number" step="any" data-chart-edit="'+i+'" value="'+Number(p.value||0)+'"></label>').join('');card.appendChild(edit);edit.addEventListener('input',e=>{const i=Number(e.target.dataset.chartEdit);if(!Number.isInteger(i)||!d.items[i])return;d.items[i].value=Number(e.target.value)||0;if(d.trackDaily===true&&Array.isArray(d.series)){const s=d.series.find(x=>x.name===String(d.items[i].label||''));const p=s?.points?.find(x=>x.date===localDay());if(p)p.value=d.items[i].value;saveDaily(d)}chart.innerHTML=svgFor(d)})}
    card._chartData=d;addMeta(card,d,history);
   }else{
    const cols=Array.isArray(d.columns)?d.columns:[],rows=Array.isArray(d.rows)?d.rows:[];
    const wrap=document.createElement('div');wrap.className='sv-table-scroll';wrap.innerHTML='<table class="sv-table"><thead><tr>'+cols.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+cols.map((x,i)=>'<td contenteditable="true" spellcheck="false" aria-label="ویرایش '+esc(x)+'">'+esc(Array.isArray(row)?row[i]:'')+'</td>').join('')+'</tr>').join('')+'</tbody></table><div class="sv-note">برای ویرایش، روی هر خانه کلیک کن.</div>';card.appendChild(wrap);addMeta(card,d,null);
   }
   code.closest('pre').remove();panel.appendChild(card);
  });
  if(panel.children.length)content.appendChild(panel);
  node.dataset.visualEnhanced='1';
 });
}
if(typeof renderChat==='function'){const base=renderChat;renderChat=function(){base();enhanceChat()}}
document.addEventListener('input',e=>{
 const r=e.target.closest('.sv-range');if(!r)return;
 const wrap=r.parentElement,head=wrap.querySelector('.sv-progress-head strong'),fill=wrap.querySelector('.sv-track span'),v=Math.max(0,Math.min(100,Number(r.value)||0));
 if(head)head.textContent=v.toLocaleString('fa-IR')+'٪';if(fill)fill.style.width=v+'%';
 const card=r.closest('.sv-visual-card'),data=card?._chartData,rows=Array.isArray(data?.items)?data.items:[];
 const index=[...wrap.parentElement.children].indexOf(wrap);
 if(rows[index]){rows[index].value=v;const editor=card.querySelector('[data-chart-edit="'+index+'"]');if(editor)editor.value=v;if(data.trackDaily===true)saveDaily(data)}
});
if(typeof MutationObserver!=='undefined'){const mo=new MutationObserver(()=>enhanceChat());const start=()=>{const host=$('#messages');if(host)mo.observe(host,{childList:true,subtree:true})};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start()}
function openDB(){return new Promise((ok,no)=>{const q=indexedDB.open('splak-smart-memory',1);q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains('memories'))q.result.createObjectStore('memories',{keyPath:'id',autoIncrement:true})};q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})}
async function addMemory(m){const db=await openDB();return new Promise((ok,no)=>{const q=db.transaction('memories','readwrite').objectStore('memories').add({...m,createdAt:Date.now(),aiSaved:true});q.onsuccess=ok;q.onerror=()=>no(q.error)})}
function consumeMemoryMarkers(){
 const c=typeof active==='function'?active():null,m=c&&c.messages&&c.messages[c.messages.length-1];if(!m||m.role!=='assistant'||!m.text)return Promise.resolve();
 let cursor=0,clean=m.text,changed=false;
 function next(){const p=clean.indexOf('[[SPLAK_MEMORY:',cursor);if(p<0){m.text=clean.trim();if(changed){if(typeof persist==='function')persist();if(typeof smRender==='function')smRender();if(typeof toast==='function')toast('یک خاطره به حافظهٔ Splak اضافه شد.')}return Promise.resolve()}const z=clean.indexOf(']]',p);if(z<0)return Promise.resolve();const marker=clean.slice(p,z+2),raw=clean.slice(p+15,z);clean=clean.replace(marker,'');cursor=p;let d;try{d=JSON.parse(raw)}catch{return next()}if(d.action!=='add'||typeof d.content!=='string'||d.content.trim().length<3)return next();return openDB().then(db=>new Promise(ok=>{const q=db.transaction('memories','readonly').objectStore('memories').getAll();q.onsuccess=()=>ok(q.result||[]);q.onerror=()=>ok([])})).then(all=>{if(all.some(x=>x.text===d.content.trim()))return;return addMemory({text:d.content.trim().slice(0,500),topic:String(d.topic||'یادداشت‌های مهم').slice(0,80),reason:String(d.reason||'اطلاعات مفید برای گفتگوهای آینده').slice(0,180)})}).then(()=>{changed=true;return next()})}
 return next();
}
if(typeof send==='function'){const originalSend=send;send=function(){return originalSend().then(()=>consumeMemoryMarkers()).then(()=>{if(typeof renderChat==='function')renderChat()})}}
if(typeof smContext==='function'){const oldContext=smContext;smContext=async function(){const base=await oldContext(),s=typeof settingState==='function'?settingState():{};if(!s.memory)return base;const db=await openDB(),all=await new Promise(ok=>{const q=db.transaction('memories','readonly').objectStore('memories').getAll();q.onsuccess=()=>ok(q.result||[]);q.onerror=()=>ok([])}),details=all.filter(x=>x.topic||x.reason).slice(-20).map(x=>'- موضوع: '+(x.topic||'عمومی')+' | دلیل: '+(x.reason||'ثبت نشده')+' | '+x.text).join(String.fromCharCode(10));return [base,details?'جزئیات خاطرات:'+String.fromCharCode(10)+details:''].filter(Boolean).join(String.fromCharCode(10)+String.fromCharCode(10))}}
if(typeof smRender==='function'){const oldRender=smRender;smRender=async function(){await oldRender();const host=$('#smItems');if(!host)return;const db=await openDB(),all=await new Promise(ok=>{const q=db.transaction('memories','readonly').objectStore('memories').getAll();q.onsuccess=()=>ok(q.result||[]);q.onerror=()=>ok([])});host.innerHTML=all.slice().reverse().map(x=>'<div class="memory-item"><div class="sv-memory-item"><b>'+esc(x.topic||'حافظهٔ عمومی')+'</b><small>دلیل: '+esc(x.reason||'ثبت نشده')+'</small><span>'+esc(x.text)+'</span></div><div class="fx g8"><button class="btn red" data-sm-del="'+x.id+'">حذف</button></div></div>').join('')||'<p class="mu sm">هنوز خاطره‌ای ذخیره نشده است.</p>'}}
if(typeof renderSettings==='function'){const oldSettings=renderSettings;renderSettings=function(){oldSettings();const box=$('.memory-add');if(box&&!box.querySelector('.sv-memory-fields')){const f=document.createElement('div');f.className='sv-memory-fields';f.innerHTML='<input id="smTopic" maxlength="80" placeholder="موضوع خاطره؛ مثلاً اطلاعات شخصی یا پروژه"><input id="smReason" maxlength="180" placeholder="دلیل ذخیره؛ چرا باید به خاطر سپرده شود؟">';box.insertBefore(f,box.querySelector('#smAddText'))}}}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-sm-add]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();const topic=$('#smTopic')?.value.trim()||'عمومی',reason=$('#smReason')?.value.trim()||'اطلاعات مفید برای گفتگوهای آینده',content=$('#smAddText')?.value.trim()||'';if(content.length<3){if(typeof toast==='function')toast('متن خاطره را بنویس.');return}try{await addMemory({text:content.slice(0,500),topic,reason,manual:true});$('#smTopic').value='';$('#smReason').value='';$('#smAddText').value='';await smRender();if(typeof toast==='function')toast('خاطره با موضوع و دلیل ذخیره شد.')}catch{if(typeof toast==='function')toast('ذخیرهٔ حافظه انجام نشد.')}},true);
if(typeof renderChat==='function')renderChat();
})();