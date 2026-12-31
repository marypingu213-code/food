/* 共用學習單：可換題、可改標題、A4 列印。
   用法：DMWorksheet({mount, key, title, intro, accent, memo（字串，或依模式回傳字串的函式）, types:{k:{label, gen:()=>({html, wide, lines})}}, slots})
   gen() 回傳一題：html（題目，可含 SVG），wide（佔整列），lines（題目下方的作答線，預設 ['算式','答']）。 */
(function(){
const CSS=`
.dws{--dws-a:#1f6b87}
.dws h2{margin:0 0 4px}
.dws .dws-sub{margin:0 0 12px;opacity:.8}
.dws .dws-bar{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}
.dws .dws-bar button{font:inherit;font-weight:700;font-size:16px;padding:8px 14px;min-height:44px;border-radius:12px;border:2px solid #cfd8dc;background:#fff;color:#1b2830;cursor:pointer}
.dws .dws-bar button[aria-pressed=true]{background:#1b2830;border-color:#1b2830;color:#fff}
.dws .dws-bar button.dws-pri{background:var(--dws-a);border-color:var(--dws-a);color:#fff}
.dws-paper{color-scheme:light;background:#fff;color:#1b1b1b;border-radius:14px;padding:18px 20px;box-shadow:0 2px 10px rgba(0,0,0,.08);font-family:"Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif}
.dws-title{font-size:22px;font-weight:800;padding:6px 10px;border:2px dashed #cfd8dc;border-radius:10px;outline:none}
.dws-title:focus{border-color:var(--dws-a)}
.dws-hint{margin:4px 0 0;font-size:13px;color:#667}
.dws-z{text-decoration:underline;text-decoration-color:#e0303a;text-decoration-thickness:2.5px;text-underline-offset:4px}
.dws-name{text-align:right;font-weight:700;font-size:17px;margin:8px 0 6px}
.dws-name span{display:inline-block;width:190px;border-bottom:1.5px solid #333;margin-left:4px}
.dws-memo[hidden]{display:none!important}
.dws-memo{overflow-x:auto;border:2px solid var(--dws-a);border-radius:10px;padding:6px 12px;margin:0 0 8px;font-weight:700;font-size:16px;line-height:1.7}
.dws-sheet{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border-top:1px dotted #999}
.dws-cell{position:relative;border-bottom:1px dotted #999;border-right:1px dotted #999;padding:10px 12px 12px 46px;min-height:230px;display:flex;flex-direction:column;gap:6px;break-inside:avoid}
.dws-cell:nth-child(2n){border-right:0}
.dws-cell.wide{grid-column:1/-1;border-right:0}
.dws-cell.wide+.dws-cell:not(.wide){border-right:1px dotted #999}
.dws-no{position:absolute;left:10px;top:10px;width:28px;height:28px;border-radius:50%;border:2px solid var(--dws-a);color:var(--dws-a);display:grid;place-items:center;font-weight:800;font-size:15px}
.dws-q{font-size:18px;font-weight:700;line-height:1.65}
.dws-q svg{display:block;max-width:100%;height:auto}
.dws-fig{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.dws-lines{margin-top:auto;display:grid;gap:14px;padding-top:8px}
.dws-ln{display:flex;gap:6px;font-weight:700;font-size:17px;align-items:flex-end}
.dws-ln i{flex:1;border-bottom:1.5px solid #444;height:1.4em;font-style:normal}
.dws-bl{display:inline-block;min-width:3.2em;border-bottom:1.5px solid #333;margin:0 3px;text-align:center}
@media(max-width:640px){.dws-sheet{grid-template-columns:minmax(0,1fr)}.dws-cell{border-right:0!important}}
@page{size:A4 portrait;margin:12mm}
@media print{
 html.dws-printing body>*:not(#dws-print){display:none!important}
 html.dws-printing body>#dws-print{display:block!important}
 html.dws-printing,html.dws-printing body{background:#fff!important;zoom:1!important;margin:0!important;padding:0!important;display:block!important;min-height:0!important;height:auto!important}
 #dws-print .dws-paper{box-shadow:none;padding:0;border-radius:0}
 #dws-print .dws-title{border:0;padding:0;font-size:17pt}
 #dws-print .dws-name{font-size:13pt}
 #dws-print .dws-memo{font-size:11.5pt;padding:2mm 3mm;margin-bottom:2mm}
 #dws-print .dws-sheet{height:var(--dws-h,232mm);grid-auto-rows:minmax(0,1fr);grid-template-columns:repeat(2,minmax(0,1fr))!important}
 #dws-print .dws-cell{min-height:0;padding:3mm 3mm 3mm 11mm;overflow:hidden}
 #dws-print .dws-q{font-size:12pt;line-height:1.5}
 #dws-print .dws-fig{flex-wrap:nowrap;gap:3mm}#dws-print .dws-fig>svg:not(.wfig){width:24mm!important;max-height:30mm}#dws-print svg.wfig{max-width:100%}#dws-print .dws-lines{gap:4mm;padding-top:2mm}
 #dws-print .dws-ln{font-size:12pt}
 #dws-print *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
}`;
if(!document.getElementById('dws-css')){const st=document.createElement('style');st.id='dws-css';st.textContent=CSS;document.head.appendChild(st)}

window.DMWorksheet=function(o){
 const slots=o.slots||6,keys=Object.keys(o.types);let mode='mix';
 const host=o.mount;host.classList.add('dws');if(o.accent)host.style.setProperty('--dws-a',o.accent);
 host.innerHTML=`<div class="dws-noprint"><h2>學習單</h2><p class="dws-sub">${o.intro||'按「換一張」換新題目，按「列印」用 A4 紙印出來。'}</p>
  <div class="dws-bar dws-modes">${keys.map(k=>`<button type="button" data-m="${k}" aria-pressed="false">${o.types[k].label}</button>`).join('')}<button type="button" data-m="mix" aria-pressed="true">混合</button></div>
  <div class="dws-bar"><button type="button" class="dws-pri dws-new">換一張</button><button type="button" class="dws-print">列印</button></div></div>
  <div class="dws-paper"><div class="dws-title" contenteditable="true" spellcheck="false" aria-label="學習單標題（可修改）"></div>
  <p class="dws-hint">點上面的標題，可以直接輸入學校和班級。列印時會印在 A4 紙的最上方。</p>
  <div class="dws-name">姓名：<span></span></div><div class="dws-memo"></div><div class="dws-sheet"></div></div>`;
 const q=s=>host.querySelector(s),sheet=q('.dws-sheet'),tt=q('.dws-title'),LS='dws-title-'+o.key;
 tt.textContent=(()=>{try{return localStorage.getItem(LS)}catch{return null}})()||o.title;
 tt.addEventListener('input',()=>{try{localStorage.setItem(LS,tt.textContent)}catch{}});
 tt.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();tt.blur()}});
 const memoFor=()=>typeof o.memo==='function'?o.memo(mode):o.memo;
 function build(){const mm=q('.dws-memo'),mv=memoFor();mm.innerHTML=mv||'';mm.hidden=!mv;const list=[];let used=0,guard=0,last=null;
  while(used<slots&&guard++<200){let k=mode;if(mode==='mix'){const c=keys.filter(x=>x!==last||keys.length===1);k=c[Math.floor(Math.random()*c.length)]}
   const it=o.types[k].gen();if(guard<150&&list.some(x=>x.html===it.html))continue;const w=it.wide?2:1;if(used%2===1&&w===2)continue;
   if(used+w>slots)continue;list.push(it);used+=w;last=k}
  sheet.innerHTML=list.map((it,i)=>`<div class="dws-cell${it.wide?' wide':''}"><span class="dws-no">${i+1}</span><div class="dws-q">${it.html}</div>${(it.lines??['算式','答']).length?`<div class="dws-lines">${(it.lines??['算式','答']).map(l=>`<div class="dws-ln">${l}：<i></i></div>`).join('')}</div>`:''}</div>`).join('')}
 q('.dws-modes').onclick=e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.m;q('.dws-modes').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));build()};
 q('.dws-new').onclick=build;
 const prep=()=>{done();const p=document.createElement('div');p.id='dws-print';p.className='dws';p.style.display='none';if(o.accent)p.style.setProperty('--dws-a',o.accent);const c=q('.dws-paper').cloneNode(true);c.querySelector('.dws-hint')?.remove();c.querySelector('.dws-title').removeAttribute('contenteditable');p.appendChild(c);document.body.appendChild(p);
  const memo=!!memoFor();p.style.setProperty('--dws-h',memo?'222mm':'236mm');document.documentElement.classList.add('dws-printing')};
 const done=()=>{document.getElementById('dws-print')?.remove();document.documentElement.classList.remove('dws-printing')};
 q('.dws-print').onclick=()=>{prep();try{window.print()}catch{}};
 addEventListener('beforeprint',()=>{if(host.offsetParent&&!document.getElementById('dws-print'))prep()});
 addEventListener('afterprint',done);
 build();
 return{build}};
})();
