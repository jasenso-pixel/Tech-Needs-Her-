const $=s=>document.querySelector(s);
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SB_URL='https://pxqitlsbeaimejkvghpd.supabase.co';
const SB_KEY='sb_publishable_P9KX3heg0RvUDAEON2hj5g_dA51yupF';

// Same login session as the main site (shared in this browser)
let session=null;try{session=JSON.parse(localStorage.getItem('tnhSession'))}catch(e){}
const save=s=>{session=s;try{s?localStorage.setItem('tnhSession',JSON.stringify(s)):localStorage.removeItem('tnhSession')}catch(e){}};
async function auth(path,body){
const r=await fetch(SB_URL+'/auth/v1/'+path,{method:'POST',headers:{apikey:SB_KEY,'Content-Type':'application/json'},body:JSON.stringify(body)});
const d=await r.json().catch(()=>({}));
if(!r.ok)throw new Error(d.msg||d.error_description||d.message||'Something went wrong');
return d}
const toSession=d=>d.access_token?{token:d.access_token,refresh:d.refresh_token,exp:Date.now()+(d.expires_in||3600)*1000,email:d.user.email,name:(d.user.user_metadata&&d.user.user_metadata.name)||d.user.email.split('@')[0]}:null;
async function token(){
if(session&&session.exp<Date.now()){try{save(toSession(await auth('token?grant_type=refresh_token',{refresh_token:session.refresh})))}catch(e){save(null)}}
return session&&session.token}
async function api(path,opts={}){
const t=await token();if(!t)throw new Error('login');
const r=await fetch(SB_URL+'/rest/v1/'+path,{...opts,headers:{apikey:SB_KEY,Authorization:'Bearer '+t,'Content-Type':'application/json',...(opts.headers||{})}});
if(!r.ok)throw new Error('HTTP '+r.status);
return r.json().catch(()=>null)}

function show(v){['gate','denied','dash'].forEach(id=>$('#'+id).hidden=id!==v)}
function drawAuth(){$('#authArea').innerHTML=session?`<span class="who">${esc(session.name)}</span><button class="btn ghost sm" id="logoutBtn" type="button">Log out</button>`:''}
async function start(){
drawAuth();$('#msg').textContent='';
if(!session){show('gate');return}
try{const a=await api('admins?select=user_id');if(a&&a.length){show('dash');loadAll()}else show('denied')}
catch(e){show('gate')}}

$('#loginForm').addEventListener('submit',async e=>{e.preventDefault();
const btn=$('#lSubmit'),err=$('#lErr');btn.disabled=true;err.textContent='';
try{save(toSession(await auth('token?grant_type=password',{email:$('#lEmail').value.trim(),password:$('#lPass').value})));$('#loginForm').reset();await start()}
catch(x){err.textContent=/invalid login/i.test(x.message)?'Email or password is incorrect.':x.message}
btn.disabled=false});
$('#authArea').addEventListener('click',async e=>{if(e.target.id!=='logoutBtn')return;
const t=session&&session.token;save(null);
try{await fetch(SB_URL+'/auth/v1/logout',{method:'POST',headers:{apikey:SB_KEY,Authorization:'Bearer '+t}})}catch(x){}
start()});

// Data
// Optional: event names shown next to each date. Update when your events change.
const EVENT_NAMES={'2026-12-02':'Study night and snacks','2027-01-24':'Resume and portfolio workshop','2027-02-14':'Technica hackathon','2027-03-05':'Women in tech panel','2027-03-12':'Networking night','2027-03-20':'Technica workshop'};
let data={req:[],wall:[],rsvp:[],msg:[],users:[],miss:{}},tab='req';
async function loadAll(){
try{const r=await Promise.all([api('mentor_requests?select=*&order=created_at.desc'),api('wall_posts?select=*&order=created_at.desc'),api('rpc/admin_rsvps',{method:'POST',body:'{}'}).catch(()=>null),api('contact_messages?select=*&order=created_at.desc'),api('rpc/admin_users',{method:'POST',body:'{}'}).catch(()=>null)]);
data={req:r[0]||[],wall:r[1]||[],rsvp:r[2]||[],msg:r[3]||[],users:r[4]||[],miss:{rsvp:r[2]===null,users:r[4]===null}};$('#msg').textContent=''}
catch(e){$('#msg').textContent='Could not load data. Try refreshing the page.'}
draw()}
const fmt=d=>new Date(d).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
function draw(){
const pending=data.wall.filter(w=>!w.approved),done=data.wall.filter(w=>w.approved);
const newMsg=data.msg.filter(m=>!m.handled).length;
$('#tabs').innerHTML=[['req','Mentor requests',data.req.length,0],['msg','Messages',newMsg,newMsg],['wall','Wall posts',pending.length,pending.length],['rsvp','RSVPs',data.rsvp.length,0],['users','Accounts',data.users.length,0]].map(t=>`<button type="button" data-t="${t[0]}" aria-pressed="${tab===t[0]}"><span>${t[1]}</span><span class="n${t[3]?' new':''}">${t[2]}</span></button>`).join('');
let h='';
if(tab==='req'){
h=`<div class="row" style="margin-bottom:14px"><button class="btn alt sm" id="csv" type="button"${data.req.length?'':' disabled'}>Download CSV</button></div>`+
(data.req.length?`<div class="tblwrap"><table class="tbl"><thead><tr><th>Date</th><th>Role</th><th>Year</th><th>Interest</th><th>Email</th></tr></thead><tbody>${data.req.map(r=>`<tr><td>${fmt(r.created_at)}</td><td>${esc(r.role)}</td><td>${esc(r.year)}</td><td>${esc(r.topic)}</td><td>${esc(r.email)}</td></tr>`).join('')}</tbody></table></div>`:'<div class="ok">No mentor requests yet.</div>')}
else if(tab==='msg'){
const card=m=>{const body='Hi '+m.first_name+',\n\nThanks for reaching out to Tech Needs Her.\n\n\n\n---\nYour message:\n'+m.message;
const href='mailto:'+m.email+'?subject='+encodeURIComponent('Re: your message to Tech Needs Her')+'&body='+encodeURIComponent(body);
return `<div class="card" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><b>${esc(m.first_name)} ${esc(m.last_name)} · ${esc(m.email)}</b><small style="color:var(--mut)">${fmt(m.created_at)}</small></div><p style="color:var(--ink);white-space:pre-wrap;margin:10px 0 0">${esc(m.message)}</p><div class="acts" style="margin-top:12px"><a class="btn sm" href="${esc(href)}">Draft reply</a><button class="btn ghost sm" data-mact="${m.handled?'open':'done'}" data-id="${m.id}">${m.handled?'Reopen':'Mark done'}</button></div></div>`};
const nw=data.msg.filter(m=>!m.handled),dn=data.msg.filter(m=>m.handled);
h=`<h3 style="margin-bottom:12px">New</h3>`+(nw.length?nw.map(card).join(''):'<div class="ok">No new messages.</div>')+`<h3 style="margin:28px 0 12px">Done</h3>`+(dn.length?dn.map(card).join(''):'<div class="ok">Nothing marked done yet.</div>')}
else if(tab==='wall'){
const row=(w,btns)=>`<div class="item"><span>${esc(w.name)} · ${esc(w.status)}</span><span class="acts">${btns}</span></div>`;
h=`<h3 style="margin-bottom:12px">Waiting for approval</h3>`+(pending.length?pending.map(w=>row(w,`<button class="btn sm" data-act="ok" data-id="${w.id}">Approve</button><button class="btn ghost sm" data-act="del" data-id="${w.id}">Delete</button>`)).join(''):'<div class="ok">Nothing waiting.</div>')+
`<h3 style="margin:28px 0 12px">Showing on the wall</h3>`+(done.length?done.map(w=>row(w,`<button class="btn ghost sm" data-act="hide" data-id="${w.id}">Hide</button><button class="btn ghost sm" data-act="del" data-id="${w.id}">Delete</button>`)).join(''):'<div class="ok">No approved names yet.</div>')}
else if(tab==='users'){
const u=data.users,conf=u.filter(x=>x.confirmed).length;
h=data.miss.users?'<div class="ok">The accounts list is not set up yet. Run supabase-accounts.sql in the Supabase SQL Editor, then refresh.</div>':
`<div class="stats"><div class="stat"><b>${u.length}</b><span>registered accounts</span></div><div class="stat"><b>${conf}</b><span>email confirmed</span></div><div class="stat"><b>${u.length-conf}</b><span>waiting to confirm</span></div></div>`+
(u.length?`<div class="row" style="margin-bottom:14px"><button class="btn alt sm" id="csvu" type="button">Download CSV</button></div><div class="tblwrap"><table class="tbl"><thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Confirmed</th></tr></thead><tbody>${u.map(x=>`<tr><td>${esc(x.name||'')}</td><td>${esc(x.email)}</td><td>${fmt(x.created_at)}</td><td>${x.confirmed?'Yes':'No'}</td></tr>`).join('')}</tbody></table></div>`:'<div class="ok">No accounts yet.</div>')}
else{
const g={};data.rsvp.forEach(x=>(g[x.event_id]=g[x.event_id]||[]).push(x));
const keys=Object.keys(g).sort();
h=data.miss.rsvp?'<div class="ok">The RSVP list is not set up yet. Run supabase-rsvps.sql in the Supabase SQL Editor, then refresh.</div>':keys.length?`<div class="row" style="margin-bottom:14px"><button class="btn alt sm" id="csvr" type="button">Download CSV</button></div>`+keys.map(k=>`<h3>${fmt(k+'T00:00:00')}${EVENT_NAMES[k]?' · '+esc(EVENT_NAMES[k]):''} <small style="color:var(--mut);font-weight:600">(${g[k].length} going)</small></h3><div class="tblwrap" style="margin:8px 0 22px"><table class="tbl fixed"><thead><tr><th style="width:28%">Name</th><th style="width:44%">Email</th><th style="width:28%">RSVP date</th></tr></thead><tbody>${g[k].map(x=>`<tr><td>${esc(x.name||'')}</td><td>${esc(x.email)}</td><td>${fmt(x.created_at)}</td></tr>`).join('')}</tbody></table></div>`).join(''):'<div class="ok">No RSVPs yet.</div>'}
$('#panel').innerHTML=h}

$('#tabs').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){tab=b.dataset.t;draw()}});
$('#panel').addEventListener('click',async e=>{
if(e.target.id==='csv'){csv();return}
if(e.target.id==='csvr'){csvRsvps();return}
if(e.target.id==='csvu'){csvUsers();return}
const mb=e.target.closest('[data-mact]');
if(mb){mb.disabled=true;try{await api('contact_messages?id=eq.'+encodeURIComponent(mb.dataset.id),{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({handled:mb.dataset.mact==='done'})});await loadAll()}catch(x){$('#msg').textContent='That did not work. Please try again.';mb.disabled=false}return}
const b=e.target.closest('[data-act]');if(!b)return;
const id=b.dataset.id,act=b.dataset.act;b.disabled=true;
try{
if(act==='del'){if(!confirm('Delete this name permanently?')){b.disabled=false;return}await api('wall_posts?id=eq.'+encodeURIComponent(id),{method:'DELETE'})}
else await api('wall_posts?id=eq.'+encodeURIComponent(id),{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({approved:act==='ok'})});
await loadAll()}
catch(x){$('#msg').textContent='That did not work. Please try again.';b.disabled=false}});

function csv(){
const cols=['created_at','role','year','topic','email'];
const q=v=>{v=String(v==null?'':v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
const t=[cols.join(',')].concat(data.req.map(r=>cols.map(c=>q(r[c])).join(','))).join('\n');
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download='mentor-requests.csv';a.click();URL.revokeObjectURL(a.href)}

function csvRsvps(){
const cols=['event_id','name','email','created_at'];
const q=v=>{v=String(v==null?'':v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
const t=[['event_date','name','email','rsvp_time'].join(',')].concat(data.rsvp.map(r=>cols.map(c=>q(r[c])).join(','))).join('\n');
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download='rsvps.csv';a.click();URL.revokeObjectURL(a.href)}

function csvUsers(){
const q=v=>{v=String(v==null?'':v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
const t=[['name','email','joined','confirmed'].join(',')].concat(data.users.map(r=>[r.name,r.email,r.created_at,r.confirmed?'yes':'no'].map(q).join(','))).join('\n');
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download='accounts.csv';a.click();URL.revokeObjectURL(a.href)}

start();