// The full-screen practice runs. X is the run in progress (plain data, so it can be saved and resumed).
'use strict';
let X=null,tick=0,mk=null;
const LIVE='mielts:live',au=$('au');
const ansOf=n=>X.a[n]==null?'':X.a[n];
const mic='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const spk='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.500 8.500a5 5 0 0 1 0 7"/><path d="M18.500 5.500a9 9 0 0 1 0 13"/></svg>';

/* ---------- opening, closing, saving ---------- */
let liveT=0;
function saveLive(now){
  if(!X||X.phase==='review'||X.kind==='c')return;
  X.up=Date.now();try{localStorage.setItem(LIVE,JSON.stringify(X))}catch(e){}
  clearTimeout(liveT);liveT=setTimeout(()=>{if(ready&&X&&X.phase!=='review')DB.doc(BASE+'live').set({v:1,x:clone(X)}).catch(()=>{})},now?0:4000);
}
function clearLive(){clearTimeout(liveT);try{localStorage.removeItem(LIVE)}catch(e){}remoteLive=null;if(ready)DB.doc(BASE+'live').set({v:1,x:null}).catch(()=>{})}
let remoteLive=null;
function live(){let l=null;try{l=JSON.parse(localStorage.getItem(LIVE)||'null')}catch(e){}if(remoteLive&&(!l||remoteLive.up>l.up))l=remoteLive;return l}
function openRun(k,title){
  $('run').className='s-'+k+($('run').classList.contains('kb')?' kb':'');$('run').hidden=false;$('app').inert=true;$('rt').textContent=title;
  $('run').style.setProperty('--ts',[16,17.5,20][P.tsize]+'px');
  for(const i of ['rc','rts','rd'])$(i).hidden=true;$('rsub').innerHTML=$('rb').innerHTML=$('rn').innerHTML='';
}
function stopSound(){au.pause();au.onended=au.ontimeupdate=null;if(TTS)try{TTS.stop()}catch(e){}if(DICT)try{DICT.stop()}catch(e){}}
function closeRun(){
  clearInterval(tick);stopSound();if(mk){mk.abort();mk=null}
  if(X&&X.phase!=='review'&&X.kind!=='c')saveLive(true);
  X=null;$('run').hidden=true;$('app').inert=false;if(dirty.size)save();render();
}
$('rx').onclick=()=>{
  if(X&&X.phase!=='review'&&X.kind!=='c'&&X.timed&&!X.asked){X.asked=1;return dlg('Leave this test?','<p>Your answers are saved and you can resume from Home, but the clock keeps running, as it would in the real test.</p><div class="acts"><button class="btn pri" data-x="close">Keep going</button><button class="btn" id="lv" type="button">Leave</button></div>',()=>$('lv').onclick=()=>{$('dlg').close();closeRun()})}
  closeRun();
};
$('rts').onclick=()=>{P.tsize=(P.tsize+1)%3;savePrefs();$('run').style.setProperty('--ts',[16,17.5,20][P.tsize]+'px')};
$('rc').onclick=()=>{$('rc').dataset.h=$('rc').dataset.h?'':'1';showClock()};
// When a phone keyboard covers part of the page, shrink the test screen to what is still visible.
if(window.visualViewport&&coarse){const f=()=>{const v=visualViewport,k=innerHeight-v.height>120,r=$('run');r.style.height=k?v.height+'px':'';r.style.top=k?v.offsetTop+'px':'';r.style.bottom=k?'auto':'';r.classList.toggle('kb',k);return k};visualViewport.addEventListener('resize',()=>{const e=document.activeElement;if(f()&&e.tagName==='INPUT'&&$('run').contains(e))e.scrollIntoView({block:'center'})});visualViewport.addEventListener('scroll',f)}
let onDone=null;$('rd').onclick=()=>onDone&&onDone();
function runClock(up){
  clearInterval(tick);let last=Date.now();$('rc').hidden=false;$('rc').dataset.h='';
  const f=()=>{if(!X)return clearInterval(tick);const n=Date.now();if(!document.hidden)X.used=(X.used||0)+Math.min(n-last,2000);last=n;showClock();if(X.end&&n>=X.end){clearInterval(tick);up()}};
  f();if(X)tick=setInterval(f,500);
}
function showClock(){const c=$('rc');if(!X||c.hidden)return;const l=X.end?X.end-Date.now():X.used||0;c.textContent=c.dataset.h?'Show time':clock(l);c.classList.toggle('low',!!X.end&&l<300000&&!c.dataset.h)}

/* ---------- Reading and Listening ---------- */
const partOf=id=>PARTS[id],NOSND='The recording couldn’t load. Check your connection and try again.';
function startTest(o){
  const ps=o.ids.map(partOf),k=ps[0].k,mins=o.timed&&k==='R'?Math.round(ps.length===3?60:20):0;
  X={kind:'q',id:uid(),k,ids:o.ids,tid:o.tid||'',timed:!!o.timed,at:Date.now(),end:mins?Date.now()+mins*60000:0,used:0,a:{},fl:{},hl:{},p:0,phase:'do',mock:o.mock||null,heard:0,pos:0};
  X.title=(o.tid?TESTS[o.tid].title:SK[k]+(ps[0].ai?'':(k==='R'?' passage ':' part ')+ps[0].n));
  renderTest();saveLive();
}
function renderTest(){
  const rv=X.phase==='review';openRun(X.k,X.title);$('rts').hidden=false;
  if(!rv){$('rd').hidden=false;$('rd').textContent='Finish';onDone=askFinish;if(X.k==='R'||X.end)runClock(()=>finishTest(true));else{$('rc').hidden=true;runUsed()}}
  drawPart();drawNav();if(X.k==='L'){drawAudio();preload(X.ids[X.phase==='review'?X.p:X.heard||0])}
}
function runUsed(){clearInterval(tick);let last=Date.now();tick=setInterval(()=>{if(!X)return clearInterval(tick);const n=Date.now();X.used+=Math.min(n-last,2000);last=n},1000)}
const nums=p=>{const a=[];for(let n=p.q[0];n<=p.q[1];n++)a.push(n);return a};
function drawPart(){
  const p=partOf(X.ids[X.p]),rv=X.phase==='review',q='<div class="pane" id="pB" tabindex="-1">'+(rv?resHead():'')+(X.k==='L'?'<p class="qg soft" style="margin-bottom:12px">'+esc(p.kind||'')+'</p>':'')+p.groups.map(g=>groupHTML(p,g)).join('')+(X.ids.length>1?'<div class="qg acts">'+(X.p?'<button class="btn" data-pt="'+(X.p-1)+'">Previous part</button>':'')+(X.p<X.ids.length-1?'<button class="btn pri" data-pt="'+(X.p+1)+'">Next part</button>':'')+'</div>':'')+'</div>';
  if(X.k==='R'||rv){$('rb').innerHTML='<div class="split" style="--sp:'+P.split+'%"><div class="pw"><div class="pane" id="pA" tabindex="-1">'+(X.k==='R'?psgHTML(p):scriptHTML(p))+'</div><button class="btn pri hlb" id="hlb" type="button" hidden>Highlight</button></div><button class="grip" id="grip" type="button" aria-label="Resize. Use the arrow keys"></button>'+q+'</div>'}
  else $('rb').innerHTML='<div class="solo" style="height:100%;min-height:0;display:grid">'+q+'</div>';
  for(const el of $$('[data-map]',$('rb')))figure(el,{type:'map',id:el.dataset.map});
}
const badge=n=>{const m=X.marks&&X.marks[n];return X.phase==='review'?'<span class="nb0" style="display:inline-grid;place-items:center;'+(m&&m.ok?'background:var(--okb);border-color:var(--ok);color:var(--ok)':'background:var(--nob);border-color:var(--no);color:var(--no)')+'">'+n+'</span>':'<button type="button" class="nb0'+(X.fl[n]?' fl':'')+'" data-f="'+n+'" aria-pressed="'+!!X.fl[n]+'" title="Flag to come back to" aria-label="Question '+n+'. Tap to flag">'+n+'</button>'};
const TA=' autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" ';
const inp=(n,c)=>'<input'+(c?' class="w"':'')+' id="i'+n+'" data-n="'+n+'"'+TA+'enterkeyhint="next" value="'+esc(ansOf(n))+'"'+(X.phase==='review'?' readonly':'')+' aria-label="Question '+n+'">';
const sel=(n,L)=>'<select id="i'+n+'" data-n="'+n+'"'+(X.phase==='review'?' disabled':'')+' aria-label="Question '+n+'"><option value=""></option>'+L.map(l=>'<option'+(X.a[n]===l?' selected':'')+'>'+l+'</option>').join('')+'</select>';
const fill=(s,f)=>esc(s).replace(/\[\[(\d+)\]\]/g,(m,n)=>'<span class="gi">'+badge(+n)+f(+n)+'</span>');
const opts=(n,o,type,on)=>o.map(([v,t])=>'<label><input type="'+type+'" name="q'+n+'" data-n="'+n+'" value="'+v+'"'+(on(v)?' checked':'')+(X.phase==='review'?' disabled':'')+'>'+(t==null?v:'<b>'+v+'</b><span>'+esc(t)+'</span>')+'</label>').join('');
function groupHTML(p,g){
  const rv=X.phase==='review',ns=[];for(let n=g.q[0];n<=g.q[1];n++)ns.push(n);
  let h='<section class="qg"><h3>Questions '+g.q[0]+(g.q[1]>g.q[0]?'–'+g.q[1]:'')+'</h3><p class="hd">'+esc(g.head)+(g.limit?' <span class="lim">Write '+esc(g.limit)+' for each answer.</span>':'')+'</p>',after='';
  const fbs=()=>rv?'<div class="fbs">'+ns.map(n=>fb(p,n)).join('')+'</div>':'';
  if(g.type==='tfng'||g.type==='ynng'){const o=g.type==='tfng'?['TRUE','FALSE','NOT GIVEN']:['YES','NO','NOT GIVEN'];
    h+='<p class="hd sm soft">'+(g.type==='tfng'?'True if it agrees, False if it contradicts, Not Given if the passage doesn’t say.':'Yes if the writer agrees, No if the writer contradicts it, Not Given if you can’t tell.')+'</p>'+g.items.map(i=>'<div class="q" id="q'+i.n+'">'+badge(i.n)+'<div>'+esc(i.q)+'</div><div class="op h">'+opts(i.n,o.map(v=>[v]),'radio',v=>X.a[i.n]===v)+'</div>'+(rv?fb(p,i.n):'')+'</div>').join('')}
  else if(g.type==='mc')h+=g.items.map(i=>'<div class="q" id="q'+i.n+'">'+badge(i.n)+'<div>'+esc(i.q)+'</div><div class="op">'+opts(i.n,i.o.map((t,j)=>['ABCD'[j],t]),'radio',v=>X.a[i.n]===v)+'</div>'+(rv?fb(p,i.n):'')+'</div>').join('');
  else if(g.type==='multi')h+='<div class="q" id="q'+ns[0]+'"><span style="display:flex;gap:4px;flex-wrap:wrap">'+ns.map(badge).join('')+'</span><div>'+esc(g.text)+'</div><div class="op" data-pick="'+g.pick+'" data-ns="'+ns+'">'+opts(ns[0],g.o.map((t,j)=>['ABCDE'[j],t]),'checkbox',v=>ns.some(n=>X.a[n]===v))+'</div></div>'+fbs();
  else if(g.type==='short')h+=g.items.map(i=>'<div class="q" id="q'+i.n+'">'+badge(i.n)+'<div>'+esc(i.q)+'</div>'+inp(i.n,1)+(rv?fb(p,i.n):'')+'</div>').join('');
  else if(g.type==='match'||g.type==='headings'){
    const L=g.letters?[...g.letters]:g.o.map(o=>o[0]);
    if(g.map)h+='<div data-map="'+g.map+'" style="margin-bottom:14px"></div>';
    if(g.o)h+='<ul class="bank'+(g.o.every(o=>o[1].length<20)?' in':'')+'">'+g.o.map(o=>'<li><b>'+o[0]+'</b>'+esc(o[1])+'</li>').join('')+'</ul>';
    if(g.flow)h+='<div class="note"><h4>'+esc(g.title)+'</h4><div class="flow">'+g.items.map(i=>'<div id="q'+i.n+'">'+fill(i.q,n=>sel(n,L))+'</div>').join('')+'</div></div>'+fbs();
    else if(g.bank)h+='<div class="note"><h4>'+esc(g.title)+'</h4><p>'+fill(g.summary,n=>sel(n,L))+'</p></div>'+fbs();
    else h+=g.items.map(i=>'<div class="q" id="q'+i.n+'">'+badge(i.n)+'<div>'+esc(i.q)+'</div>'+sel(i.n,L)+(rv?fb(p,i.n):'')+'</div>').join('');
  }else if(g.type==='gap'){
    const f=n=>inp(n),t=g.title?'<h4>'+esc(g.title)+'</h4>':'';let b='',ul=false;
    if(g.layout==='table')b='<div class="scroll"><table class="qt"><thead><tr>'+g.body[0].map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+g.body.slice(1).map(r=>'<tr>'+r.map(c=>'<td>'+fill(c,f)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
    else if(g.layout==='form')b=g.body.map(l=>l.startsWith('# ')?'<h5>'+esc(l.slice(2))+'</h5>':(([a,c])=>'<div class="fm"><div>'+esc(a)+'</div><div>'+fill(c,f)+'</div></div>')(l.split(' | '))).join('');
    else for(const l of g.body){if(l.startsWith('- ')){b+=(ul?'':'<ul>')+'<li>'+fill(l.slice(2),f)+'</li>';ul=true}else{b+=(ul?'</ul>':'')+(l.startsWith('# ')?'<h5>'+esc(l.slice(2))+'</h5>':'<p>'+fill(l,f)+'</p>');ul=false}}
    h+='<div class="note">'+t+b+(ul?'</ul>':'')+'</div>'+fbs();
  }
  return h+'</section>';
}
function fb(p,n){
  const m=X.marks[n]||{},you=X.a[n],g=p.groups.find(g=>n>=g.q[0]&&n<=g.q[1]),key=g.type==='multi'?p.key[n].join(' and '):p.key[n][0];
  const see=p.k==='R'?(p.ref&&p.ref[n]?'<button class="lk" data-ev="'+n+'">Show in the passage</button>':''):(p.script.some(r=>r[2]===n)?'<button class="lk" data-play="'+n+'">'+(window.AUDIO&&window.AUDIO[p.id]?'Hear it again':'Show in the script')+'</button>':'');
  return '<div class="fb '+(m.ok?'y':'n')+'" id="fb'+n+'"><b>'+n+'. '+(m.ok?'Right: '+esc(key):esc(key))+'</b>'+(m.ok?'':'<p>'+(you?'You: '+esc(you)+'. ':'')+WHY[m.why]+'.</p>')+'<p>'+esc(p.why[n]||'')+'</p>'+see+(m.ok||!SAMPLE?'':'<button class="lk" data-ex="'+n+'">Ask Claude</button>')+'</div>';
}
/* passage, highlights, transcript */
function paraHTML(id,i,t){
  const ms=(X.hl[id]||[]).map((h,j)=>[...h,j]).filter(h=>h[0]===i).map(h=>[h[1],h[2],'h'+h[3]]);if(X.ev&&X.ev[0]===i&&X.ev[3]===id)ms.push([X.ev[1],X.ev[2],'ev']);
  if(!ms.length)return esc(t);ms.sort((a,b)=>a[0]-b[0]);let o='',c=0;
  for(const [s,e,k] of ms){const a=Math.max(s,c);if(e<=a)continue;o+=esc(t.slice(c,a))+'<mark data-m="'+k+'">'+esc(t.slice(a,e))+'</mark>';c=e}return o+esc(t.slice(c));
}
const psgHTML=p=>'<article class="psg"><h2>'+esc(p.title)+'</h2>'+p.text.map((x,i)=>{const [l,t]=Array.isArray(x)?x:['',x];return '<p data-i="'+i+'">'+(l?'<b class="l">'+l+'</b>':'')+'<span>'+paraHTML(p.id,i,t)+'</span></p>'}).join('')+(p.ai?'<p class="src">Written by Claude for practice. Its answers can be wrong now and then.</p>':'')+'</article>';
const ptext=(p,i)=>Array.isArray(p.text[i])?p.text[i][1]:p.text[i];
function redraw(p,i){const e=document.querySelector('#pA p[data-i="'+i+'"] span');if(e)e.innerHTML=paraHTML(p.id,i,ptext(p,i))}
const scriptHTML=p=>'<article class="psg ts"><h2>'+esc(p.title)+'</h2>'+p.script.map((r,i)=>r[0]==='_'?'':'<p data-l="'+i+'"><b>'+esc((p.cast[r[0]]||[r[0]])[0])+':</b> '+esc(r[1])+(r[2]?'<sup>'+r[2]+'</sup>':'')+'</p>').join('')+'</article>';
function selParts(){const s=getSelection();if(!s||s.isCollapsed||!s.rangeCount)return null;const r=s.getRangeAt(0),out=[];
  for(const p of $$('#pA .psg p[data-i]')){const sp=p.querySelector('span');if(!sp||!r.intersectsNode(sp))continue;
    const len=sp.textContent.length,off=(c,o)=>{const q=document.createRange();q.selectNodeContents(sp);try{q.setEnd(c,o)}catch(e){return 0}return q.toString().length};
    const a=sp.contains(r.startContainer)?off(r.startContainer,r.startOffset):0,b=sp.contains(r.endContainer)?off(r.endContainer,r.endOffset):len;if(b>a)out.push([+p.dataset.i,a,b])}
  return out.length?out:null}
// Phones drop the selection when you tap a button, so the last one is kept for a moment.
let keep=null,keepT=0;document.addEventListener('selectionchange',()=>{const b=$('hlb');if(!b||!X||X.kind!=='q'||X.k!=='R'||X.phase!=='do')return;const s=selParts();clearTimeout(keepT);if(s){keep=s;b.hidden=false}else keepT=setTimeout(()=>{keep=null;const h=$('hlb');if(h)h.hidden=true},600)});
/* events inside the run */
$('rb').addEventListener('pointerdown',e=>{if(e.target.closest('#hlb'))e.preventDefault();
  const g=e.target.closest('#grip');if(!g)return;g.setPointerCapture(e.pointerId);const s=g.parentNode,mv=ev=>{const r=s.getBoundingClientRect(),v=innerWidth>=900?(ev.clientX-r.left)/r.width:(ev.clientY-r.top)/r.height;P.split=Math.round(Math.max(8,Math.min(86,v*100)));s.style.setProperty('--sp',P.split+'%')};
  g.onpointermove=mv;g.onpointerup=g.onpointercancel=()=>{g.onpointermove=null;savePrefs()}});
$('rb').addEventListener('keydown',e=>{
  if(e.target.id==='grip'&&/^Arrow/.test(e.key)){P.split=Math.max(8,Math.min(86,P.split+(/Down|Right/.test(e.key)?4:-4)));e.target.parentNode.style.setProperty('--sp',P.split+'%');savePrefs();e.preventDefault()}
  if(e.key==='Enter'&&e.target.matches('input[data-n]:not([type])')){const l=$$('#pB input[data-n]:not([type])'),n=l[l.indexOf(e.target)+1];if(n)n.focus();else e.target.blur();e.preventDefault()}
});
function setAns(n,v){if(v)X.a[n]=v;else delete X.a[n];drawNav();saveLive()}
$('rb').addEventListener('input',e=>{const t=e.target;if(X&&X.kind==='q'&&t.dataset.n&&t.matches('input:not([type])'))setAns(+t.dataset.n,t.value.trim()?t.value:'')});
$('rb').addEventListener('change',e=>{
  const t=e.target;if(!X||X.kind!=='q'||!t.dataset.n)return;
  if(t.type==='checkbox'){const b=t.closest('.op'),ns=b.dataset.ns.split(',').map(Number),on=$$('input:checked',b);if(on.length>+b.dataset.pick){t.checked=false;return toast('Choose only '+(b.dataset.pick==='2'?'two':b.dataset.pick)+'. Uncheck one first.')}ns.forEach((n,i)=>{if(on[i])X.a[n]=on[i].value;else delete X.a[n]});drawNav();saveLive()}
  else if(t.type==='radio'||t.tagName==='SELECT')setAns(+t.dataset.n,t.value);
});
$('rb').addEventListener('click',e=>{
  if(!X)return;const b=e.target.closest('button,mark');if(!b)return;const d=b.dataset;
  if(X.kind!=='q')return;const p=partOf(X.ids[X.p]);
  if(d.f){const n=+d.f;if(X.fl[n])delete X.fl[n];else X.fl[n]=1;b.classList.toggle('fl');b.setAttribute('aria-pressed',!!X.fl[n]);drawNav();saveLive()}
  else if(d.pt)goPart(+d.pt);
  else if(b.id==='hlb'){const s=selParts()||keep;keep=null;if(s){const h=X.hl[p.id]||(X.hl[p.id]=[]);for(const x of s){h.push(x);redraw(p,x[0])}getSelection().removeAllRanges();b.hidden=true;saveLive()}}
  else if(d.m&&d.m[0]==='h'&&X.phase==='do'){const h=X.hl[p.id],i=h[+d.m.slice(1)][0];h.splice(+d.m.slice(1),1);redraw(p,i);[...new Set(h.map(x=>x[0]))].forEach(j=>redraw(p,j));saveLive()}
  else if(d.ev)showEv(p,+d.ev);
  else if(d.play)playEv(p,+d.play);
  else if(d.ex)askWhy(p,+d.ex);
});
function showEv(p,n){
  const r=p.ref[n];let hit=null;
  p.text.forEach((_,i)=>{const t=ptext(p,i);let j=t.indexOf(r);if(j<0)j=norm(t).indexOf(norm(r));if(j>=0&&!hit)hit=[i,j,j+r.length,p.id]});if(!hit)return;
  const o=X.ev;X.ev=hit;if(o&&o[3]===p.id)redraw(p,o[0]);redraw(p,hit[0]);
  const m=document.querySelector('#pA mark[data-m=ev]');if(m)m.scrollIntoView({block:'center',behavior:'smooth'});
}
function playEv(p,n){
  const i=p.script.findIndex(r=>r[2]===n),A=window.AUDIO&&window.AUDIO[p.id];if(i<0)return;
  $$('#pA p.on').forEach(x=>x.classList.remove('on'));const el=document.querySelector('#pA p[data-l="'+i+'"]');if(el){el.classList.add('on');el.scrollIntoView({block:'center',behavior:'smooth'})}
  if(!A)return;const a=A.t[i],b=A.t[i+1]||A.dur;au.onended=null;
  const go=()=>{au.currentTime=a;au.volume=P.vol;au.playbackRate=1;au.play().catch(()=>toast('Tap again to play.'));au.ontimeupdate=()=>{if(au.currentTime>=b-.05){au.pause();au.ontimeupdate=null}}};
  if(A.url&&au.src===A.url)go();else preload(p.id).then(u=>{au.src=u;au.onloadedmetadata=()=>{au.onloadedmetadata=null;go()};au.load()});
}
function askWhy(p,n){
  dlg('Question '+n,'<div id="exo"><span class="spin"></span>Claude is reading the '+(p.k==='R'?'passage':'script')+'…</div>');const c=new AbortController();$('dlg').addEventListener('close',()=>c.abort(),{once:true});
  explain(p,n,X.a[n],({text})=>{if($('exo'))$('exo').textContent=text},c.signal).catch(e=>{if($('exo')&&aiErr(e))$('exo').textContent=aiErr(e)});
}
function drawNav(){
  if(!X||X.kind!=='q')return;const old=$('rn').querySelector('.nav'),sl=old?old.scrollLeft:0;
  $('rn').innerHTML='<div class="nav">'+X.ids.map((id,i)=>{const p=partOf(id);return (X.ids.length>1?'<span>Part '+(i+1)+'</span>':'')+nums(p).map(n=>'<button type="button" data-q="'+n+'" data-pi="'+i+'" class="'+(X.phase==='review'?(X.marks[n].ok?'y':'n'):(X.a[n]?'a':''))+(X.fl[n]?' fl':'')+'" aria-label="Question '+n+(X.a[n]?', answered':'')+(X.fl[n]?', flagged':'')+'">'+n+'</button>').join('')}).join('')+'</div>';
  $('rn').querySelector('.nav').scrollLeft=sl;
}
$('rn').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b||!X)return;const n=+b.dataset.q;if(+b.dataset.pi!==X.p)goPart(+b.dataset.pi);
  const t=(X.phase==='review'&&$('fb'+n))||$('q'+n)||$('i'+n);if(t){t.scrollIntoView({block:'center',behavior:'smooth'});if(X.phase==='do'&&!coarse&&$('i'+n))$('i'+n).focus({preventScroll:true})}});
function goPart(i){X.p=i;X.ev=null;if(X.phase==='review')stopSound();drawPart();$('pB').scrollTop=0;saveLive()}
// Recordings are fetched whole, so replaying from the middle works on any host and a weak connection can't cut in.
const blobs={};
function preload(id){const A=window.AUDIO&&window.AUDIO[id];if(!A)return Promise.resolve('');return blobs[id]||(blobs[id]=fetch(A.src).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>(A.url=URL.createObjectURL(b))).catch(()=>{delete blobs[id];return A.src}))}
/* the Listening player */
function drawAudio(){
  if(X.phase==='review'||X.k!=='L'){$('rsub').innerHTML='';return}
  const p=partOf(X.ids[X.heard]||X.ids[0]),n=X.ids.length;
  if(X.over){$('rsub').innerHTML='<div class="au"><span>The recording is over.'+(X.end?' Check your answers before the clock runs out.':'')+'</span>'+(X.timed?'':'<button class="btn" data-au="again">Play it again</button>')+'</div>';return}
  if(!X.started){$('rsub').innerHTML='<div class="au"><button class="btn pri" data-au="start">'+spk+(X.pos>1?'Continue the recording':'Start the recording')+'</button><span class="sm soft" style="flex:1 1 180px">'+(X.timed?'It plays once and can’t be paused, like the real test. Use headphones.':'Practice mode: pause, go back, change the speed.')+'</span></div>';return}
  $('rsub').innerHTML='<div class="au">'+(X.timed?'<span class="live">Part '+(X.heard+1)+' of '+n+'</span>':'<button class="btn" data-au="pause">Pause</button>'+(p.ai?'':'<button class="btn" data-au="back">Back 10 s</button><button class="btn" data-au="rate">'+P.rate+'×</button>'))+(p.ai?'':'<span class="pg"><i id="apg"></i></span><label class="sr" for="avol">Volume</label><input id="avol" type="range" min="0.1" max="1" step="0.1" value="'+P.vol+'">')+'</div>';
}
function playPart(i,from){
  X.heard=i;X.started=true;const p=partOf(X.ids[i]);if(X.p!==i&&X.timed){X.p=i;drawPart()}
  if(p.ai){drawAudio();const V={A:'airy',B:'rounded'},done=()=>{if(X&&X.started){X.over=true;drawAudio()}};
    if(TTS)TTS.speak(p.script.map(l=>({text:l[1],voice:V[l[0]]})),{language:'en'}).then(done).catch(e=>{X.started=false;drawAudio();if(e&&e.code!=='cancelled')toast('Claude’s voice isn’t available right now.')});
    else if(window.speechSynthesis){const vs=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));p.script.forEach((l,j)=>{const u=new SpeechSynthesisUtterance(l[1]);u.lang='en-GB';if(vs.length)u.voice=vs[l[0]==='B'?Math.min(1,vs.length-1):0];if(j===p.script.length-1)u.onend=done;speechSynthesis.speak(u)})}
    else toast('This browser can’t read aloud.');return}
  const A=window.AUDIO[p.id];au.src=A.url||A.src;if(X.ids[i+1])preload(X.ids[i+1]);au.volume=P.vol;au.playbackRate=X.timed?1:P.rate;let save=0;
  au.onloadedmetadata=()=>{if(from)au.currentTime=from;au.onloadedmetadata=null};
  au.ontimeupdate=()=>{const b=$('apg');if(b)b.style.width=au.currentTime/A.dur*100+'%';if(X&&Math.abs(au.currentTime-save)>5){save=X.pos=au.currentTime;saveLive()}};
  au.onended=()=>{if(!X)return;X.pos=0;if(i<X.ids.length-1)playPart(i+1);else{X.over=true;if(X.timed){X.end=Date.now()+(X.ids.length>1?120000:30000);runClock(()=>finishTest(true))}drawAudio();saveLive()}};
  drawAudio();au.play().catch(e=>{X.started=false;X.pos=from||0;drawAudio();toast(e.name==='NotAllowedError'?'Tap Start to play the recording.':NOSND)});
}
$('rsub').addEventListener('click',e=>{
  const b=e.target.closest('[data-au]');if(!b||!X)return;const k=b.dataset.au;
  if(k==='start')playPart(X.heard||0,X.pos||0);
  else if(k==='again'){X.over=false;playPart(0)}
  else if(k==='pause'){const p=partOf(X.ids[X.heard]);if(p.ai){if(!TTS)return;if(b.textContent==='Pause'){TTS.pause();b.textContent='Play'}else{TTS.resume();b.textContent='Pause'}}else if(au.paused){au.play();b.textContent='Pause'}else{au.pause();b.textContent='Play'}}
  else if(k==='back')au.currentTime=Math.max(0,au.currentTime-10);
  else if(k==='rate'){P.rate={1:1.15,1.15:.85,.85:1}[P.rate]||1;au.playbackRate=P.rate;b.textContent=P.rate+'×';savePrefs()}
});
$('rsub').addEventListener('input',e=>{if(e.target.id==='avol'){P.vol=+e.target.value;au.volume=P.vol;savePrefs()}});
/* finishing */
function askFinish(){
  const all=X.ids.flatMap(id=>nums(partOf(id))),left=all.filter(n=>!X.a[n]);
  dlg('Finish now?','<p>'+(left.length?(left.length===1?'Question '+left[0]+' is':'Questions '+left.slice(0,12).join(', ')+(left.length>12?' and more':'')+' are')+' still blank. A guess costs nothing.':'Every question has an answer.')+'</p><div class="acts"><button class="btn'+(left.length?' pri':'')+'" data-x="close">Keep going</button><button class="btn'+(left.length?'':' pri')+'" id="fin" type="button">Finish and mark</button></div>',()=>$('fin').onclick=()=>{$('dlg').close();finishTest()});
}
function finishTest(auto){
  if(!X||X.kind!=='q'||X.phase==='review')return;clearInterval(tick);stopSound();if($('dlg').open)$('dlg').close();
  X.marks={};let ok=0,n=0;const by={},err={};
  for(const id of X.ids){const p=partOf(id),m=markPart(p,X.a);Object.assign(X.marks,m);for(const g of p.groups)for(let q=g.q[0];q<=g.q[1];q++){const t=typeOf(g);by[t]=by[t]||[0,0];by[t][1]++;n++;if(m[q].ok){ok++;by[t][0]++}else err[m[q].why]=(err[m[q].why]||0)+1}}
  const r={id:X.id,at:Date.now(),k:X.k,t:X.tid||X.ids[0],n,ok,band:toBand(X.k,ok,n),ms:X.used,by,err,timed:X.timed?1:0};if(partOf(X.ids[0]).ai)r.ai=1;if(X.mock)r.mock=X.mock.id;
  D.res.push(r);save('history');putAtt(X.id,{kind:'q',k:X.k,ids:X.ids,tid:X.tid,title:X.title,a:X.a,hl:X.hl,used:X.used,at:r.at});
  X.phase='review';X.rec=r;clearLive();if(auto)toast('Time is up. Here is how you did.');
  if(X.mock)return mockNext();
  X.p=0;renderTest();
}
function resHead(){
  if(X.p)return '';const r=X.rec,T=Object.entries(r.by).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]),E=Object.entries(r.err).filter(x=>x[0]!=='wrong');
  return '<div class="res"><span class="big">'+r.ok+' / '+r.n+'</span><b style="font:600 21px var(--disp)">'+(r.ai?'Practice set by Claude, so no band':'About band '+fmtB(r.band)+(r.n<36?' (a rough guide from one part)':''))+'</b><span class="soft">'+Math.max(1,Math.round(r.ms/60000))+' min</span><div style="width:100%;margin-top:10px">'+T.map(([t,v])=>'<div class="hb"><span>'+TYPE[t]+'</span><span class="b"><i style="width:'+v[0]/v[1]*100+'%"></i></span><em>'+v[0]+'/'+v[1]+'</em></div>').join('')+'</div>'+(E.length?'<p style="margin:8px 0 0">Avoidable losses: '+E.map(([k,v])=>WHY[k].toLowerCase()+' ('+v+')').join(', ')+'.</p>':'')+'</div>';
}
async function openResult(id){
  const r=D.res.find(x=>x.id===id),a=await getAtt(id);if(!r||!a)return toast('The answers for that one aren’t on this device yet.');
  if(a.kind==='q'){for(const i of a.ids)if(!PARTS[i]){const p=await getAtt(i);if(!p)return toast('That practice set isn’t available.');PARTS[i]=p}
    X={kind:'q',id,k:a.k,ids:a.ids,tid:a.tid,title:a.title,a:a.a,hl:a.hl||{},fl:{},p:0,used:a.used,phase:'review',rec:r,marks:Object.assign({},...a.ids.map(i=>markPart(PARTS[i],a.a)))};renderTest()}
  else if(a.kind==='w'){X={...a,id,phase:'review',rec:r};renderWrite()}
  else{X={...a,id,phase:'review',rec:r};renderSpeak()}
}

/* ---------- Writing ---------- */
const taskOf=w=>w==='t1'?T1[X.t1]:T2[X.t2];
const CN={task:'Answering the task',cohesion:'Organization',words:'Vocabulary',grammar:'Grammar',fluency:'Coherence'};
function startWrite(o){
  X={kind:'w',k:'W',id:uid(),t1:o.t1||'',t2:o.t2||'',cur:o.t1?'t1':'t2',txt:{t1:'',t2:''},timed:!!o.timed,at:Date.now(),used:0,phase:'do',marks:{},mock:o.mock||null};
  const m=o.t1&&o.t2?60:o.t1?20:40;X.end=o.timed?Date.now()+m*60000:0;renderWrite();saveLive();
}
function taskHTML(w){const t=taskOf(w);return '<div class="psg"><h2>'+(w==='t1'?'Task 1':'Task 2')+'</h2>'+(w==='t1'?'<p>'+esc(t.prompt)+'</p><p>'+window.T1TAIL+'</p><p>Write at least 150 words.</p><div id="tfig"></div><p class="src">Invented data, for practice.</p>':'<p>Write about the following topic:</p><p><b>'+esc(t.q)+'</b></p><p><b>'+esc(t.ask)+'</b></p><p>Give reasons for your answer, and include any relevant examples from your own knowledge or experience.</p><p>Write at least 250 words.</p>')+'</div>'}
function wseg(){$('rsub').innerHTML=X.t1&&X.t2?'<div class="seg s-W" style="background:none;padding:0;max-width:420px">'+['t1','t2'].map(w=>'<button type="button" data-w="'+w+'" aria-pressed="'+(X.cur===w)+'">'+(w==='t1'?'Task 1 · 20 min':'Task 2 · 40 min')+'</button>').join('')+'</div>':''}
$('rsub').addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(b&&X&&X.kind==='w'){X.cur=b.dataset.w;X.phase==='do'?drawWrite():renderWrite()}});
function renderWrite(){
  openRun('W',X.t1&&X.t2?'Writing test':X.t1?'Writing Task 1':'Writing Task 2');$('rts').hidden=false;
  if(X.phase==='review')return drawWReview();
  $('rd').hidden=false;$('rd').textContent='Finish';onDone=askWrite;runClock(()=>finishWrite(true));drawWrite();
}
function drawWrite(){
  wseg();$('rb').innerHTML='<div class="split" style="--sp:'+P.split+'%"><div class="pw"><div class="pane" id="pA">'+taskHTML(X.cur)+'</div></div><button class="grip" id="grip" type="button" aria-label="Resize. Use the arrow keys"></button><div class="wr"><label class="sr" for="essay">Your answer</label><textarea id="essay" spellcheck="false" autocorrect="off" autocomplete="off" placeholder="Type your answer here"></textarea><div id="wc" class="sm soft"></div></div></div>';
  if(X.cur==='t1')figure($('tfig'),T1[X.t1].fig);const t=$('essay');t.value=X.txt[X.cur];wcount();t.oninput=()=>{X.txt[X.cur]=t.value;wcount();saveLive()};if(!coarse)t.focus();
}
function wcount(){const n=words(X.txt[X.cur]),m=X.cur==='t1'?150:250;$('wc').innerHTML='<b style="color:var(--ink)">'+n+' words</b>'+(n<m?' · '+(m-n)+' to the minimum':' · minimum reached')}
function askWrite(){
  const ws=['t1','t2'].filter(w=>X[w]),sh=ws.filter(w=>words(X.txt[w])<(w==='t1'?150:250));
  dlg('Finish writing?','<p>'+(sh.length?sh.map(w=>(w==='t1'?'Task 1':'Task 2')+' has '+words(X.txt[w])+' words').join(', ')+', which is under the minimum. Short answers lose marks.':'Have you checked spelling and that you answered every part of the question?')+'</p><div class="acts"><button class="btn" data-x="close">Keep writing</button><button class="btn pri" id="fin" type="button">'+(SAMPLE&&!X.mock?'Finish and mark':'Finish')+'</button></div>',()=>$('fin').onclick=()=>{$('dlg').close();finishWrite()});
}
const attW=x=>({kind:'w',k:'W',t1:x.t1,t2:x.t2,cur:x.cur,txt:x.txt,marks:x.marks,used:x.used,at:x.at});
function finishWrite(auto){
  if(!X||X.kind!=='w'||X.phase==='review')return;clearInterval(tick);if($('dlg').open)$('dlg').close();
  if(!words(X.txt.t1)&&!words(X.txt.t2)&&!X.mock){clearLive();X.phase='review';toast('Nothing was written, so nothing was saved.');return closeRun()}
  const r={id:X.id,at:Date.now(),k:'W',t:[X.t1,X.t2].filter(Boolean).join('+'),w1:words(X.txt.t1),w2:words(X.txt.t2),t1:null,t2:null,band:null,ms:X.used,timed:X.timed?1:0};if(X.mock)r.mock=X.mock.id;
  D.res.push(r);save('history');X.phase='review';X.rec=r;putAtt(X.id,attW(X));clearLive();if(auto)toast('Time is up. Your writing is saved.');
  if(X.mock)return mockNext();
  renderWrite();if(SAMPLE)runMarks();
}
const mBand=m=>m.c.reduce((a,c)=>a+c.band,0)/m.c.length;
async function runMarks(){
  if(!SAMPLE||mk)return;const me=X,box=()=>$('mst');mk=new AbortController();const sig=mk.signal,t0=Date.now();
  const tm=setInterval(()=>{const e=$('mtm');if(e)e.textContent=clock(Date.now()-t0)},1000);
  try{
    const todo=me.kind==='w'?['t2','t1'].filter(w=>me[w]&&words(me.txt[w])&&!me.marks[w]):['s'];
    for(const w of todo){
      if(box())box().innerHTML='<p><span class="spin"></span>Claude is marking '+(w==='s'?'your answers':w==='t1'?'Task 1':'Task 2')+'. This usually takes a minute or two. <span id="mtm">0:00</span></p><button class="btn" id="mstop" type="button">Stop</button>';if($('mstop'))$('mstop').onclick=()=>mk&&mk.abort();
      if(w==='s')me.mark=await markSpeaking(me.steps.filter(s=>s.a||s.part!=='Part 2').map(s=>({part:s.part,q:s.q,a:s.a,sec:s.sec})),sig);
      else me.marks[w]=await markWriting(w==='t1'?T1[me.t1]:T2[me.t2],w,me.txt[w],sig);
      const r=D.res.find(x=>x.id===me.id);
      if(r){r.up=Date.now();if(w==='s'){r.band=half(mBand(me.mark));putAtt(me.id,attS(me))}else{r[w]=mBand(me.marks[w]);r.band=bandW(r);putAtt(me.id,attW(me))}save('history')}
      if(w!=='s')me.cur=w;
    }
    mk=null;clearInterval(tm);if(X===me)me.kind==='w'?renderWrite():renderSpeak();
  }catch(e){mk=null;clearInterval(tm);if(box())box().innerHTML='<p>'+(aiErr(e)||'Stopped. Your work is saved.')+'</p><button class="btn pri" id="mgo" type="button">Mark it</button>';if($('mgo'))$('mgo').onclick=runMarks}
}
const bandW=r=>r.t1!=null&&r.t2!=null?half((r.t1+2*r.t2)/3):half(r.t1??r.t2);
// Outside Claude the app can't mark, so it hands over the marking request and keeps the band that comes back.
const handHTML=b=>'<p>This version can’t mark by itself. Copy your answer with the marking rules, paste it into Claude, then save the band here.</p><div class="acts" style="margin:0 0 16px"><button class="btn pri" id="hcp" type="button">Copy for marking</button><a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener">Open Claude</a></div><label for="hb"><b>Band Claude gave you</b></label><select class="fld" id="hb" style="display:block;width:150px;margin-top:6px"><option value="">Choose</option>'+[4,4.5,5,5.5,6,6.5,7,7.5,8,8.5,9].map(v=>'<option value="'+v+'"'+(v===b?' selected':'')+'>'+fmtB(v)+'</option>').join('')+'</select>';
function handWire(text,set,draw){if(!$('hcp'))return;$('hcp').onclick=()=>copy(text());$('hb').onchange=e=>{const r=D.res.find(x=>x.id===X.id);if(!r||!e.target.value)return;set(r,+e.target.value);r.up=Date.now();X.rec=r;save('history');draw();toast('Band saved.')}}
function markHTML(m,txt){
  const spots=[];m.fixes.forEach((f,i)=>{const j=txt.indexOf(f.quote);if(j>=0&&!spots.some(s=>j<s[1]&&j+f.quote.length>s[0]))spots.push([j,j+f.quote.length,i])});spots.sort((a,b)=>a[0]-b[0]);
  let o='',c=0;for(const [a,b,i] of spots){o+=esc(txt.slice(c,a))+'<mark data-fx="'+i+'" tabindex="0">'+esc(txt.slice(a,b))+'</mark>';c=b}o+=esc(txt.slice(c));
  return (m.first?'<h3 style="margin-top:0">Change this first</h3><p>'+esc(m.first)+'</p>':'')+'<div class="crit">'+m.c.map(c=>'<div><span class="bd">'+c.band+'</span><b style="font:600 17px var(--disp)">'+CN[c.k]+'</b><p>'+esc(c.why)+(c.next&&c.band<9?' <b>For a '+(c.band+1)+':</b> '+esc(c.next):'')+'</p></div>').join('')+'</div>'
   +(m.good.length?'<h3>What worked</h3><ul>'+m.good.map(g=>'<li>'+esc(g)+'</li>').join('')+'</ul>':'')
   +(m.facts&&m.facts.length?'<h3>Doesn’t match the figure</h3><ul>'+m.facts.map(g=>'<li>'+esc(g)+'</li>').join('')+'</ul>':'')
   +'<h3>Your answer</h3>'+(spots.length?'<p class="sm soft">Tap a highlight to see the fix.</p>':'')+'<div class="essay">'+o+'</div>'
   +(m.fixes.length?'<h3>Fixes</h3><ul class="fixl">'+m.fixes.map((f,i)=>'<li id="fx'+i+'"><s>'+esc(f.quote)+'</s> → <ins>'+esc(f.better)+'</ins>'+(f.why?'<br><span class="soft">'+esc(f.why)+'</span>':'')+'</li>').join('')+'</ul>':'')
   +(m.rewrite?'<h3>The weakest part, rewritten</h3><div class="essay">'+esc(m.rewrite)+'</div>':'');
}
const modelHTML=t=>t.model?'<details class="nt"><summary><span><b>Model answer</b><small>'+words(t.model.join(' '))+' words, written for this app</small></span></summary><div class="nb">'+t.model.map(p=>'<p>'+esc(p)+'</p>').join('')+'<h3>Why it works</h3><ul>'+t.notes.map(p=>'<li>'+esc(p)+'</li>').join('')+'</ul></div></details>':'';
const CAV='An estimate from Claude, not an official band. An examiner could land outside this range, so trust the reasons more than the number.';
function drawWReview(){
  wseg();const w=X.cur,m=X.marks[w],r=X.rec,todo=['t1','t2'].some(k=>X[k]&&words(X.txt[k])&&!X.marks[k]);
  $('rb').innerHTML='<div class="split" style="--sp:'+P.split+'%"><div class="pw"><div class="pane" id="pA">'+taskHTML(w)+'<div class="psg">'+modelHTML(taskOf(w))+'</div></div></div><button class="grip" id="grip" type="button" aria-label="Resize. Use the arrow keys"></button><div class="pane" id="pB"><div class="qg">'
   +(r.band!=null?'<div class="res"><span class="big">'+est('W',r.band)+'</span><b style="font:600 20px var(--disp)">Writing, estimated'+(X.t1&&X.t2&&r.t1!=null&&r.t2!=null?' (Task 2 counts double)':'')+'</b><span class="sm soft">'+CAV+(X.t1&&X.t2&&!(words(X.txt.t1)&&words(X.txt.t2))?' One task was left blank. In the real test that pulls the band down a lot.':'')+'</span></div>':'')
   +'<div id="mst">'+(SAMPLE?(todo?'<button class="btn pri" id="mgo" type="button">Mark it with Claude</button>':''):!m&&words(X.txt[w])?handHTML(r[w]):'')+'</div>'
   +(m?markHTML(m,X.txt[w]):'<h3>Your answer</h3><p class="sm soft">'+words(X.txt[w])+' words</p><div class="essay">'+esc(X.txt[w]||'(nothing written)')+'</div>')
   +'<div class="acts"><button class="btn" id="wag" type="button">Write it again</button><button class="btn" id="wcp" type="button">Copy my answer</button></div></div></div></div>';
  if(w==='t1')figure($('tfig'),T1[X.t1].fig);if($('mgo'))$('mgo').onclick=runMarks;handWire(()=>askWriting(taskOf(w),w,X.txt[w])+PLAIN('four',w==='t1'?'The overview and the weakest body paragraph':'The weakest body paragraph'),(r,b)=>{r[w]=b;r.band=bandW(r)},renderWrite);
  $('wag').onclick=()=>startWrite({t1:w==='t1'?X.t1:'',t2:w==='t2'?X.t2:'',timed:true});$('wcp').onclick=()=>copy(X.txt[w]);
}
const copy=t=>navigator.clipboard.writeText(t).then(()=>toast('Copied.')).catch(()=>toast('Couldn’t copy here. Select the text instead.'));
$('rb').addEventListener('click',e=>{const m=e.target.closest('mark[data-fx]');if(m){const f=$('fx'+m.dataset.fx);if(f){f.scrollIntoView({block:'center',behavior:'smooth'});f.animate?.([{background:'var(--hl)'},{background:'var(--surf)'}],1400)}}});

/* ---------- Speaking ---------- */
function startSpeak(o){
  const st=[],p1=(o.p1||[]).map(id=>window.SPK1.find(t=>t[0]===id)),c=o.p2&&window.SPK2.find(t=>t.id===o.p2);
  for(const t of p1)t[2].forEach((q,i)=>st.push({part:'Part 1',sub:t[1],q,au:t[0]+(i+1),a:'',sec:0}));
  if(c){st.push({part:'Part 2',card:c.id,q:c.t+' You should say: '+c.b.join('; ')+'; '+c.e,a:'',sec:0,ph:'prep',note:''});c.p3.forEach((q,i)=>st.push({part:'Part 3',q,au:c.id+'-'+(i+1),a:'',sec:0}))}
  X={kind:'s',k:'S',id:uid(),steps:st,i:0,at:Date.now(),used:0,phase:'do',full:!!(p1.length&&c),t:[...(o.p1||[]),o.p2].filter(Boolean).join('+')};renderSpeak();saveLive();
}
const attS=x=>({kind:'s',k:'S',steps:x.steps,mark:x.mark||null,full:x.full,t:x.t,used:x.used,at:x.at});
let spT=0,spOn=false;
function clip(id,then){stopSound();au.src='audio/s/'+id+'.mp3';au.volume=P.vol;au.playbackRate=1;au.onended=()=>{au.onended=null;then&&then()};au.play().catch(()=>{const b=$('sq');if(b)b.classList.add('pri');then&&then()})}
function renderSpeak(){
  openRun('S','Speaking');if(X.phase==='review')return drawSReview();
  const s=X.steps[X.i],card=s.card&&window.SPK2.find(t=>t.id===s.card);clearInterval(tick);spOn=false;spT=0;
  $('rd').hidden=false;$('rd').textContent=X.i<X.steps.length-1?'Next':'Finish';onDone=nextSpeak;
  $('rsub').innerHTML='<div class="au"><b style="font-family:var(--disp)">'+s.part+'</b><span class="soft" style="flex:1">'+esc(s.sub||'')+'</span><span class="sm soft">'+(X.i+1)+' of '+X.steps.length+'</span></div>';
  const talk='<div style="display:grid;gap:10px"><div class="au"><span class="ck" id="sst" style="display:inline-grid;align-items:center">0:00</span>'+(DICT?'<button class="btn pri" id="smic" type="button">'+mic+'<span>Speak</span></button>':'')+'<span class="sm soft" style="flex:1 1 200px">'+(DICT?'Speak and your words appear below.':'Answer out loud. To have it marked, put your words in the box. On a phone, use the keyboard’s microphone key. On Windows, press the Windows key and H.')+'</span></div><label class="sr" for="sans">Your answer</label><textarea id="sans" rows="'+(card?9:6)+'" placeholder="'+(DICT?'Your words will appear here':'Dictate or type your answer')+'">'+esc(s.a)+'</textarea><span id="spp" class="soft"></span></div>';
  let h='';
  if(card){const C='<div class="cue"><h3>'+esc(card.t)+'</h3>You should say:<ul>'+card.b.map(b=>'<li>'+esc(b)+'</li>').join('')+'</ul>'+esc(card.e)+'</div>';
    h=s.ph==='prep'?C+'<div class="au"><span class="timer" id="spc">1:00</span><span class="soft" style="flex:1 1 180px">One minute to prepare. Note four words, not sentences.</span></div><label class="sr" for="sno">Notes</label><textarea id="sno" rows="4" placeholder="Notes">'+esc(s.note)+'</textarea><button class="btn pri" id="sgo" type="button">Start talking</button>'
     :C+(s.note?'<p class="soft" style="white-space:pre-wrap;margin:0">'+esc(s.note)+'</p>':'')+talk}
  else h='<div class="au"><button class="btn" id="sq" type="button">'+spk+'Hear the question</button><button class="lk" id="ssh" type="button">'+(P.showq?'Hide the text':'Show the text')+'</button></div><p class="st" id="sqt" style="font:600 23px/1.35 var(--disp);margin:0"'+(P.showq?'':' hidden')+'>'+esc(s.q)+'</p>'+talk;
  $('rb').innerHTML='<div class="pane"><div class="solo" style="display:grid;gap:18px">'+h+'</div></div>';
  const cnt=()=>{clearInterval(tick);let l=Date.now();tick=setInterval(()=>{const n=Date.now();spT+=n-l;X.used+=n-l;l=n;if($('sst'))$('sst').textContent=clock(spT);if(card&&spT>=120000&&!s.over){s.over=1;clip('stop2');toast('That’s two minutes. Finish your sentence.')}},500)};
  if($('sans'))$('sans').oninput=e=>{s.a=e.target.value;saveLive()};
  if($('sq')){$('sq').onclick=()=>clip(s.au,cnt);$('ssh').onclick=()=>{P.showq=!P.showq;savePrefs();$('sqt').hidden=!P.showq;$('ssh').textContent=P.showq?'Hide the text':'Show the text'};
    if(s.part==='Part 3'&&X.steps[X.i-1]&&X.steps[X.i-1].part==='Part 2')clip('intro3',()=>clip(s.au,cnt));else clip(s.au,cnt)}
  if(s.ph==='prep'){let e=0;const run=()=>{e=Date.now()+60000;clearInterval(tick);tick=setInterval(()=>{const l=e-Date.now();if($('spc'))$('spc').textContent=clock(l);if(l<=0)go()},250)};const go=()=>{clearInterval(tick);s.ph='talk';renderSpeak();clip('start2',()=>{})};$('sno').oninput=e=>{s.note=e.target.value;saveLive()};$('sgo').onclick=go;clip('intro2',run)}
  else if(card)cnt();
  if($('smic'))$('smic').onclick=()=>{if(spOn){DICT.stop();return}stopSound0();DICT.start().catch(e=>{if(e&&e.code==='not_granted'){DICT=null;toast('Dictation is off. Type or use your keyboard’s microphone.');renderSpeak()}else if(e&&e.code!=='stopped')toast('The microphone didn’t start. Try again.')})};
}
const stopSound0=()=>{au.pause()};
function wireDict(){
  DICT.onFinal(({text})=>{const t=$('sans');if(!t||!X||X.kind!=='s')return;t.value=(t.value?t.value:'')+(t.value?text:text.trimStart());X.steps[X.i].a=t.value;if($('spp'))$('spp').textContent='';saveLive()});
  DICT.onPartial(({text})=>{if($('spp'))$('spp').textContent=text});
  DICT.onState(({state})=>{spOn=state==='listening'||state==='starting';const b=$('smic');if(b){b.querySelector('span').textContent=spOn?'Stop':'Speak';b.classList.toggle('pri',!spOn)}});
}
async function nextSpeak(){
  if(DICT&&spOn)try{await DICT.stop()}catch(e){}
  if(!X||X.kind!=='s')return;const s=X.steps[X.i];if(s.ph==='prep'){$('sgo').click();return}
  s.sec=Math.round(spT/1000);stopSound();clearInterval(tick);
  if(X.i<X.steps.length-1){X.i++;saveLive();return renderSpeak()}
  const n=words(X.steps.map(s=>s.a).join(' ')),r={id:X.id,at:Date.now(),k:'S',t:X.t,band:null,ms:X.used,w:n,full:X.full?1:0};
  D.res.push(r);save('history');X.phase='review';X.rec=r;putAtt(X.id,attS(X));clearLive();renderSpeak();if(SAMPLE&&n>=60)runMarks();
}
function drawSReview(){
  const n=words(X.steps.map(s=>s.a).join(' ')),m=X.mark,r=X.rec;$('rsub').innerHTML='';$('rd').hidden=true;$('rc').hidden=true;
  const all=X.steps.filter(s=>s.a).map(s=>s.a).join('\n\n');
  $('rb').innerHTML='<div class="pane" id="pB"><div class="qg">'+(r.band!=null?'<div class="res"><span class="big">'+est('S',r.band)+'</span><b style="font:600 20px var(--disp)">Speaking, estimated without pronunciation</b><span class="sm soft">'+CAV+' Claude read your words and couldn’t hear you, so pauses and pronunciation aren’t counted.</span></div>':'<h2 style="margin-bottom:8px">Done</h2>')
   +'<div id="mst">'+(m?'':n<60?'<p>There isn’t enough text to mark ('+n+' words). Next time, dictate your answers into the box, and Claude can mark them.</p>':SAMPLE?'<button class="btn pri" id="mgo" type="button">Mark it with Claude</button>':handHTML(r.band))+'</div>'
   +(m?markHTML(m,all):'')+'<h3>Judge these yourself</h3><ul class="chk"><li>I kept talking without long gaps</li><li>I didn’t fall back on “ano”, “um” or “like”</li><li>My voice went up and down, and I stressed the important words</li><li>Someone from another country would have understood every word</li></ul>'
   +'<h3>Question by question</h3>'+X.steps.map(s=>'<div class="lkc"><b>'+s.part+': '+esc(s.card?window.SPK2.find(t=>t.id===s.card).t:s.q)+'</b><span>'+esc(s.a||'(no text)')+'</span><em>'+(s.sec?s.sec+' seconds. ':'')+(s.part==='Part 1'?'Aim for 15 to 30.':s.part==='Part 2'?'Aim for 90 to 120.':'Aim for 30 to 60.')+'</em></div>').join('')
   +'<div class="acts"><button class="btn" id="sag" type="button">Try these questions again</button></div></div></div>';
  if($('mgo'))$('mgo').onclick=runMarks;handWire(()=>askSpeaking(X.steps.filter(s=>s.a||s.part!=='Part 2'))+PLAIN('three','The weakest answer'),(r,b)=>{r.band=b},renderSpeak);$('sag').onclick=()=>{const id=X.t.split('+');startSpeak({p1:id.filter(i=>window.SPK1.some(t=>t[0]===i)&&X.steps.some(s=>s.part==='Part 1')),p2:id.find(i=>X.steps.some(s=>s.card===i))})};
}

/* ---------- a full mock ---------- */
function startMock(){
  const least=k=>{const l=Object.values(TESTS).filter(t=>t.k===k);return l.slice().sort((a,b)=>D.res.filter(r=>r.t===a.id).length-D.res.filter(r=>r.t===b.id).length||(a.id<b.id?1:-1))[0].id};
  const m={id:uid(),i:0,L:least('L'),R:least('R'),ids:[]};mockStep(m);
}
function mockStep(m){
  const t=TESTS[m[['L','R'][m.i]]];
  if(m.i<2)startTest({ids:t.parts.map(p=>p.id),tid:t.id,timed:true,mock:m});else{const [a,b]=pickTasks();startWrite({t1:a,t2:b,timed:true,mock:m})}
}
function mockNext(){
  const m=X.mock;m.ids.push(X.id);m.i++;
  if(m.i<3){const n=['','Reading','Writing'][m.i];openRun(m.i===1?'R':'W','Full mock');$('rb').innerHTML='<div class="pane"><div class="solo dr"><h2 style="font-size:34px">'+n+' is next</h2><p>60 minutes. In the real test there is no break here. Results come at the end.</p><button class="btn pri" id="mn" type="button">Start '+n+'</button></div></div>';X={kind:'m',phase:'review',mock:m};$('mn').onclick=()=>mockStep(m);return}
  X=null;$('run').hidden=true;$('app').inert=false;render();
  const rs=m.ids.map(id=>D.res.find(r=>r.id===id)).filter(Boolean);
  dlg('Full mock finished','<div class="rows">'+rs.map(r=>'<button class="row" type="button" data-res="'+r.id+'"><span class="g"><b>'+SK[r.k]+'</b><small>'+(r.k==='W'?r.w1+r.w2?'Open it to have it marked':'Nothing written':r.ok+' of '+r.n)+'</small></span><span class="e">'+est(r.k,r.band)+'</span></button>').join('')+'</div><p class="soft">Add a Speaking test today or tomorrow to complete the picture.</p>');
}
function pickTasks(){const c=id=>D.res.filter(r=>r.k==='W'&&String(r.t).split('+').includes(id)).length,p=l=>l.slice().sort((a,b)=>c(a.id)-c(b.id))[0].id;return [p(window.TASK1),p(window.TASK2)]}

/* ---------- cards ---------- */
function startCards(cs,label,k){if(!cs.length)return toast('No cards there yet.');X={kind:'c',k:k||'T',ids:shuffle(cs).map(c=>c.id),i:0,ok:0,miss:[],t0:Date.now(),label,ph:'ask',phase:'do',ms:[]};openRun(X.k,label);drawCard()}
const fixS=(s,f)=>{const m=s.match(/^(.*?)\[(.+?)\](.*)$/);return f?m[1]+f+m[3]:esc(m[1])+'<u>'+esc(m[2])+'</u>'+esc(m[3])};
function drawCard(){
  const c=CARD[X.ids[X.i]],r=c.r;X.ph='ask';X.cs=Date.now();X.ord=null;let q='',a='';
  if(c.k==='tf'){q='<div>'+esc(r[1])+'</div><div class="st">'+esc(r[2])+'</div>';a='<div class="pk t3">'+[['T','True'],['F','False'],['N','Not Given']].map(o=>'<button class="btn" type="button" data-a="'+o[0]+'">'+o[1]+'</button>').join('')+'</div>'}
  else if(c.k==='pick'){X.ord=shuffle(r[2].map((_,i)=>i));q='<div class="st">'+esc(r[1])+'</div>';a='<div class="pk">'+X.ord.map(i=>'<button class="btn" type="button" data-a="'+i+'">'+esc(r[2][i])+'</button>').join('')+'</div>'}
  else{
    if(c.k==='fix')q='<div class="sm soft">Correct the underlined part.</div><div class="st">'+fixS(r[1])+'</div>';
    else q='<div class="au"><button class="btn" id="cs" type="button">'+spk+'Play</button><span>'+(c.k==='spell'?'Type the word you hear: '+esc(r[2])+'.':esc(r[2]))+'</span></div>';
    a='<form class="ansr" id="cf" autocomplete="off"><label class="sr" for="ca">Your answer</label><input id="ca"'+TA+'enterkeyhint="go" placeholder="'+(c.k==='fix'?'the right words':'type it')+'"><button class="btn pri" id="cb" type="submit">Check</button></form>'}
  $('rb').innerHTML='<div class="pane"><div class="dr"><div class="meter"><i style="width:'+X.i/X.ids.length*100+'%"></i></div><div class="cd" id="cd">'+q+'</div>'+a+'<div id="cx" style="width:100%"></div></div></div>';
  $('rsub').innerHTML='';$('rn').innerHTML='';$('rt').textContent=X.label+' · '+(X.i+1)+' of '+X.ids.length;
  if($('cf')){$('cf').onsubmit=e=>{e.preventDefault();typed(c)};$('ca').focus({preventScroll:true})}
  if($('cs')){const pl=()=>{au.src='audio/c/'+c.id+'.mp3';au.volume=P.vol;au.playbackRate=1;au.play().catch(e=>{if(!/NotAllowed|Abort/.test(e.name))toast(NOSND)});if($('ca'))$('ca').focus({preventScroll:true})};$('cs').onclick=pl;$('cs').onpointerdown=e=>e.preventDefault();pl()}
}
$('rb').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&X&&X.kind==='c'&&X.ph==='ask')picked(CARD[X.ids[X.i]],b)});
document.addEventListener('keydown',e=>{if(!X||X.kind!=='c'||$('dlg').open)return;if(X.ph==='ask'&&/^[1-4]$/.test(e.key)&&!$('cf')){const b=$$('#rb [data-a]')[+e.key-1];if(b)b.click()}else if(X.ph!=='ask'&&e.key==='Enter'&&!$('cf')&&$('cn')&&document.activeElement!==$('cn')){e.preventDefault();$('cn').click()}});
function score(c,ok,you){const dt=Math.min(Date.now()-X.cs,30000);record(c,ok,dt);if(ok){X.ok++;X.ms.push(dt)}else X.miss.push({id:c.id,t:you})}
function picked(c,b){
  const v=b.dataset.a,right=String(c.k==='tf'?c.r[3]:c.r[3]),ok=v===right;score(c,ok,b.textContent);
  $$('#rb [data-a]').forEach(x=>{x.disabled=true;x.style.opacity=1;if(x.dataset.a===right){x.style.background='var(--okb)';x.style.borderColor='var(--ok)'}else if(x===b){x.style.background='var(--nob)';x.style.borderColor='var(--no)'}});after(c,ok);
}
function typed(c){
  const v=$('ca').value,r=c.r;
  if(X.ph==='miss'){if(c.k==='spell'&&norm(v)!==norm(r[1])){$('ca').select();return}return nextCard()}
  if(X.ph==='ok')return nextCard();if(!norm(v))return;
  const key=c.k==='spell'?[r[1]]:c.k==='num'?r[3]:r[2],full=c.k==='fix'&&key.some(k=>norm(fixS(r[1],k))===norm(v)),ok=full||(c.k==='fix'||c.k==='spell'?key.some(k=>norm(k)===norm(v)):judge(v,key).ok);
  score(c,ok,v);after(c,ok,v);
}
function after(c,ok,you){
  X.ph=ok?'ok':'miss';const r=c.r,why=c.k==='tf'?r[4]:c.k==='pick'?r[4]:c.k==='fix'?r[3]:'',ans=c.k==='spell'?r[1]:c.k==='num'?r[3][0]:c.k==='fix'?r[2][0]:'';
  $('cd').classList.toggle('no',!ok);const again=!ok&&c.k==='spell';
  $('cx').innerHTML='<div class="fb '+(ok?'y':'n')+'" style="text-align:left"><b>'+(ok?'Right':'Not quite')+(ans&&!ok?': '+esc(ans):'')+'</b>'+(why?'<p>'+esc(why)+'</p>':'')+(c.k==='fix'?'<p>'+esc(fixS(r[1],r[2][0]))+'</p>':'')+(c.k==='num'&&!ok?'<p>“'+esc(r[1])+'”</p>':'')+'</div>'+(again?'<p class="soft">Type it correctly to go on.</p>':'')+($('ca')?'':'<button class="btn pri" id="cn" type="button" style="width:100%;margin-top:6px">Next</button>');
  if($('ca')){$('ca').value='';$('ca').placeholder=again?r[1]:'';if(!again)$('cb').textContent='Next';$('ca').focus({preventScroll:true})}else{$('cn').onclick=nextCard;if(!coarse)$('cn').focus({preventScroll:true})}
}
function nextCard(){X.i++;if(X.i<X.ids.length)drawCard();else endCards()}
function endCards(){
  const r={id:uid(),at:Date.now(),n:X.ids.length,ok:X.ok,ms:X.ms.length?Math.round(X.ms.reduce((a,b)=>a+b,0)/X.ms.length):0,lab:X.label};D.runs.push(r);save('history');X.phase='review';
  const w=X.miss,lab=X.label,k=X.k;$('rt').textContent=lab;
  $('rb').innerHTML='<div class="pane"><div class="dr"><div class="res" style="justify-items:center;margin:0"><span class="big">'+r.ok+' / '+r.n+'</span><span class="soft">'+(w.length?'Misses come back first next time.':'A clean run.')+'</span></div><div class="tiles">'+w.map(m=>{const c=CARD[m.id],r=c.r;return '<div class="fb n"><b>'+esc(c.k==='spell'?r[1]:c.k==='num'?r[3][0]+' · “'+r[1]+'”':c.k==='fix'?fixS(r[1],r[2][0]):c.k==='tf'?r[2]:r[1])+'</b><p>'+esc(c.k==='tf'?({T:'True',F:'False',N:'Not Given'})[r[3]]+'. '+r[4]:c.k==='fix'?r[3]:c.k==='pick'?r[2][r[3]]+(/[.!?]$/.test(r[2][r[3]])?' ':'. ')+r[4]:'You: '+(m.t||'(blank)'))+'</p></div>'}).join('')+'</div>'+(w.length?'<button class="btn pri" id="cm" type="button" style="width:100%">Retry the misses</button>':'')+'<button class="btn" id="cz" type="button" style="width:100%">Done</button></div></div>';
  if($('cm'))$('cm').onclick=()=>startCards(w.map(m=>CARD[m.id]),lab,k);$('cz').onclick=closeRun;
}
