// Core: helpers, scoring, saved data and sync. Grew out of Master Hangul's store.
'use strict';
const $=id=>document.getElementById(id);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const clock=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const words=s=>(String(s).trim().match(/\S+/g)||[]).length;
const day=t=>new Date(t).toLocaleDateString([],{month:'short',day:'numeric'});
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const clone=o=>JSON.parse(JSON.stringify(o));
const coarse=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);

const SK={L:'Listening',R:'Reading',W:'Writing',S:'Speaking'};
const PARTS={},TESTS={};
for(const [k,list] of [['L',window.LISTENING],['R',window.READING]])for(const t of list){t.k=k;TESTS[t.id]=t;for(const p of t.parts){p.k=k;p.test=t.id;PARTS[p.id]=p}}
const T1={},T2={};window.TASK1.forEach(t=>T1[t.id]=t);window.TASK2.forEach(t=>T2[t.id]=t);
const TYPE={tfng:'True / False / Not Given',ynng:'Yes / No / Not Given',mc:'Multiple choice',multi:'Choose two',headings:'Matching headings',match:'Matching',gap:'Filling gaps',short:'Short answers',map:'Map labels'};
const typeOf=g=>g.map?'map':g.type;

/* ---------- scoring ---------- */
// Whole bands 5 to 8 are IELTS.org's average marks; the rest is the table commonly published by preparation sites.
const RAW={L:[[39,9],[37,8.5],[35,8],[32,7.5],[30,7],[26,6.5],[23,6],[18,5.5],[16,5],[13,4.5],[10,4],[6,3.5],[0,3]],R:[[39,9],[37,8.5],[35,8],[33,7.5],[30,7],[27,6.5],[23,6],[19,5.5],[15,5],[13,4.5],[10,4],[6,3.5],[0,3]]};
const toBand=(k,ok,n)=>{const r=Math.round(ok/n*40);return RAW[k].find(x=>r>=x[0])[1]};
const half=x=>Math.floor(x*2+.5+1e-9)/2;
const overall=a=>half(a.reduce((x,y)=>x+y,0)/a.length);
const fmtB=b=>b==null?'–':Number(b).toFixed(1);
// Claude marks Writing and Speaking, and an AI mark is easily half a band off, so those show as a range.
const AI=k=>k==='W'||k==='S',est=(k,b)=>b!=null&&AI(k)?fmtB(Math.max(1,b-.5))+'–'+fmtB(Math.min(9,b+.5)):fmtB(b);
const norm=s=>String(s??'').normalize('NFC').toLowerCase().replace(/[‘’`´]/g,"'").replace(/[“”]/g,'"').replace(/[‐‑‒–—−]/g,'-').replace(/\s+/g,' ').trim().replace(/[.,;:!?]+$/,'').trim();
const bare=s=>norm(s).replace(/^(a|an|the) /,'').replace(/(\d)[, ](?=\d{3}\b)/g,'$1').replace(/^[£$€]\s?/,'');
function lev(a,b){const d=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]}
// Marks one typed answer and says why it failed: blank, limit, plural, spell or wrong.
function judge(ans,key,limit){
  const v=norm(ans);if(!v)return {ok:false,why:'blank'};
  const ks=key.map(norm),n=v.split(' ').filter(w=>!/\d/.test(w)).length,bv=bare(v),bk=key.map(bare),tight=s=>s.replace(/ /g,''); // a number isn't a word
  const same=ks.includes(v)||/\d/.test(bv)&&bk.some(k=>tight(k)===tight(bv)),hit=same||bk.includes(bv);
  if(same||hit&&!(limit&&n>limit))return {ok:true};
  if(hit||bk.some(k=>k&&(' '+bv+' ').includes(' '+k+' ')))return {ok:false,why:'limit'};
  if(bk.some(k=>k+'s'===bv||k===bv+'s'||k+'es'===bv||k===bv+'es'))return {ok:false,why:'plural'};
  if(bk.some(k=>k.length>3&&!/\d/.test(k)&&lev(k,bv)<=(k.length>7?2:1)))return {ok:false,why:'spell'};
  return {ok:false,why:'wrong'};
}
const WHY={blank:'Left blank',limit:'Extra words',plural:'Singular or plural',spell:'Spelling',wrong:'Wrong answer'};
// Marks a whole part. a: {number: answer}
function markPart(p,a){
  const out={};
  for(const g of p.groups){
    if(g.type==='multi'){const ns=[];for(let n=g.q[0];n<=g.q[1];n++)ns.push(n);
      const got=[...new Set(ns.map(n=>a[n]).filter(Boolean))],want=p.key[ns[0]],good=got.filter(x=>want.includes(x));
      ns.forEach((n,i)=>out[n]=i<good.length?{ok:true}:{ok:false,why:got.length>i?'wrong':'blank'});continue}
    for(let n=g.q[0];n<=g.q[1];n++){
      if(g.type==='gap'||g.type==='short')out[n]=judge(a[n],p.key[n],g.words);
      else out[n]=a[n]?(p.key[n].includes(a[n])?{ok:true}:{ok:false,why:'wrong'}):{ok:false,why:'blank'};
    }
  }
  return out;
}

/* ---------- saved data ---------- */
const LK='mielts:v1',PK='mielts:prefs',AK='mielts:a:';
const DEFSET={at:0,date:'',goal:7,min:6.5,schools:[],stage:0,size:20,seen:0,wiped:0};
let D={set:{...DEFSET},res:[],runs:[],sets:[],cards:{}};
let P={theme:'auto',sk:'L',deck:'mix',tsize:1,split:46,vol:1,rate:1,showq:false,inst:0};
const DKEYS=window.DECKDEF.map(d=>'c-'+d.id),KEYS=['settings','history',...DKEYS];
function load(){
  try{const o=JSON.parse(localStorage.getItem(LK)||'null');if(o)D={set:{...DEFSET,...o.set},res:o.res||[],runs:o.runs||[],sets:o.sets||[],cards:o.cards||{}}}catch(e){}
  try{const p=JSON.parse(localStorage.getItem(PK)||'null');if(p)P={...P,...p}}catch(e){}
}
function saveLocal(){try{localStorage.setItem(LK,JSON.stringify(D))}catch(e){}}
function savePrefs(){try{localStorage.setItem(PK,JSON.stringify(P))}catch(e){}}
const alive=r=>(r.at||0)>(D.set.wiped||0);
const newest=(a,b,cap)=>{const m=new Map();for(const r of [...a,...b]){const o=m.get(r.id);if(!o||(r.up||r.at)>=(o.up||o.at))m.set(r.id,r)}return [...m.values()].filter(alive).sort((x,y)=>x.at-y.at).slice(-cap)};
const docOut=k=>clone(k==='settings'?{v:1,...D.set}:k==='history'?{v:1,res:D.res,runs:D.runs,sets:D.sets}:{v:1,c:D.cards[k.slice(2)]||{}});
// Merges a server copy into ours, item by item, newest first. Returns true if we still hold something the server lacks.
function docIn(k,data){
  data=data?clone(data):null;
  if(k==='settings'){if(!data)return D.set.at>0;if((data.at||0)>=D.set.at){delete data.v;const w=D.set.wiped||0;D.set={...DEFSET,...data};if(D.set.wiped>w)purge();return false}return true}
  if(k==='history'){const s=data||{},sig=l=>(l||[]).map(r=>r.id+':'+(r.up||r.at)).join(),before=[s.res,s.runs,s.sets].map(sig).join('|');
    D.res=newest(s.res||[],D.res,400);D.runs=newest(s.runs||[],D.runs,60);D.sets=newest(s.sets||[],D.sets,60);
    return [D.res,D.runs,D.sets].map(sig).join('|')!==before}
  const d=k.slice(2),srv=(data&&data.c)||{},loc=D.cards[d]||{};let more=false;
  for(const id in srv)if(srv[id][4]<=(D.set.wiped||0)){delete srv[id];more=true}
  for(const id in loc)if(loc[id][4]>(D.set.wiped||0)&&(!srv[id]||srv[id][4]<loc[id][4])){srv[id]=loc[id];more=true}
  D.cards[d]=srv;return more;
}
// Another device erased everything: drop what is older here too.
function purge(){for(const k of ['res','runs','sets'])D[k]=D[k].filter(alive);for(const d in D.cards)for(const id in D.cards[d])if(D.cards[d][id][4]<=D.set.wiped)delete D.cards[d][id]}
let DB=null,BASE='',ready=false,flushing=false,again=0;
const dirty=new Set(),pendAtt=new Set();
const SYNC={wait:'Connecting to your Claude account…',ok:'Progress syncs to your Claude account, on every device.',local:'Progress is saved on this device only.',slow:'Still connecting. Progress is kept on this device for now.',err:'Couldn’t sync. Progress is safe on this device.'};
let syncState='wait';
function setSync(k){syncState=k;const e=$('sync');if(e)e.textContent=SYNC[k]}
function save(...ks){ks.forEach(k=>dirty.add(k));saveLocal();if(ready)flush()}
async function flush(){
  if(!ready||!DB||flushing)return;flushing=true;let bad=false;
  for(const k of [...dirty]){dirty.delete(k);try{await DB.doc(BASE+k).set(docOut(k))}catch(e){dirty.add(k);bad=true;break}}
  if(!bad)for(const id of [...pendAtt]){const a=attLocal(id);pendAtt.delete(id);if(a)try{await DB.doc(BASE+'a-'+id).set({v:1,...a})}catch(e){pendAtt.add(id);bad=true;break}}
  flushing=false;setSync(bad?'err':'ok');
  if(bad){clearTimeout(again);again=setTimeout(flush,20000)}else if(dirty.size||pendAtt.size)flush();
}
// Attempts (answers, essays, marks) are one document each, fetched only when opened.
const attLocal=id=>{try{return JSON.parse(localStorage.getItem(AK+id)||'null')}catch(e){return null}};
const mem={};
function putAtt(id,o){
  mem[id]=clone(o);
  try{localStorage.setItem(AK+id,JSON.stringify(o));
    const all=Object.keys(localStorage).filter(k=>k.startsWith(AK));const cap=window.claude?60:400;if(all.length>cap)all.sort().slice(0,all.length-cap).forEach(k=>localStorage.removeItem(k))}catch(e){}
  pendAtt.add(id);if(ready)flush();
}
async function getAtt(id){
  if(mem[id])return clone(mem[id]);const l=attLocal(id);if(l)return l;
  if(DB)try{const s=await DB.doc(BASE+'a-'+id).get();if(s.exists)return clone(s.data())}catch(e){}
  return null;
}
async function initDB(){
  let db=null,id=null;
  if(!window.claude?.use){setSync('local');return}
  setSync('wait');
  try{db=await window.claude.use('db');const u=db?await window.claude.use('user'):null;id=u?await u.id():null}catch(e){}
  if(!db||!id){setSync('local');return}
  DB=db;BASE='data/users/'+id+'/';
  const heard=new Set(),tm=setTimeout(()=>{if(!ready)setSync('slow')},10000);
  for(const k of KEYS){
    try{DB.doc(BASE+k).onSnapshot(s=>{
      const sure=!(s&&s.metadata&&s.metadata.fromCache);
      if(s&&s.metadata&&s.metadata.hasPendingWrites)return;
      if(!sure&&!(s&&s.exists))return;
      const was=JSON.stringify(docOut(k));
      if(docIn(k,s&&s.exists?s.data():null)&&sure)dirty.add(k);
      saveLocal();if(JSON.stringify(docOut(k))!==was)refresh();
      if(sure){heard.add(k);if(!ready&&heard.size===KEYS.length){ready=true;clearTimeout(tm);setSync('ok');flush()}else if(ready&&dirty.size)flush()}
    },()=>setSync('err'))}catch(e){setSync('local');return}
  }
}
function setSettings(o){D.set={...D.set,...o,at:Date.now()};save('settings')}

/* ---------- where you stand ---------- */
// Latest estimate per skill. Reading and Listening pool your latest 40 questions; sets written by Claude don't count.
function level(k){
  if(k==='L'||k==='R'){let ok=0,n=0;for(let i=D.res.length-1;i>=0&&n<40;i--){const r=D.res[i];if(r.k===k&&!r.ai){ok+=r.ok;n+=r.n}}return n?{b:toBand(k,ok,n),rough:n<36}:null}
  if(k==='W'){const l=t=>{for(let i=D.res.length-1;i>=0;i--){const r=D.res[i];if(r.k==='W'&&r[t]!=null)return r[t]}return null};const a=l('t1'),b=l('t2');if(a==null&&b==null)return null;return a==null||b==null?{b:half(a??b),rough:true}:{b:half((a+2*b)/3),rough:false}}
  for(let i=D.res.length-1;i>=0;i--){const r=D.res[i];if(r.k==='S'&&r.band!=null)return {b:r.band,rough:!r.full}}return null;
}
const levels=()=>Object.fromEntries(Object.keys(SK).map(k=>[k,level(k)]));
function daysLeft(){if(!D.set.date)return null;const [y,m,d]=D.set.date.split('-').map(Number),n=new Date();return Math.round((new Date(y,m-1,d)-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/864e5)}

/* ---------- cards (Master Hangul's review rules) ---------- */
const CARD={},DECK={};
for(const d of window.DECKDEF){DECK[d.id]=d;d.cards=window.CARDS[d.id].map(r=>{const c={id:r[0],d:d.id,k:d.k,r};CARD[c.id]=c;return c})}
const ALLC=Object.values(CARD),cst=c=>D.cards[c.d]&&D.cards[c.d][c.id];
function status(c){const s=cst(c);if(!s)return 'u';const h=s[2].slice(-3);return h.includes('0')?'w':h.length>=3?'m':'l'}
// A mastered card comes back after 1, 3, 9, then 27 days as its run of right answers grows.
const due=c=>{const s=cst(c);if(!s)return false;const k=s[2].match(/1*$/)[0].length;return k>=3&&Date.now()-s[4]>864e5*3**(k-3)};
function record(c,ok,dt){setTimeout(saveLocal);const s=cst(c)||[0,0,'',0,0];(D.cards[c.d]||(D.cards[c.d]={}))[c.id]=[s[0]+1,s[1]+(ok?1:0),(s[2]+(ok?'1':'0')).slice(-6),ok?(s[3]?Math.round(s[3]*.7+dt*.3):dt):s[3],Date.now()];dirty.add('c-'+c.d)}
const weak=()=>ALLC.filter(c=>status(c)==='w'),dueCards=()=>ALLC.filter(c=>status(c)==='m'&&due(c));
// Misses first, then started and due cards, then new ones.
function choose(cs,n){const pr={w:4,l:3,u:2,m:0};return cs.map(c=>{const s=cst(c),q=status(c);return {c,p:q==='m'&&due(c)?3:pr[q],t:s?s[4]:0,r:Math.random()}}).sort((a,b)=>b.p-a.p||a.t-b.t||a.r-b.r).slice(0,n||cs.length).map(x=>x.c)}
