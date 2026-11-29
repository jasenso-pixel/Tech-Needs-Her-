const $=s=>document.querySelector(s);
const esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// Decorative QR-style pattern
(()=>{let s=7,r=()=>(s=s*16807%2147483647)/2147483647,h='';
const fin=(x,y)=>{const a=x<7&&y<7,b=x>13&&y<7,c=x<7&&y>13;if(!(a||b||c))return null;const lx=a||c?x:x-14,ly=a||b?y:y-14;return(lx==0||lx==6||ly==0||ly==6||(lx>1&&lx<5&&ly>1&&ly<5))?1:0};
for(let y=0;y<21;y++)for(let x=0;x<21;x++){const f=fin(x,y);if(f===1||(f===null&&r()>.52))h+=`<rect x="${x}" y="${y}" width="1" height="1" fill="#111"/>`}
$('#qr').innerHTML=h})();

// Belonging wall
const names=[['Juanita','Current student'],['Idil','Current student'],['Noga','Current student'],];
function drawWall(){$('#wallChips').innerHTML=names.map(n=>`<span class="chip">${esc(n[0])} · ${esc(n[1])}</span>`).join('')}
$('#wallForm').addEventListener('submit',e=>{e.preventDefault();names.unshift([$('#wallName').value.trim(),$('#wallRole').value]);$('#wallName').value='';drawWall()});
drawWall();

// Mentor form
$('#mTopic').addEventListener('change',()=>{const o=$('#mTopic').value==='Other';$('#otherRow').hidden=!o;$('#mOther').required=o;if(o)$('#mOther').focus()});
$('#mForm').addEventListener('submit',e=>{e.preventDefault();
const topic=$('#mTopic').value==='Other'?$('#mOther').value.trim():$('#mTopic').value;
$('#mOut').innerHTML=`<b>Request received.</b> You signed up as a ${esc($('#mRole').value.toLowerCase())} (${esc($('#mYear').value.toLowerCase())}) interested in ${esc(topic.toLowerCase())}. We’ll email ${esc($('#mMail').value)} when we find your match.`});

// Mentor catalog
const mentors=[['A','Mentor A','Computer science · Senior','Software engineering. Happy to talk internships, interviews, and surviving data structures.'],
['B','Mentor B','Information science · Alumna','Product and design. Two years into a first job and glad to share what she wishes she had known.'],
['C','Mentor C','Electrical engineering · Graduate','Hardware and robotics. Research lab experience and grad school advice.']];
$('#mc').innerHTML=mentors.map((m,i)=>`<div class="mrow"><div class="av" aria-hidden="true">${m[0]}</div><div><b>${m[1]}</b><small>${m[2]}</small></div><button class="btn ghost sm" data-m="${i}" aria-expanded="false">View profile</button></div><div class="more" id="m${i}">${m[3]}</div>`).join('');
$('#mc').addEventListener('click',e=>{const i=e.target.dataset.m;if(i===undefined)return;const o=$('#m'+i).classList.toggle('on');e.target.setAttribute('aria-expanded',o);e.target.textContent=o?'Hide profile':'View profile'});

// Clubs
const clubs=[
['Technica','The largest all-women and nonbinary hackathon, run by UMD students.','Hackathons','Software'],
['Women in Computing','Peer community, study groups, and industry connections for women in CS.','Community','Software'],
['Girls Who Code UMD','Building community in computer science, with workshops and outreach.','Community','Software'],
['Society of Women Engineers','Professional development, outreach, and a national network.','Community','Hardware'],
['Women in Engineering','Support, scholarships, and programs across the engineering college.','Community','Hardware'],
['Cybersecurity Club','Capture-the-flag practice and workshops open to all levels.','Cybersecurity','Hackathons'],
['Data Science Club','Projects, speakers, and study sessions on data and machine learning.','Data and AI','Software']];
const cats=['All','Community','Hackathons','Software','Cybersecurity','Data and AI','Hardware'];
let cur='All';
function drawClubs(){
$('#cf').innerHTML=cats.map(c=>`<button aria-pressed="${c===cur}" data-c="${c}">${c}</button>`).join('');
$('#cg').innerHTML=clubs.filter(c=>cur==='All'||c.slice(2).includes(cur)).map((c,i)=>`<div class="card"><h3>${c[0]}</h3><p>${c[1]}</p>${c.slice(2).map(t=>`<span class="tag">${t}</span>`).join('')}<br><button class="btn ghost sm" data-l="${i}">Learn more</button><div class="more" id="l${i}">Sample listing. Add this club’s website, meeting time, and contact here.</div></div>`).join('')}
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
const onRsvp=e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i,c=b.closest('#eg')?'#eg':'#panel';going.has(i)?going.delete(i):going.add(i);drawEv();const f=$(c+' [data-i="'+i+'"]');if(f)f.focus()};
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

// Login (front-end prototype only: nothing is sent or verified)
const dlg=$('#loginDlg'),lf=$('#loginForm');let mode='in',user=null;
try{user=JSON.parse(localStorage.getItem('tnhUser'))}catch(e){}
function drawAuth(){
$('#authArea').innerHTML=user?`<span class="who">${esc(user.name||user.email)}</span><button class="btn ghost sm" id="logoutBtn" type="button">Log out</button>`:`<button class="btn sm" id="loginBtn" type="button">Log in</button>`;
if(user&&!$('#mMail').value)$('#mMail').value=user.email}
function setMode(m){mode=m;const c=m==='up';
$('#dlgTitle').textContent=c?'Create account':'Log in';$('#nameRow').hidden=!c;$('#lName').required=c;
$('#lSubmit').textContent=c?'Create account':'Log in';$('#switchTxt').textContent=c?'Already have an account?':'New here?';
$('#switchBtn').textContent=c?'Log in':'Create an account';$('#lPass').autocomplete=c?'new-password':'current-password'}
$('#authArea').addEventListener('click',e=>{
if(e.target.id==='loginBtn'){setMode('in');dlg.showModal()}
if(e.target.id==='logoutBtn'){user=null;try{localStorage.removeItem('tnhUser')}catch(x){}drawAuth()}});
$('#switchBtn').addEventListener('click',()=>setMode(mode==='in'?'up':'in'));
$('#lCancel').addEventListener('click',()=>dlg.close());
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
lf.addEventListener('submit',e=>{e.preventDefault();const email=$('#lEmail').value.trim();
user={email,name:mode==='up'?$('#lName').value.trim():email.split('@')[0]};
try{localStorage.setItem('tnhUser',JSON.stringify(user))}catch(x){}
lf.reset();dlg.close();drawAuth()});
drawAuth();

// Next-section arrow (turns into a back-to-top arrow at the bottom)
const arrow=$('#nextSec');
const atEnd=()=>innerHeight+scrollY>=document.documentElement.scrollHeight-8;
function syncArrow(){const up=atEnd();arrow.classList.toggle('up',up);arrow.setAttribute('aria-label',up?'Back to top':'Scroll to next section')}
arrow.addEventListener('click',()=>{
if(atEnd()){scrollTo({top:0,behavior:'smooth'});return}
const next=[...document.querySelectorAll('section')].find(s=>s.getBoundingClientRect().top>80);
if(next)next.scrollIntoView({behavior:'smooth'});else scrollTo({top:document.documentElement.scrollHeight,behavior:'smooth'})});
addEventListener('scroll',syncArrow,{passive:true});addEventListener('resize',syncArrow);syncArrow();