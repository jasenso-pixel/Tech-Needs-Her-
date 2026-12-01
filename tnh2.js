const $=s=>document.querySelector(s);
const esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// Decorative QR-style pattern
(()=>{let s=7,r=()=>(s=s*16807%2147483647)/2147483647,h='';
const fin=(x,y)=>{const a=x<7&&y<7,b=x>13&&y<7,c=x<7&&y>13;if(!(a||b||c))return null;const lx=a||c?x:x-14,ly=a||b?y:y-14;return(lx==0||lx==6||ly==0||ly==6||(lx>1&&lx<5&&ly>1&&ly<5))?1:0};
for(let y=0;y<21;y++)for(let x=0;x<21;x++){const f=fin(x,y);if(f===1||(f===null&&r()>.52))h+=`<rect x="${x}" y="${y}" width="1" height="1" fill="#111"/>`}
$('#qr').innerHTML=h})();

// Supabase (public URL + public key only; never put a service_role key here)
const SB_URL='https://pxqitlsbeaimejkvghpd.supabase.co';
const SB_KEY='sb_publishable_P9KX3heg0RvUDAEON2hj5g_dA51yupF';
let session=null;
try{session=JSON.parse(localStorage.getItem('tnhSession'))}catch(e){}
async function sb(path,o={}){
if(SB_KEY.startsWith('PASTE'))throw new Error('key missing');
const {asUser,...opts}=o;
const h={apikey:SB_KEY,'Content-Type':'application/json'};
if(asUser){const t=await freshToken();if(!t)throw new Error('login required');h.Authorization='Bearer '+t}
else if(SB_KEY.startsWith('eyJ'))h.Authorization='Bearer '+SB_KEY;
const r=await fetch(SB_URL+'/rest/v1/'+path,{...opts,headers:{...h,...(opts.headers||{})}});
if(!r.ok)throw new Error('HTTP '+r.status);
return r.json().catch(()=>null)}

// Belonging wall (new names appear after approval)
const names=[['Juanita','Current student'],['Idil','Current student'],['Noga','Current student']];
let wallDb=[];
function drawWall(){$('#wallChips').innerHTML=wallDb.map(p=>[p.name,p.status]).concat(names).map(n=>`<span class="chip">${esc(n[0])} · ${esc(n[1])}</span>`).join('')}
async function loadWall(){try{wallDb=await sb('wall_posts?select=name,status&approved=eq.true&order=created_at.desc&limit=40')||[]}catch(e){}drawWall()}
$('#wallForm').addEventListener('submit',async e=>{e.preventDefault();
if(!session){needLogin('Log in to add your name to the wall.');return}
const btn=e.submitter||$('#wallForm button'),msg=$('#wallMsg');msg.dataset.used=1;btn.disabled=true;msg.textContent='Sending...';
try{await sb('wall_posts',{asUser:true,method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({name:$('#wallName').value.trim(),status:$('#wallRole').value})});
$('#wallName').value='';msg.textContent='Thanks! Your name will appear on the wall once it is approved.'}
catch(x){msg.textContent='Sorry, that did not go through. Please try again later.'}
btn.disabled=false});
loadWall();

// Mentor form
$('#mTopic').addEventListener('change',()=>{const o=$('#mTopic').value==='Other';$('#otherRow').hidden=!o;$('#mOther').required=o;if(o)$('#mOther').focus()});
$('#mForm').addEventListener('submit',async e=>{e.preventDefault();
const topic=$('#mTopic').value==='Other'?$('#mOther').value.trim():$('#mTopic').value;
const btn=e.submitter||$('#mForm button'),out=$('#mOut');btn.disabled=true;out.textContent='Sending...';
try{await sb('mentor_requests',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({role:$('#mRole').value,year:$('#mYear').value,topic,email:$('#mMail').value.trim()})});
out.innerHTML=`<b>Request received.</b> You signed up as a ${esc($('#mRole').value.toLowerCase())} (${esc($('#mYear').value.toLowerCase())}) interested in ${esc(topic.toLowerCase())}. We’ll email ${esc($('#mMail').value)} when we find your match.`}
catch(x){out.textContent='Sorry, your request did not go through. Please try again later.'}
btn.disabled=false});

// Mentor catalog
const mentors=[['A','Mentor A','Computer science · Senior','Software engineering. Happy to talk internships, interviews, and surviving data structures.'],
['B','Mentor B','Information science · Alumna','Product and design. Two years into a first job and glad to share what she wishes she had known.'],
['C','Mentor C','Electrical engineering · Graduate','Hardware and robotics. Research lab experience and grad school advice.']];
$('#mc').innerHTML=mentors.map((m,i)=>`<div class="mrow"><div class="av" aria-hidden="true">${m[0]}</div><div><b>${m[1]}</b><small>${m[2]}</small></div><button class="btn ghost sm" data-m="${i}" aria-expanded="false">View profile</button></div><div class="more" id="m${i}">${m[3]}</div>`).join('');
$('#mc').addEventListener('click',e=>{const i=e.target.dataset.m;if(i===undefined)return;const o=$('#m'+i).classList.toggle('on');e.target.setAttribute('aria-expanded',o);e.target.textContent=o?'Hide profile':'View profile'});

// Clubs: [name, description, website, instagram, ...tags]
const clubs=[
['Technica','The largest all-women and nonbinary hackathon, run by UMD students.','https://gotechnica.org/','https://www.instagram.com/gotechnica/','Hackathons','Software'],
['Association for Women in Computing','Peer community, study groups, and industry connections for women in CS.','https://awc-umd.github.io/index.html','https://www.instagram.com/umdawc/','Community','Software'],
['Girls Who Code UMD','Building community in computer science, with workshops and outreach.','https://terplink.umd.edu/organization/gwc_umd','https://www.instagram.com/gwcumd/','Community','Software'],
['Society of Women Engineers','Professional development, outreach, and a national network.','https://terplink.umd.edu/organization/society-of-women-engineers','https://www.instagram.com/swe.umd/','Community','Hardware'],
['Women in Engineering','Support, scholarships, and programs across the engineering college.','https://eng.umd.edu/wie','https://www.instagram.com/umdwie/','Community','Hardware'],
['Cybersecurity Club','Capture-the-flag practice and workshops open to all levels.','https://csec.umd.edu/#about','https://www.instagram.com/umdcsec/','Cybersecurity','Hackathons'],
['Data Science Club','Projects, speakers, and study sessions on data and machine learning.','https://terplink.umd.edu/organization/data-collective','https://www.instagram.com/umddatascience/','Data and AI','Software'],
['Computing Catalyst at UMD','A welcoming, inclusive network supporting students, K-12 learners, educators, and researchers in computing.','https://catalyst.umd.edu/','https://www.instagram.com/umdcatalyst/','Community']];
const IG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>';
const cats=['All','Community','Hackathons','Software','Cybersecurity','Data and AI','Hardware'];
let cur='All';
function drawClubs(){
$('#cf').innerHTML=cats.map(c=>`<button aria-pressed="${c===cur}" data-c="${c}">${c}</button>`).join('');
$('#cg').innerHTML=clubs.filter(c=>cur==='All'||c.slice(4).includes(cur)).map((c,i)=>`<div class="card"><h3>${c[0]}</h3><p>${c[1]}</p>${c.slice(4).map(t=>`<span class="tag">${t}</span>`).join('')}<div class="cardacts">${c[2]?`<a class="btn ghost sm" href="${c[2]}" target="_blank" rel="noopener noreferrer">Learn more<span class="sr"> about ${esc(c[0])} (opens in a new tab)</span></a>`:`<button class="btn ghost sm" data-l="${i}">Learn more</button>`}${c[3]?`<a class="igbtn" href="${c[3]}" target="_blank" rel="noopener noreferrer" aria-label="${esc(c[0])} on Instagram (opens in a new tab)">${IG}</a>`:''}</div>${c[2]?'':`<div class="more" id="l${i}">Sample listing. Add this club’s website, meeting time, and contact here.</div>`}</div>`).join('')}
$('#cf').addEventListener('click',e=>{if(e.target.dataset.c){cur=e.target.dataset.c;drawClubs()}});
$('#cg').addEventListener('click',e=>{const i=e.target.dataset.l;if(i!==undefined)$('#l'+i).classList.toggle('on')});
drawClubs();

// Programs
const progs=[['Technica workshops','Hands-on sessions that prepare you for the hackathon, no experience needed.','Workshop'],
['Girls Who Code info sessions','Learn how to join, volunteer, or start a chapter.','Outreach'],
['Scholarships and funding','A running list of awards for women in computing and engineering.','Funding']];
$('#pg').innerHTML=progs.map(p=>`<div class="card"><h3>${p[0]}</h3><p>${p[1]}</p><span class="tag">${p[2]}</span></div>`).join('');

// Reminders and ways
const rem=[['Technica applications open','Due Dec 1'],['Girls Who Code info session','Dec 4'],['Scholarship deadline','Dec 15']];
$('#rem').innerHTML=rem.map(r=>`<div class="item"><span>${r[0]}</span><small>${r[1]}</small></div>`).join('');
const ways=[['Volunteer','Help run events, workshops, and outreach days.'],['Speak or join a panel','Share your path with students who are a few steps behind you.'],['Mentor or be mentored','Use the matching form above to sign up for this semester.']];
$('#ways').innerHTML=ways.map((w,i)=>`<a class="item" href="#" data-w="${i}"><span>${w[0]}</span><small>›</small></a>`).join('');
$('#ways').addEventListener('click',e=>{const a=e.target.closest('[data-w]');if(!a)return;e.preventDefault();const o=$('#wayOut');o.hidden=false;o.textContent=ways[a.dataset.w][1]});

// Stories
const stories=[
['Maya, junior in computer science','Switched majors after her first coding class','I started in biology and took one intro programming course to fill a requirement. I was the only woman in my row and almost didn’t come back. A teaching assistant told me my question was a good one, and that was enough to keep going. Two years later I’m building apps for a campus research lab.'],
['Priya, senior in information science','From imposter syndrome to a first internship','I applied to 40 internships and got one interview. What changed was practicing with other women in a club, out loud, until the nerves wore off. My advice: find your people before you need them.'],
['Aisha, alumna and software engineer','Building a career after graduation','Nobody on my first team looked like me, so I joined a women-in-tech group outside work. It gave me mentors, a salary conversation I needed, and a reminder that I’m not the exception.']];
$('#sg').innerHTML=stories.map(s=>`<details><summary>${s[0]}<small>${s[1]}</small></summary><p style="margin:14px 0 0;max-width:42rem">${s[2]}</p></details>`).join('');

// Events
const MI={JAN:0,FEB:1,MAR:2,APR:3,MAY:4,JUN:5,JUL:6,AUG:7,SEP:8,OCT:9,NOV:10,DEC:11};
const FULL=['January','February','March','April','May','June','July','August','September','October','November','December'];
const SHORT=FULL.map(m=>m.slice(0,3));
const ev=[['DEC','02','Study night and snacks','Finals prep with upperclass mentors. Bring your own problem set.',2026],
['JAN','24','Resume and portfolio workshop','Get feedback from industry recruiters in small groups.',2027],
['FEB','14','Technica hackathon','A weekend of building, workshops, and meeting new teammates.',2027],
['MAR','05','Women in tech panel','Alumnae answer your questions about internships and first jobs.',2027],
['MAR','12','Networking night','Meet students, alumnae, and recruiters over snacks.',2027],
['MAR','20','Technica workshop','Build your first project with a team before the next hackathon.',2027]];
const going=new Set();
const rsvp=i=>`<button class="btn ${going.has(i)?'pink':'ghost'}" data-i="${i}" aria-pressed="${going.has(i)}">${going.has(i)?'You’re going':'RSVP'}</button>`;
const evRow=i=>{const x=ev[i];return `<div class="ev"><div class="date"><small>${x[0]}</small>${x[1]}</div><div><h3>${x[2]}</h3><p>${x[3]}</p></div>${rsvp(i)}</div>`};
const mIdx=x=>x[4]*12+MI[x[0]];
const minM=mIdx(ev[0]),maxM=mIdx(ev[ev.length-1]);
let cm=minM,sel=null;
function drawEv(){$('#eg').innerHTML=ev.map((_,i)=>evRow(i)).join('');drawCal()}
function drawCal(){
const vy=Math.floor(cm/12),vm=cm%12,dow=new Date(vy,vm,1).getDay(),n=new Date(vy,vm+1,0).getDate(),by={};
ev.forEach((x,i)=>{if(mIdx(x)===cm)(by[+x[1]]=by[+x[1]]||[]).push(i)});
$('#calTitle').textContent=FULL[vm]+' '+vy;
$('#prev').disabled=cm<=minM;$('#next').disabled=cm>=maxM;
let h=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>`<b>${d}</b>`).join('')+'<span class="pad"></span>'.repeat(dow);
for(let d=1;d<=n;d++){const k=by[d];h+=`<button type="button" class="day${k?' has':''}${sel===d?' sel':''}" data-d="${d}" aria-pressed="${sel===d}" aria-label="${FULL[vm]} ${d}${k?', '+k.length+(k.length>1?' events':' event'):''}">${d}</button>`}
$('#cal').innerHTML=h;
const all=Object.keys(by).map(Number).sort((a,b)=>a-b).flatMap(d=>by[d]);
if(sel===null){$('#panelHead').textContent='Events in '+FULL[vm];
$('#panel').innerHTML=all.length?all.map(i=>`<button type="button" class="item" data-pick="${+ev[i][1]}"><span>${ev[i][2]}</span><small>${SHORT[vm]} ${+ev[i][1]}</small></button>`).join(''):'<div class="ok">No events this month.</div>'}
else{$('#panelHead').textContent=FULL[vm]+' '+sel;
$('#panel').innerHTML=by[sel]?by[sel].map(evRow).join(''):'<div class="ok">No events on this date.</div>'}}
$('#cal').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b)return;const d=+b.dataset.d;sel=sel===d?null:d;drawCal();const f=$('#cal [data-d="'+d+'"]');if(f)f.focus()});
$('#prev').addEventListener('click',()=>{if(cm>minM){cm--;sel=null;drawCal()}});
$('#next').addEventListener('click',()=>{if(cm<maxM){cm++;sel=null;drawCal()}});
$('#panel').addEventListener('click',e=>{const p=e.target.closest('[data-pick]');if(p){sel=+p.dataset.pick;drawCal()}});
const evKey=i=>{const x=ev[i];return x[4]+'-'+String(MI[x[0]]+1).padStart(2,'0')+'-'+x[1]};
// Small see-through pop-up message (used after RSVPing)
(function(){const s=document.createElement('style');s.textContent=`
.toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translate(-50%,12px);z-index:20;width:min(460px,calc(100vw - 24px));background:rgba(24,24,27,.88);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:var(--ink);border:1px solid rgba(255,255,255,.14);border-left:4px solid var(--gold);border-radius:12px;padding:14px 18px;box-shadow:0 12px 30px rgba(0,0,0,.45);opacity:0;transition:opacity .3s,transform .3s;cursor:pointer;font-size:15px;line-height:1.45}
.toast.on{opacity:1;transform:translate(-50%,0)}
.toast b{display:block;font-size:16px;margin-bottom:2px}
.toast.bad{border-left-color:var(--red)}
@media(prefers-reduced-motion:reduce){.toast{transition:none}}`;document.head.appendChild(s)})();
let toastT;
function toast(title,msg,bad){let t=$('#toast');
if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status');t.setAttribute('aria-live','polite');t.addEventListener('click',()=>t.classList.remove('on'));document.body.appendChild(t)}
t.className='toast'+(bad?' bad':'');t.innerHTML='<b>'+esc(title)+'</b>'+esc(msg);
void t.offsetWidth;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),7000)}
const onRsvp=async e=>{const b=e.target.closest('[data-i]');if(!b)return;
if(!session){needLogin('Log in to RSVP for events.');return}
const i=+b.dataset.i,c=b.closest('#eg')?'#eg':'#panel',was=going.has(i);
was?going.delete(i):going.add(i);drawEv();const f=$(c+' [data-i="'+i+'"]');if(f)f.focus();
try{if(was)await sb('rsvps?event_id=eq.'+encodeURIComponent(evKey(i)),{asUser:true,method:'DELETE'});
else{await sb('rsvps',{asUser:true,method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({event_id:evKey(i)})});toast('You’re on the list!','You’ll get an email soon with event details. It may take up to 1 business day.')}}
catch(x){was?going.add(i):going.delete(i);drawEv();toast('That didn’t go through','Please try your RSVP again in a moment.',true)}};
async function loadRsvps(){going.clear();if(session){try{const r=await sb('rsvps?select=event_id',{asUser:true})||[];const k=new Set(r.map(x=>x.event_id));ev.forEach((_,i)=>{if(k.has(evKey(i)))going.add(i)})}catch(e){}}drawEv()}
$('#eg').addEventListener('click',onRsvp);$('#panel').addEventListener('click',onRsvp);
drawEv();

// Facts
const facts=['Ada Lovelace wrote what many consider the first computer program, in the 1840s.',
'The first programmers of the ENIAC computer in the 1940s were six women.',
'Grace Hopper helped create COBOL and popularized the idea of programming in English-like words.',
'Katherine Johnson’s orbital calculations helped send American astronauts into space.',
'Hedy Lamarr co-invented frequency hopping, an idea behind modern Wi-Fi and Bluetooth.'];
let fi=0;$('#fact').textContent=facts[0];
$('#factBox').addEventListener('click',()=>{fi=(fi+1)%facts.length;const f=$('#fact');f.textContent=facts[fi];f.classList.remove('pop');void f.offsetWidth;f.classList.add('pop')});

// Background video
const VIDEO_SRC='umd-women-in-tech.mp4'; // put your video file next to tnh2.html
const vid=$('#bgv');
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
  vid.muted=true;
  const go=()=>vid.play().then(()=>vid.classList.add('on')).catch(()=>{});
  vid.addEventListener('canplay',go);
  vid.addEventListener('pause',()=>{if(!document.hidden&&!vid.ended)go()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)go()});
  ['pointerdown','keydown','touchstart'].forEach(t=>addEventListener(t,()=>{if(vid.paused)go()},{passive:true}));
  vid.addEventListener('error',()=>{console.warn('Background video failed to load:',VIDEO_SRC);vid.remove()});
  vid.src=VIDEO_SRC;
}

// Fade the background as people scroll, down to a minimum (never fully gone)
const MIN_FADE=0.15; // 0.25 = video still shows at 25% of its strength at the bottom of the page
let tick=false;
function fade(){tick=false;const max=document.documentElement.scrollHeight-innerHeight,p=max>0?Math.min(scrollY/max,1):0;document.documentElement.style.setProperty('--vo',(1-(1-MIN_FADE)*p).toFixed(3))}
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(fade)}},{passive:true});
fade();

// Login: real accounts through Supabase Auth (passwords never touch this site)
const dlg=$('#loginDlg'),lf=$('#loginForm');let mode='in';
const save=s=>{session=s;try{s?localStorage.setItem('tnhSession',JSON.stringify(s)):localStorage.removeItem('tnhSession')}catch(e){}};
const SITE=location.protocol.startsWith('http')?location.origin+location.pathname:'';
const RT=SITE?'redirect_to='+encodeURIComponent(SITE):'';
async function auth(path,body){
const r=await fetch(SB_URL+'/auth/v1/'+path,{method:'POST',headers:{apikey:SB_KEY,'Content-Type':'application/json'},body:JSON.stringify(body)});
const d=await r.json().catch(()=>({}));
if(!r.ok)throw new Error(d.msg||d.error_description||d.message||'Something went wrong');
return d}
const toSession=d=>d.access_token?{token:d.access_token,refresh:d.refresh_token,exp:Date.now()+(d.expires_in||3600)*1000,email:d.user.email,name:(d.user.user_metadata&&d.user.user_metadata.name)||d.user.email.split('@')[0]}:null;
async function freshToken(){
if(session&&session.exp<Date.now()){try{save(toSession(await auth('token?grant_type=refresh_token',{refresh_token:session.refresh})))}catch(e){save(null);drawAuth();loadRsvps()}}
return session&&session.token}
function needLogin(msg){setMode('in');$('#lErr').textContent=msg;dlg.showModal();
['#rsvpNote','#wallNote'].forEach(s=>{const n=$(s);n.classList.remove('flash');void n.offsetWidth;n.classList.add('flash')})}
document.addEventListener('click',e=>{if(e.target.closest('[data-login]')){setMode('in');dlg.showModal()}});
async function restore(){
if(session&&session.exp<Date.now()){try{save(toSession(await auth('token?grant_type=refresh_token',{refresh_token:session.refresh})))}catch(e){save(null)}}
drawAuth();loadRsvps()}
function drawAuth(){
if(typeof lo!=='undefined')lo.hidden=true;
$('#authArea').innerHTML=session?`<span class="who">${esc(session.name)}</span><button class="btn ghost sm" id="logoutBtn" type="button">Log out</button>`:`<button class="btn sm" id="loginBtn" type="button">Log in</button>`;
if(session&&!$('#mMail').value)$('#mMail').value=session.email;
$('#rsvpNote').hidden=!!session;$('#wallNote').hidden=!!session;
const m=$('#wallMsg');if(!m.dataset.used)m.textContent='Names are shown after a coordinator approves them.'}
function setMode(m){mode=m;const c=m==='up',f=m==='forgot';
$('#lErr').textContent='';$('#lOk').hidden=true;resetEyes();
$('#pw2Row').hidden=!c;$('#lPass2').required=c;$('#pwRow').hidden=f;$('#lPass').required=!f;
$('#nameRow').hidden=!c;$('#lName').required=c;$('#forgotRow').hidden=m!=='in';
$('#dlgTitle').textContent=c?'Create account':f?'Reset password':'Log in';
$('#lSubmit').textContent=c?'Create account':f?'Send reset link':'Log in';
$('#switchTxt').textContent=c?'Already have an account?':f?'Remembered it?':'New here?';
$('#switchBtn').textContent=m==='in'?'Create an account':'Log in';
$('#lPass').autocomplete=c?'new-password':'current-password'}
$('#authArea').addEventListener('click',async e=>{
if(e.target.id==='loginBtn'){setMode('in');dlg.showModal()}
if(e.target.id==='logoutBtn')toggleLoConfirm()});
const lo=$('#loConfirm');
function toggleLoConfirm(force){const b=$('#logoutBtn');if(!b)return;const open=force===undefined?lo.hidden:force;
if(open){const r=b.getBoundingClientRect();lo.style.top=(r.bottom+8)+'px';lo.style.right=Math.max(12,innerWidth-r.right)+'px';lo.hidden=false;$('#loNo').focus()}
else{lo.hidden=true;b.focus()}}
$('#loNo').addEventListener('click',()=>toggleLoConfirm(false));
$('#loYes').addEventListener('click',async()=>{const t=session&&session.token;lo.hidden=true;save(null);drawAuth();loadRsvps();
try{await fetch(SB_URL+'/auth/v1/logout',{method:'POST',headers:{apikey:SB_KEY,Authorization:'Bearer '+t}})}catch(x){}});
document.addEventListener('click',e=>{if(!lo.hidden&&!e.target.closest('#loConfirm,#logoutBtn'))lo.hidden=true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!lo.hidden)toggleLoConfirm(false)});
addEventListener('scroll',()=>{lo.hidden=true},{passive:true});
$('#forgotBtn').addEventListener('click',()=>setMode('forgot'));
$('#switchBtn').addEventListener('click',()=>setMode(mode==='in'?'up':'in'));
$('#lCancel').addEventListener('click',()=>dlg.close());
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
dlg.addEventListener('close',()=>{resetEyes();$('#lPass2').value=''});
lf.addEventListener('submit',async e=>{e.preventDefault();
const btn=$('#lSubmit'),err=$('#lErr'),ok=$('#lOk'),email=$('#lEmail').value.trim(),pw=$('#lPass').value;
btn.disabled=true;err.textContent='';ok.hidden=true;
if(mode==='up'&&pw!==$('#lPass2').value){err.textContent='Passwords do not match.';btn.disabled=false;return}
try{
if(mode==='forgot'){await auth('recover'+(RT?'?'+RT:''),{email});ok.textContent='If an account exists for that email, we’ve sent a reset link. Check your inbox and spam folder.';ok.hidden=false;btn.disabled=false;return}
let d;
if(mode==='up'){d=await auth('signup'+(RT?'?'+RT:''),{email,password:pw,data:{name:$('#lName').value.trim()}});
if(!d.access_token){lf.reset();ok.textContent='Almost done! We sent a confirmation link to '+email+'. Your account won’t work until you click it. Check your spam folder too.';ok.hidden=false;btn.disabled=false;return}}
else d=await auth('token?grant_type=password',{email,password:pw});
save(toSession(d));lf.reset();dlg.close();drawAuth();loadRsvps()}
catch(x){const m=x.message;err.textContent=/invalid login/i.test(m)?'Email or password is incorrect.':/not confirmed/i.test(m)?'Please confirm your email first. Check your inbox for the link we sent.':/already registered/i.test(m)?'That email already has an account. Try logging in.':/sending|rate limit|too many|seconds/i.test(m)?'We could not send the email right now. Please try again in a few minutes.':m}
btn.disabled=false});
restore();

// Show/hide password (eye buttons)
const EYE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYEOFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/></svg>';
function setEye(b,show){const i=b.previousElementSibling;i.type=show?'text':'password';b.setAttribute('aria-pressed',show);b.setAttribute('aria-label',show?'Hide password':'Show password');b.innerHTML=show?EYEOFF:EYE}
function resetEyes(){document.querySelectorAll('.eye').forEach(b=>setEye(b,false))}
document.addEventListener('click',e=>{const b=e.target.closest('.eye');if(b)setEye(b,b.getAttribute('aria-pressed')!=='true')});
resetEyes();

// Contact form: saved to the database (no login needed), coordinators reply from the dashboard
const cdlg=$('#contactDlg'),cf2=$('#contactForm');
function resetContact(){const b=$('#cSubmit');b.disabled=false;b.textContent='Send message';b.classList.remove('sent');$('#cStatus').hidden=true}
document.addEventListener('click',e=>{if(e.target.closest('[data-contact]')){e.preventDefault();resetContact();cdlg.showModal()}});
$('#cCancel').addEventListener('click',()=>cdlg.close());
cdlg.addEventListener('click',e=>{if(e.target===cdlg)cdlg.close()});
cf2.addEventListener('submit',async e=>{e.preventDefault();
const btn=$('#cSubmit'),s=$('#cStatus');btn.disabled=true;btn.textContent='Sending...';s.hidden=true;
try{await sb('contact_messages',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({first_name:$('#cFirst').value.trim(),last_name:$('#cLast').value.trim(),email:$('#cEmail').value.trim(),message:$('#cMsg').value.trim()})});
btn.textContent='Sent!';btn.classList.add('sent');
s.textContent='Your message has been sent. We’ll get back to you soon.';s.hidden=false;cf2.reset()}
catch(x){btn.disabled=false;btn.textContent='Send message';s.textContent='Sorry, your message did not go through. Please try again.';s.hidden=false}});

// Email links (confirm email, reset password) and the messages they show
const rdlg=$('#resetDlg'),rf=$('#resetForm'),mdlg=$('#msgDlg');let recoveryToken=null;
function showMsg(t,m){$('#mTitle').textContent=t;$('#mText').textContent=m;mdlg.showModal()}
$('#mOk').addEventListener('click',()=>mdlg.close());
mdlg.addEventListener('click',e=>{if(e.target===mdlg)mdlg.close()});
$('#rCancel').addEventListener('click',()=>rdlg.close());
rdlg.addEventListener('click',e=>{if(e.target===rdlg)rdlg.close()});
rdlg.addEventListener('close',()=>{resetEyes();rf.reset()});
rf.addEventListener('submit',async e=>{e.preventDefault();
const p1=$('#rPass').value,err=$('#rErr'),btn=$('#rSubmit');
if(p1!==$('#rPass2').value){err.textContent='Passwords do not match.';return}
btn.disabled=true;err.textContent='';
try{const r=await fetch(SB_URL+'/auth/v1/user',{method:'PUT',headers:{apikey:SB_KEY,Authorization:'Bearer '+recoveryToken,'Content-Type':'application/json'},body:JSON.stringify({password:p1})});
const d=await r.json().catch(()=>({}));
if(!r.ok)throw new Error(d.msg||d.message||d.error_description||'Could not update password');
recoveryToken=null;rdlg.close();showMsg('Password updated','Your password has been changed. You can log in with it now.')}
catch(x){err.textContent=/different/i.test(x.message)?'Please choose a password you have not used before.':x.message}
btn.disabled=false});
(async function handleAuthLink(){
if(!/access_token=|error=/.test(location.hash))return;
const p=new URLSearchParams(location.hash.slice(1));
history.replaceState(null,'',location.pathname+location.search);
if(p.get('error')){showMsg('That link did not work','It may have expired or already been used. Please request a new one and try again.');return}
const tok=p.get('access_token');
if(p.get('type')==='recovery'){recoveryToken=tok;rdlg.showModal();return}
try{const u=await (await fetch(SB_URL+'/auth/v1/user',{headers:{apikey:SB_KEY,Authorization:'Bearer '+tok}})).json();
save(toSession({access_token:tok,refresh_token:p.get('refresh_token'),expires_in:+p.get('expires_in')||3600,user:u}));drawAuth();loadRsvps();
showMsg('Email confirmed','Thanks! Your email is confirmed and you are logged in.')}
catch(x){showMsg('Email confirmed','Your email is confirmed. Please log in.')}})();