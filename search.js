// Site search: a magnifier button in the header opens a search box over the page content.
// Reads the lists already defined in tnh2.js (clubs, mentors, programs, events, stories, get-involved).
(function(){
const $=s=>document.querySelector(s);
const E=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const css=document.createElement('style');
css.textContent=`
.srchbtn{flex:none;display:grid;place-items:center;width:34px;height:34px;margin-right:6px;border-radius:8px;border:1px solid #555;background:transparent;color:var(--ink);cursor:pointer;padding:0;transition:background .2s,color .2s,border-color .2s}
.srchbtn svg{width:18px;height:18px}
.srchbtn:hover,.srchbtn[aria-expanded=true]{background:var(--gold);border-color:var(--gold);color:#111}
.srch-panel{position:fixed;z-index:10;background:var(--card);border:1px solid var(--line);border-top:3px solid var(--gold);border-radius:12px;box-shadow:0 12px 30px rgba(0,0,0,.5);padding:12px}
.srch-panel[hidden]{display:none}
.srch-panel input{width:100%}
.srch-res{max-height:min(60vh,420px);overflow-y:auto;margin-top:10px}
.srch-g{font-size:13px;font-weight:700;color:var(--gold);margin:12px 4px 4px}
.srch-r{display:block;text-decoration:none;padding:9px 10px;border-radius:8px;line-height:1.3}
.srch-r:hover,.srch-r:focus-visible{background:var(--lil)}
.srch-r b{display:block;font-weight:600}
.srch-r span{display:block;font-size:14px;color:var(--mut)}
.srch-hint{font-size:14px;color:var(--mut);margin:12px 4px 4px}
.srch-chips{display:flex;gap:8px;flex-wrap:wrap;margin:8px 4px 2px}
.srch-chips button{font:600 14px Figtree,sans-serif;background:var(--lil);color:var(--ink);border:1px solid var(--line);border-radius:99px;padding:5px 12px;cursor:pointer}
.srch-chips button:hover{border-color:var(--gold)}
.srch-hit{outline:3px solid var(--gold);outline-offset:4px;border-radius:14px}
`;
document.head.appendChild(css);

const nav=$('nav');if(!nav)return;
const btn=document.createElement('button');
btn.type='button';btn.className='srchbtn';btn.id='srchBtn';btn.setAttribute('aria-label','Search the site');btn.setAttribute('aria-expanded','false');
btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
const brand=nav.querySelector('b');nav.insertBefore(btn,brand||nav.querySelector('#authArea'));

const panel=document.createElement('div');
panel.className='srch-panel';panel.id='srchPanel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Search');panel.hidden=true;
panel.innerHTML='<input type="search" id="srchQ" placeholder="Search clubs, mentors, programs, events…" aria-label="Search the site" autocomplete="off"><div class="srch-res" id="srchRes" aria-live="polite"></div>';
document.body.appendChild(panel);
const input=panel.querySelector('#srchQ'),res=panel.querySelector('#srchRes');

const ORDER=['Organizations','Mentors','Programs','Events','Stories','Get involved'];
const hit=(sel,text,up)=>{try{[...document.querySelectorAll(sel)].forEach(el=>{
const t=(el.firstChild&&el.firstChild.nodeType===3?el.firstChild.textContent:el.textContent).trim();
if(t===text){const box=up?el.closest(up):el;box.classList.add('srch-hit');setTimeout(()=>box.classList.remove('srch-hit'),2600)}})}catch(e){}};
function build(){
const items=[];
const add=(group,title,sub,href,extra,act)=>items.push({group,title,sub,href,act,hay:(title+' '+sub+' '+extra).toLowerCase()});
try{if(typeof clubs!=='undefined')clubs.forEach(c=>add('Organizations',c[0],c[1],'#clubs',c.slice(4).join(' '),()=>{try{if(typeof cur!=='undefined'&&cur!=='All'){cur='All';drawClubs()}}catch(e){}hit('#cg .card h3',c[0],'.card')}))}catch(e){}
try{if(typeof mentors!=='undefined')mentors.forEach(m=>add('Mentors',m[1],m[2],'#catalog',m[3],()=>hit('#mc .mrow b',m[1],'.mrow')))}catch(e){}
try{if(typeof progs!=='undefined')progs.forEach(p=>add('Programs',p[0],p[1],'#programs',p[2],()=>hit('#pg .card h3',p[0],'.card')))}catch(e){}
try{if(typeof ev!=='undefined')ev.forEach((x,i)=>add('Events',x[2],x[0]+' '+(+x[1])+' · '+x[3],'#events','',()=>{try{cm=mIdx(ev[i]);sel=+x[1];drawCal()}catch(e){}}))}catch(e){}
try{if(typeof stories!=='undefined')stories.forEach(s=>add('Stories',s[0],s[1],'#stories',s[2],()=>{document.querySelectorAll('#sg details').forEach(d=>{const sm=d.querySelector('summary');if(sm&&sm.firstChild&&sm.firstChild.textContent.trim()===s[0]){d.open=true;d.classList.add('srch-hit');setTimeout(()=>d.classList.remove('srch-hit'),2600)}})}))}catch(e){}
try{if(typeof ways!=='undefined')ways.forEach(w=>add('Get involved',w[0],w[1],'#involved','',null))}catch(e){}
try{if(typeof rem!=='undefined')rem.forEach(r=>add('Get involved',r[0],r[1],'#involved','',null))}catch(e){}
return items}
let items=[];
const short=t=>t.length>90?t.slice(0,87).trimEnd()+'…':t;
function render(){
const raw=input.value.trim();
if(!raw){res.innerHTML='<p class="srch-hint">Try one of these, or type your own.</p><div class="srch-chips">'+['hackathon','cybersecurity','mentor','scholarship','workshop'].map(w=>`<button type="button" data-w="${w}">${w}</button>`).join('')+'</div>';return}
const terms=raw.toLowerCase().split(/\s+/);
const found=items.filter(it=>terms.every(t=>it.hay.includes(t)));
if(!found.length){res.innerHTML=`<p class="srch-hint">No matches for “${E(raw)}”. Try a club name, an interest like “data”, or an event.</p>`;return}
let h='',n=0;
ORDER.forEach(g=>{const list=found.filter(x=>x.group===g).sort((a,b)=>(b.title.toLowerCase().includes(terms[0])?1:0)-(a.title.toLowerCase().includes(terms[0])?1:0)).slice(0,5);
if(!list.length)return;h+=`<div class="srch-g">${g}</div>`;
list.forEach(it=>{n++;h+=`<a class="srch-r" href="${it.href}" data-i="${items.indexOf(it)}"><b>${E(it.title)}</b><span>${E(short(it.sub))}</span></a>`})});
res.innerHTML=h}
function open(){items=build();const r=btn.getBoundingClientRect(),w=Math.min(440,innerWidth-24);
panel.style.width=w+'px';panel.style.top=(r.bottom+8)+'px';panel.style.left=Math.max(12,Math.min(r.left,innerWidth-w-12))+'px';
panel.hidden=false;btn.setAttribute('aria-expanded','true');render();input.focus();input.select()}
function close(refocus){panel.hidden=true;btn.setAttribute('aria-expanded','false');if(refocus)btn.focus()}
btn.addEventListener('click',()=>panel.hidden?open():close());
input.addEventListener('input',render);
res.addEventListener('click',e=>{
const w=e.target.closest('[data-w]');if(w){input.value=w.dataset.w;render();input.focus();return}
const a=e.target.closest('.srch-r');if(!a)return;
const it=items[+a.dataset.i];close();try{it&&it.act&&it.act()}catch(x){}});
panel.addEventListener('keydown',e=>{
if(e.key==='Escape'){e.preventDefault();close(true);return}
const links=[...res.querySelectorAll('.srch-r')];
if(e.key==='Enter'&&e.target===input&&links[0]){e.preventDefault();links[0].click();return}
if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();
const i=links.indexOf(document.activeElement),next=e.key==='ArrowDown'?i+1:i-1;
if(next<0){input.focus()}else if(links[next]){links[next].focus()}}});
document.addEventListener('click',e=>{if(!panel.hidden&&!e.target.closest('#srchPanel,#srchBtn'))close()});
document.addEventListener('keydown',e=>{if(e.key==='/'&&panel.hidden&&!e.target.closest('input,textarea,select,dialog')){e.preventDefault();open()}});
addEventListener('resize',()=>{if(!panel.hidden)close()});
})();