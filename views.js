// The five views, settings, and start-up.
'use strict';
let V='home';
const VIEWS={},go=v=>{if(!VIEWS[v])v='home';V=v;render();if(location.hash.slice(1)!==v)location.hash=v;$('main').scrollTop=0};
let toastT=0;function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),3200)}
function dlg(title,html,after){$('dt').textContent=title;$('dbody').innerHTML=html;const d=$('dlg');if(!d.open)d.showModal();d.scrollTop=0;after&&after()}
$('dx').onclick=()=>$('dlg').close();
$('dlg').addEventListener('click',e=>{if(e.target===$('dlg')||e.target.closest('[data-x=close]'))$('dlg').close()});
const lab=r=>r.k==='W'?(r.t1!=null&&r.t2!=null||String(r.t).includes('+')?'Writing test':String(r.t).startsWith('t1')?'Task 1':'Task 2'):r.k==='S'?(r.full?'Speaking test':'Speaking practice'):(TESTS[r.t]?TESTS[r.t].title:PARTS[r.t]?PARTS[r.t].title:(D.sets.find(s=>s.id===r.t)||{}).title||SK[r.k]);
const lastOf=(k,t)=>{for(let i=D.res.length-1;i>=0;i--){const r=D.res[i];if(r.k===k&&(r.t===t||(k!=='L'&&k!=='R'&&String(r.t).split('+').includes(t))))return r}return null};
const okB=(b,m)=>b==null?'':b>=m?'ok':'no';

/* ---------- Home ---------- */
const penSVG=(k,W,H,x,b)=>{const c='var(--'+k+')',y0=9,h=H-20,cone=h*.95,e=b==null?x:x-cone,m=y0+h/2;
  const body='<path d="M0 '+y0+'H'+e+'V'+(y0+h)+'H0z" fill="'+c+'"/><path d="M0 '+y0+'H'+e+'v'+h*.27+'H0z" fill="#fff" opacity=".24"/><path d="M0 '+(y0+h*.73)+'H'+e+'v'+h*.27+'H0z" fill="#000" opacity=".17"/>';
  const cap='<path d="M0 '+y0+'h12v'+h+'H0z" fill="#f29bb0"/><path d="M12 '+y0+'h18v'+h+'H12z" fill="#b4b7c0"/><path d="M16 '+y0+'v'+h+'M21 '+y0+'v'+h+'M26 '+y0+'v'+h+'" stroke="#7d808c" stroke-width="1.5"/>';
  const s=h/6,tip=b==null?'<path d="M'+e+' '+y0+'h5v'+h+'h-5z" fill="#e9c48f"/><circle cx="'+(e+2.5)+'" cy="'+m+'" r="3.5" fill="'+c+'"/>':
   '<path d="M'+(e-1)+' '+y0+'L'+x+' '+m+' '+(e-1)+' '+(y0+h)+'z" fill="#ecc994"/><path d="M'+(e-1)+' '+(y0+h*.73)+'L'+(e-1)+' '+(y0+h)+' '+x+' '+m+'z" fill="#cfa468"/><path d="M'+(e-1)+' '+y0+'q9 '+s+' 0 '+2*s+'q11 '+s+' 0 '+2*s+'q9 '+s+' 0 '+2*s+'z" fill="'+c+'"/><path d="M'+(x-cone*.34)+' '+(m-h*.17)+'L'+x+' '+m+' '+(x-cone*.34)+' '+(m+h*.17)+'z" fill="'+c+'"/>';
  return '<svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><path d="M0 '+(y0+h)+'H'+e+(b==null?'':'L'+x+' '+(m+7))+'l-6 7H0z" fill="var(--ink)" opacity=".09"/>'+body+tip+cap+'<text x="42" y="'+(m+6)+'" font-size="19" font-weight="700" fill="var(--on'+k+')">'+SK[k]+'</text><text x="'+(W-14)+'" y="'+(m+7)+'" text-anchor="end" font-size="'+(b==null?15:AI(k)?18:22)+'" font-weight="'+(b==null?600:800)+'" fill="'+(b==null?'var(--soft)':'var(--ink)')+'">'+(b==null?'not tried':est(k,b))+'</text></svg>'};
function drawPens(){
  const box=$('pens');if(!box)return;const W=box.clientWidth,H=innerWidth>=900?70:54,x0=162,x1=W-(W<520?74:92),X4=b=>x0+(Math.max(4,Math.min(9,b))-4)/5*(x1-x0),lv=levels();
  box.innerHTML='<div class="goal" style="left:'+X4(D.set.goal)+'px"><b>Goal '+fmtB(D.set.goal)+'</b></div>'+Object.keys(SK).map(k=>{const l=lv[k];return '<button type="button" class="pen" data-sk="'+k+'" aria-label="'+SK[k]+', '+(l?'estimated band '+est(k,l.b)+(l.rough?', rough':''):'not tried yet')+'">'+penSVG(k,W,H,l?Math.max(X4(l.b),x0+6):x0,l?l.b:null)+'</button>'}).join('')+'<div class="scale" aria-hidden="true">'+[5,6,7,8,9].map(b=>'<span style="left:'+X4(b)+'px">'+b+'</span>').join('')+'</div>';
}
function nextStep(){
  const l=live(),lv=levels(),B=(t,p,b,g,k)=>({t,p,b,g,k}),big=innerWidth<900?' Easier on your laptop, like the real test.':'',dl=daysLeft();
  if(l&&l.phase!=='review'){const t=l.kind==='q'?l.title:l.kind==='w'?'Writing':'Speaking';return B('Pick up where you left off',t+', started '+day(l.at)+'.'+(l.timed&&l.end&&l.end<Date.now()?' Its time has run out, but your answers are saved.':''),'Resume','resume',l.k)}
  if(dl===0)return B('Today is the day','Eat first, bring the ID you booked with, and leave early. You know what’s coming.','Test day notes','notes:n-day','T');
  if(dl<0&&dl>-15)return B('You’ve taken the test','Rest. Results usually come in 1 to 5 days. If you want another go, set a new date.','Set a new date','set','T');
  if(!D.set.seen&&!D.res.length)return B('Start with one minute of reading','You’ve never taken the test, so see its shape first: what each section wants and how it’s scored.','Show me the test','notes:n-minute','T');
  if(!lv.R)return B('Reading test 1','Three passages, 40 questions, 60 minutes. It shows where you really are.'+big,'Start the clock','test:R1','R');
  if(!lv.L)return B('Listening test 1','Four recordings, about 20 minutes, each played once. Get your headphones.','Start','test:L1','L');
  const ago=(r,d)=>Date.now()-r.at<d*864e5,since=(k,d)=>D.res.some(r=>r.k===k&&ago(r,d)),un=D.res.filter(r=>r.k==='W'&&r.band==null&&r.w1+r.w2>0&&ago(r,6)).pop();
  if(un)return B('Get your writing marked','It’s saved. '+(SAMPLE?'Claude takes a minute or two.':'Copy it into Claude, then save the band here.'),'Open it','res:'+un.id,'W');
  if(!D.res.some(r=>r.k==='W'))return B('Your first Writing test','A report and an essay in 60 minutes, then marked against the four criteria.'+big,'Start writing','write','W');
  if(!D.res.some(r=>r.k==='S'))return B('Your first Speaking test','An interview in three parts, about 12 minutes. Find a quiet room.','Start talking','speak','S');
  const mocked=D.res.some(r=>r.mock&&r.k==='W'),w=weak().length+dueCards().length;
  if(dl>0&&dl<=7)return B('Test week','Two or three short warm-ups at most, and nothing new. Check your ID and the address.','Test day notes','notes:n-day','T');
  if(!mocked&&dl>0&&dl<=21)return B('Your full mock','Listening, Reading and Writing in one sitting, about 2 hours and 20 minutes. One is enough.'+big,'Start','mock','T');
  // One Writing answer a week is the only thing the app asks for. Everything after it is optional.
  if(!since('W',6)){const [a,b]=pickTasks();return D.res.filter(r=>r.k==='W').length%3!==2?B('Write one essay','One a week is enough. '+T2[b].kind+': '+T2[b].q,'Start, 40 minutes','w2:'+b,'W'):B('Write one report','One answer a week is enough. '+T1[a].kind+': '+T1[a].title.toLowerCase()+'.','Start, 20 minutes','w1:'+a,'W')}
  if(w>=12&&!D.runs.some(r=>ago(r,5)))return B(w+' cards to go over','Ones you missed, and ones due again. About five minutes.','Start','cards:weak','T');
  const k=['L','R','S'].filter(k=>lv[k]&&lv[k].b<D.set.goal+(k==='S'?0:.5)&&!since(k,6)).sort((a,b)=>lv[a].b-lv[b].b)[0];
  if(!k)return B('That’s enough for this week','Your writing is done and nothing else is pressing. Rest, or run a few cards if you feel like it.','Quick card run','cards:all','T');
  if(k==='S')return B('Another Speaking test','This week’s writing is done. New questions each time, about 12 minutes.','Start talking','speak','S');
  if(SAMPLE)return B('A short '+SK[k]+' set','This week’s writing is done. '+(mocked?'':'Test 2 is saved for your full mock, so ')+'Claude can write a set on what you miss most.','Open '+SK[k],'skill:'+k,k);
  if(!mocked)return B('Official '+SK[k]+' practice','This week’s writing is done. Test 2 is saved for your full mock, so use the free official samples.','Open the links','notes:n-links',k);
  const o=Object.values(TESTS).filter(t=>t.k===k).sort((a,b)=>(lastOf(k,a.id)||{at:0}).at-(lastOf(k,b.id)||{at:0}).at)[0];
  return B(o.title+(lastOf(k,o.id)?', again':''),'This week’s writing is done. '+SK[k]+' has the most room to grow.','Start','test:'+o.id,k);
}
VIEWS.home=()=>{
  const lv=levels(),done=Object.values(lv).filter(Boolean),ov=done.length===4?overall(Object.values(lv).map(l=>l.b)):null,low=Object.entries(lv).filter(([k,l])=>l&&l.b+(AI(k)?.5:0)<D.set.min).map(([k])=>SK[k]),dl=daysLeft();
  const h=ov!=null?(ov>=D.set.goal&&!low.length?'You’re at your goal':'You’re at about '+fmtB(ov)):done.length?done.length+' of 4 sections measured':'Let’s find your level';
  const s=ov!=null?(low.length?low.join(' and ')+' '+(low.length>1?'are':'is')+' under your '+fmtB(D.set.min)+' minimum.':'Estimated overall '+fmtB(ov)+'. Keep every section at '+fmtB(D.set.min)+' or higher.'):'Each pencil gets sharpened when you try that section. The dashed line is your goal.';
  const n=nextStep(),w=weak().length,d=dueCards().length;
  $('view').innerHTML='<div class="home"><div><h1>'+h+'</h1><p class="sub">'+s+'</p></div><div class="pens" id="pens"></div><div class="hg"><section class="next s-'+n.k+'"><h2>'+esc(n.t)+'</h2><p>'+esc(n.p)+'</p><button class="btn" type="button" data-go="'+n.g+'">'+esc(n.b)+'</button></section>'
   +'<section class="box"><div class="rows">'
   +'<button class="row" type="button" data-go="'+(w+d?'cards:weak':'cards:all')+'"><span class="g"><b>'+(w+d?'Go over your cards':'Quick card run')+'</b><small>'+(w+d?[w?w+' missed':'',d?d+' due again':''].filter(Boolean).join(', '):'20 mixed cards, five minutes')+'</small></span><span class="e">→</span></button>'
   +'<button class="row" type="button" data-go="mock"><span class="g"><b>Full mock</b><small>Listening, Reading and Writing, about 2 h 20 min</small></span><span class="e">→</span></button>'
   +'<button class="row" type="button" data-go="set"><span class="g"><b>'+(dl==null?'Set your test date':dl>1?dl+' days to your test':dl===1?'Your test is tomorrow':dl===0?'Your test is today':'Your test date has passed')+'</b><small>'+(dl==null?'And your goal and schools':new Date(D.set.date+'T12:00').toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'}))+'</small></span><span class="e">→</span></button></div></section></div>'
   +(D.set.schools.length?'<details class="nt" id="schs"><summary><span><b>What your schools ask for</b><small>'+D.set.schools.length+' on your list</small></span></summary><div class="rows nb">'+D.set.schools.map(x=>'<div class="row"><span class="g"><b>'+esc(x.n)+'</b><small>'+esc(x.t||'')+'</small></span><span class="e">'+(x.o?fmtB(x.o)+(x.m?'<br><span class="sm soft" style="font-weight:600">each '+fmtB(x.m)+'</span>':''):'–')+'</span></div>').join('')+'</div></details>':'')+'</div>';
  drawPens();
};

/* ---------- Practice ---------- */
const doneTag=r=>r?'<span class="e">'+(r.k==='L'||r.k==='R'?r.ok+'/'+r.n:r.band!=null?est(r.k,r.band):'done')+'</span>':'<span class="e soft">→</span>';
VIEWS.practice=()=>{
  const k=P.sk;let h='';
  if(k==='L'||k==='R'){
    h=Object.values(TESTS).filter(t=>t.k===k).map(t=>{const r=lastOf(k,t.id);return '<section class="test"><header><div><h2>'+t.title+'</h2><p>40 questions · '+(k==='R'?'60 minutes':Math.round(t.parts.reduce((a,p)=>a+window.AUDIO[p.id].dur,0)/60)+' minutes, plays once')+(r?' · last '+r.ok+'/40, band '+fmtB(r.band):t.id.endsWith('2')?' · keep it for your full mock':'')+'</p></div><button class="btn sk" type="button" data-go="test:'+t.id+'">Start</button></header><div class="rows">'+t.parts.map(p=>'<button class="row" type="button" data-go="part:'+p.id+'"><span class="g"><b>'+esc(p.title)+'</b><small>'+(k==='R'?'Passage ':'Part ')+p.n+' · '+esc(k==='R'?p.level:p.kind)+'</small></span>'+doneTag(lastOf(k,p.id))+'</button>').join('')+'</div></section>'}).join('');
    const w=weakTypes(k),T=k==='R'?[['auto','What I miss most'+(w[0]?' ('+TYPE[w[0]]+')':'')],['tfng','True / False / Not Given'],['headings','Matching headings'],['gap','Filling gaps'],['mc','Multiple choice']]:[['p1','Part 1: phone call'],['p4','Part 4: lecture']];
    const mine=D.sets.filter(s=>s.k===k).slice().reverse();
    h+='<section class="test w"><header><div><h2>New set from Claude</h2><p>When you’ve used up the tests, or want more of one question type</p></div></header>'+(SAMPLE?'<div class="gen"><label for="gt">Focus</label><select class="fld" id="gt">'+T.map(t=>'<option value="'+t[0]+'">'+t[1]+'</option>').join('')+'</select><label for="gp">Topic, if you want one</label><input class="fld" id="gp" maxlength="80" placeholder="Bridges, sleep, coral reefs"><button class="btn sk" type="button" id="gb">Write a new set</button><div id="gs" class="sm" role="status"></div></div>':'<p class="soft">This works only in the version that runs inside Claude.</p>')+(mine.length?'<div class="rows" style="margin-top:8px">'+mine.map(s=>'<button class="row" type="button" data-go="set:'+s.id+'"><span class="g"><b>'+esc(s.title)+'</b><small>'+s.n+' questions · '+day(s.at)+'</small></span>'+doneTag(lastOf(k,s.id))+'</button>').join('')+'</div>':'')+'</section>';
  }else if(k==='W'){
    h='<section class="test" style="grid-column:1/-1"><header><div><h2>Writing test</h2><p>Task 1 and Task 2 together, 60 minutes, then marked</p></div><button class="btn sk" type="button" data-go="write">Start</button></header></section>'
     +'<section><h2 style="font-size:22px;margin:0 0 10px">Task 1 <span class="soft sm">20 minutes, 150 words</span></h2><div class="tw">'+window.TASK1.map(t=>{const r=lastOf('W',t.id);return '<button class="tc" type="button" data-go="w1:'+t.id+'"><span class="th">'+thumb(t)+'</span><b>'+esc(t.title)+'</b><small>'+esc(t.kind)+(r?' · '+(r.t1!=null?'band '+est('W',half(r.t1)):'done'):'')+(t.model?' · model answer':'')+'</small></button>'}).join('')+'</div></section>'
     +'<section class="test"><header><div><h2>Task 2</h2><p>40 minutes, 250 words</p></div></header><div class="rows">'+window.TASK2.map(t=>{const r=lastOf('W',t.id);return '<button class="row" type="button" data-go="w2:'+t.id+'"><span class="g"><b style="font-weight:500">'+esc(t.q)+'</b><small>'+esc(t.kind)+(t.model?' · model answer':'')+'</small></span><span class="e'+(r?'':' soft')+'">'+(r?(r.t2!=null?est('W',half(r.t2)):'done'):'→')+'</span></button>'}).join('')+'</div></section>';
  }else{
    h='<section class="test" style="grid-column:1/-1"><header><div><h2>Speaking test</h2><p>All three parts, about 12 minutes. The examiner’s questions are spoken.</p></div><button class="btn sk" type="button" data-go="speak">Start</button></header><p class="sm soft" style="margin:4px 0 0">'+(DICT?'Press Speak and your words are written down, so Claude can mark them.':'To have it marked, dictate into the text box: the microphone key on a phone keyboard, or the Windows key and H on Windows. Or just answer out loud.')+'</p></section>'
     +'<section class="test"><header><div><h2>Topic cards</h2><p>Part 2 and the Part 3 discussion, about 8 minutes</p></div></header><div class="rows">'+window.SPK2.map(t=>'<button class="row" type="button" data-go="s2:'+t.id+'"><span class="g"><b style="font-weight:500">'+esc(t.t)+'</b></span>'+doneTag(lastOf('S',t.id))+'</button>').join('')+'</div></section>'
     +'<section class="test"><header><div><h2>Part 1 questions</h2><p>Short, about you, 2 minutes each</p></div></header><div class="rows">'+window.SPK1.map(t=>'<button class="row" type="button" data-go="s1:'+t[0]+'"><span class="g"><b style="font-weight:500">'+esc(t[1])+'</b><small>'+esc(t[2][0])+'</small></span>'+doneTag(lastOf('S',t[0]))+'</button>').join('')+'</div></section>';
  }
  $('view').innerHTML='<div class="pt"><h1>Practice</h1><button class="lk" type="button" data-go="notes:'+({L:'n-listen',R:'n-read',W:'n-write2',S:'n-speak'})[k]+'" style="margin:0;--sc:var(--'+k+')">How it works</button></div><div class="seg wide">'+Object.keys(SK).map(x=>'<button type="button" class="s-'+x+'" data-sk="'+x+'" aria-pressed="'+(x===k)+'">'+SK[x]+'</button>').join('')+'</div><div class="grid2 s-'+k+'">'+h+'</div>';
  if($('gb'))$('gb').onclick=()=>genSet(k);
};
function weakTypes(k){const t={};for(const r of D.res.slice(-14))if(r.k===k&&r.by)for(const [n,v] of Object.entries(r.by)){t[n]=t[n]||[0,0];t[n][0]+=v[0];t[n][1]+=v[1]}return Object.entries(t).filter(x=>x[1][1]>=4&&x[1][0]<x[1][1]).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).map(x=>x[0])}
let gen=null;
async function genSet(k){
  if(gen){gen.abort();return}const f=$('gt').value,tp=$('gp').value.trim();let t=[f];
  if(k==='R'){const m={ynng:'tfng',match:'headings',multi:'mc',short:'gap'};let a=f==='auto'?weakTypes('R').map(x=>m[x]||x)[0]||'tfng':f;t=[a,a==='tfng'?'gap':'tfng']}
  gen=new AbortController();const t0=Date.now(),g=gen,S=x=>{const e=$('gs');if(e)e.innerHTML=x},tm=setInterval(()=>S('<span class="spin"></span>Writing and checking it. About a minute. '+clock(Date.now()-t0)),500);if($('gb'))$('gb').textContent='Stop';
  try{const p=await makeSet(k,t,tp,g.signal);clearInterval(tm);gen=null;PARTS[p.id]=p;putAtt(p.id,p);D.sets.push({id:p.id,k,title:p.title,at:Date.now(),n:p.q[1]});save('history');if(!X)render();toast('Ready: '+p.title)}
  catch(e){clearInterval(tm);gen=null;S(esc(e&&e.code==='invalid_json'?'That set had mistakes in it, so I threw it away. Try again.':aiErr(e)));if($('gb'))$('gb').textContent='Write a new set'}
}
function thumb(t){const f=t.fig,s=(b)=>'<svg viewBox="0 0 120 74" aria-hidden="true">'+b+'</svg>';
  if(f.type==='line')return s(f.s.map((q,k)=>'<polyline fill="none" stroke="'+SER[k]+'" stroke-width="3" stroke-linejoin="round" points="'+q.v.map((v,i)=>6+i*18+','+(68-v/f.max*60)).join(' ')+'"/>').join(''));
  if(f.type==='bar'||f.type==='multi'){const b=f.a||f,m=b.s.length,w=108/b.cats.length;return s(b.cats.map((_,i)=>b.s.map((q,k)=>{const h=q.v[i]/b.max*62,bw=(w-6)/m;return '<rect x="'+(6+i*w+k*bw)+'" y="'+(70-h)+'" width="'+(bw-1)+'" height="'+h+'" fill="'+SER[k]+'"/>'}).join('')).join(''))}
  if(f.type==='pie')return s([32,88].map((cx,j)=>{let a=-Math.PI/2;return f.pies[j].v.map((v,i)=>{const b=a+v/50*Math.PI,p='<path d="M'+cx+' 37L'+(cx+26*Math.cos(a))+' '+(37+26*Math.sin(a))+'A26 26 0 '+(v>50?1:0)+' 1 '+(cx+26*Math.cos(b))+' '+(37+26*Math.sin(b))+'z" fill="'+SER[i]+'"/>';a=b;return p}).join('')}).join(''));
  if(f.type==='table')return s([0,1,2,3,4].map(r=>[0,1,2,3].map(c=>'<rect x="'+(8+c*27)+'" y="'+(6+r*13)+'" width="24" height="9" rx="2" fill="'+(r===0||c===0?'var(--ink)':'var(--line)')+'"/>').join('')).join(''));
  if(f.type==='process')return '<svg viewBox="0 0 120 72" aria-hidden="true">'+PIC.ponds+'</svg>';
  return s('<rect width="120" height="42" fill="var(--land)"/><rect y="42" width="120" height="32" fill="var(--sea)"/><rect x="56" width="8" height="64" fill="var(--road)"/><rect x="14" y="20" width="30" height="16" fill="var(--build)" stroke="var(--ink)"/><rect x="76" y="20" width="30" height="16" fill="var(--build)" stroke="var(--ink)"/>');
}

/* ---------- Cards ---------- */
VIEWS.cards=()=>{
  const w=weak().length,d=dueCards().length,m=ALLC.filter(c=>status(c)==='m').length;
  $('view').innerHTML='<div class="pt"><h1>Cards</h1><span class="soft">'+m+' of '+ALLC.length+' mastered</span></div><section class="next s-T"><h2>Mixed run</h2><p>'+(w+d?[w?w+' you missed':'',d?d+' due again':''].filter(Boolean).join(' and ')+' come first, then new ones.':'A bit of everything. Misses come back first next time.')+' A card is mastered after three right answers in a row, and returns later to check.</p><button class="btn" type="button" data-go="cards:all">Start '+D.set.size+' cards</button></section>'
   +'<div class="grid2">'+window.DECKDEF.map(k=>{const c=k.cards,ma=c.filter(x=>status(x)==='m').length,we=c.filter(x=>status(x)==='w').length;return '<button class="test s-'+k.sk+'" type="button" data-go="cards:'+k.id+'" style="border:0;text-align:left;display:grid;gap:4px"><span style="display:flex;justify-content:space-between;gap:10px"><b style="font:700 20px/1.2 var(--disp)">'+esc(k.name)+'</b><span class="e" style="font:600 16px var(--disp)">'+ma+'/'+c.length+'</span></span><span class="sm soft">'+esc(k.sub)+(we?' · <b style="color:var(--no)">'+we+' missed</b>':'')+'</span><span class="meter" style="background:var(--line);margin-top:6px"><i style="width:'+ma/c.length*100+'%"></i></span></button>'}).join('')+'</div>';
};
function runDeck(id){const n=+D.set.size||20;if(id==='all')return startCards(choose(ALLC,n),'Mixed run','T');if(id==='weak'){const l=[...weak(),...dueCards()];return startCards(choose(l.length?l:ALLC,n),l.length?'Missed and due':'Mixed run','T')}const d=DECK[id];startCards(choose(d.cards,n),d.name,d.sk)}

/* ---------- Guide ---------- */
let openNote='';
VIEWS.guide=()=>{
  const c=Math.min(D.set.stage||0,window.STAGES.length-1);
  $('view').innerHTML='<h1>Guide</h1><div class="grid2"><div><h2 style="font-size:23px">Your plan</h2>'+window.STAGES.map((s,i)=>'<details class="stg '+(i<c?'done':i===c?'cur':'')+'"'+(i===c&&!openNote?' open':'')+'><summary><i>'+(i<c?'✓':i+1)+'</i><span><b>'+s.name+'</b><small>'+s.short+'</small></span></summary><div class="nb"><ul>'+s.do.map(x=>'<li>'+x+'</li>').join('')+'</ul><p>'+s.go.map(g=>'<button type="button" class="lk" data-go="'+g[0]+'">'+g[1]+'</button>').join('')+'</p><h3>Signs you’re ready</h3><ul class="chk">'+s.exit.map(x=>'<li>'+x+'</li>').join('')+'</ul>'+(i===c&&i<window.STAGES.length-1?'<button type="button" class="btn pri" data-stage="'+(i+1)+'">Done, go to step '+(i+2)+'</button>':i<c?'<button type="button" class="lk" data-stage="'+i+'">Go back to this step</button>':'')+'</div></details>').join('')
   +'<h2 id="n-links" style="font-size:23px;margin-top:30px">Practice and study guides elsewhere</h2>'+window.LINKS.map(([t,l])=>'<h3 style="font-size:17px;margin:16px 0 2px">'+t+'</h3>'+l.map(x=>'<div class="lkc"><a href="'+x[3]+'" target="_blank" rel="noopener">'+x[0]+'</a><span>'+x[1]+'</span><em>'+x[4]+'. '+x[2]+'</em></div>').join('')).join('')+'<p class="src">'+window.LINKFOOT+'</p></div>'
   +'<div><h2 style="font-size:23px">Study notes</h2>'+window.NOTES.map(n=>'<details class="nt'+(n.sk?' s-'+n.sk:'')+'" id="'+n.id+'"'+(openNote===n.id?' open':'')+'><summary><i>'+(n.sk||(n.id==='n-minute'?'1′':n.id==='n-day'?'✓':n.id==='n-78'?'8':'='))+'</i><span><b>'+n.title+'</b><small>'+n.tag+'</small></span></summary><div class="nb">'+n.html+'</div></details>').join('')
   +'<h2 style="font-size:23px;margin-top:30px">Sources</h2><ul style="padding-left:20px">'+window.SOURCES.map(s=>'<li>'+s[0]+': <a href="'+s[1]+'" target="_blank" rel="noopener">'+s[2]+'</a></li>').join('')+'</ul><p class="src">'+window.SRCFOOT+'</p></div></div>';
  const lv=levels(),B=[4,4.5,5,5.5,6,6.5,7,7.5,8,8.5,9],cal=$('calc');
  cal.innerHTML='<div class="cal">'+Object.keys(SK).map(k=>'<label class="s-'+k+'" for="cal'+k+'">'+SK[k]+'<select id="cal'+k+'">'+B.map(b=>'<option'+(b===(lv[k]?lv[k].b:7)?' selected':'')+'>'+fmtB(b)+'</option>').join('')+'</select></label>').join('')+'</div><p class="cout" id="cout" role="status"></p>';
  const f=()=>{const v=Object.keys(SK).map(k=>+$('cal'+k).value),a=v.reduce((x,y)=>x+y,0)/4;$('cout').textContent='Average '+a.toFixed(3).replace(/0+$/,'').replace(/\.$/,'')+' → overall '+fmtB(overall(v))+(Math.min(...v)<D.set.min?', but one section is under '+fmtB(D.set.min):'')};cal.onchange=f;f();
  if(openNote){const e=$(openNote);openNote='';if(e)setTimeout(()=>e.scrollIntoView({block:'start'}),30)}
};

/* ---------- Progress ---------- */
function trend(k){
  const r=D.res.filter(x=>x.k===k&&x.band!=null&&!x.ai).slice(-12),l=level(k),W=260,H=104,X1=i=>r.length<2?W/2:14+i*(W-28)/(r.length-1),Y=b=>88-(Math.max(4,b)-4)/5*78;
  return '<figure class="s-'+k+'"><figcaption><span>'+SK[k]+'</span><span>'+(l?(l.rough?'≈ ':'')+est(k,l.b):'–')+'</span></figcaption><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+SK[k]+' bands: '+(r.map(x=>fmtB(x.band)).join(', ')||'none yet')+'"><path d="M0 '+Y(D.set.goal)+'H'+W+'" stroke="var(--soft)" stroke-width="1.5" stroke-dasharray="6 4"/><text x="'+W+'" y="'+(Y(D.set.goal)-5)+'" text-anchor="end" font-size="12" fill="var(--soft)">goal '+fmtB(D.set.goal)+'</text>'+(r.length>1?'<polyline fill="none" stroke="var(--sc)" stroke-width="2.5" stroke-linejoin="round" points="'+r.map((x,i)=>X1(i)+','+Y(x.band)).join(' ')+'"/>':'')+r.map((x,i)=>'<circle cx="'+X1(i)+'" cy="'+Y(x.band)+'" r="5" fill="var(--sc)" stroke="var(--surf)" stroke-width="2"><title>'+fmtB(x.band)+', '+day(x.at)+'</title></circle>').join('')+(r.length?'<text x="14" y="102" font-size="12" fill="var(--soft)">'+day(r[0].at)+'</text>'+(r.length>1?'<text x="'+(W-2)+'" y="102" text-anchor="end" font-size="12" fill="var(--soft)">'+day(r[r.length-1].at)+'</text>':''):'<text x="'+W/2+'" y="60" text-anchor="middle" font-size="14" fill="var(--soft)">Nothing yet</text>')+'</svg></figure>';
}
VIEWS.progress=()=>{
  const by=k=>{const t={};for(const r of D.res.slice(-24))if(r.k===k&&r.by)for(const [n,v] of Object.entries(r.by)){t[n]=t[n]||[0,0];t[n][0]+=v[0];t[n][1]+=v[1]}return Object.entries(t).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1])},er={};
  for(const r of D.res.slice(-24))for(const [k,v] of Object.entries(r.err||{}))er[k]=(er[k]||0)+v;
  const bars=k=>{const l=by(k);return l.length?'<h3 style="font-size:17px;margin:14px 0 4px">'+SK[k]+'</h3><div class="s-'+k+'">'+l.map(([t,v])=>'<div class="hb"><span>'+TYPE[t]+'</span><span class="b"><i style="width:'+v[0]/v[1]*100+'%"></i></span><em>'+Math.round(v[0]/v[1]*100)+'%</em></div>').join('')+'</div>':''};
  const E=Object.entries(er).sort((a,b)=>b[1]-a[1]),rs=D.res.slice(-40).reverse();
  $('view').innerHTML='<h1>Progress</h1><div class="trend" style="margin-top:16px">'+Object.keys(SK).map(trend).join('')+'</div><div class="grid2"><section class="box"><h2>Right answers by question type</h2>'+(bars('R')+bars('L')||'<p class="soft">This fills in after your first Reading or Listening set, weakest type first.</p>')
   +(E.length?'<h2 style="margin-top:22px">Why you lost marks</h2>'+E.map(([k,v])=>'<div class="row" style="min-height:44px;padding:6px 0"><span class="g"><b style="font-weight:500">'+WHY[k]+'</b></span><span class="e">'+v+'</span></div>').join(''):'')+'</section>'
   +'<section class="box"><h2>Everything you’ve done</h2>'+(rs.length?'<div class="rows" id="hist">'+rs.map(r=>'<button class="row" type="button" data-res="'+r.id+'"><span class="g"><b>'+esc(lab(r))+'</b><small>'+SK[r.k]+' · '+day(r.at)+(r.n?' · '+r.ok+'/'+r.n:'')+(r.timed?' · timed':'')+'</small></span><span class="e">'+(r.ai?'–':r.band!=null?est(r.k,r.band):'<span class="pill y">not marked</span>')+'</span></button>').join('')+'</div>':'<p class="soft">Finished tests, essays and interviews show up here. Tap one to go over it again.</p>')+'</section></div>';
};

/* ---------- Settings ---------- */
function settings(){
  const s=D.set,B=[5.5,6,6.5,7,7.5,8,8.5,9],o=(v,c)=>B.map(b=>'<option value="'+b+'"'+(b===c?' selected':'')+'>'+fmtB(b)+'</option>').join('');
  dlg('Settings','<h3 style="margin-top:4px">Theme</h3><div class="seg" id="thm">'+[['auto','Automatic'],['light','Light'],['dark','Dark']].map(t=>'<button type="button" data-t="'+t[0]+'" aria-pressed="'+(P.theme===t[0])+'">'+t[1]+'</button>').join('')+'</div>'
   +'<h3><label for="sd">Test date</label></h3><input class="fld" type="date" id="sd" value="'+esc(s.date)+'"><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div><h3><label for="sg">Overall goal</label></h3><select class="fld" id="sg">'+o(0,s.goal)+'</select></div><div><h3><label for="sm">Section minimum</label></h3><select class="fld" id="sm">'+o(0,s.min)+'</select></div></div>'
   +'<h3>Schools and the score they ask for</h3><div class="schl sm soft"><span>Name</span><span>Overall</span><span>Each</span><span></span></div><div id="scl"></div><button class="lk" type="button" id="sadd">Add a school</button>'
   +'<h3><label for="sz">Cards in a run</label></h3><select class="fld" id="sz">'+[10,20,30,50].map(n=>'<option'+(+s.size===n?' selected':'')+'>'+n+'</option>').join('')+'</select>'
   +'<div id="inst" hidden><h3>On this computer</h3><button class="btn" type="button" id="insb">Install as an app</button></div>'
   +updateRow()+'<h3>Saved progress</h3><p id="sync" class="soft" style="margin:0">'+SYNC[syncState]+'</p><button class="lk" type="button" id="wipe">Erase all my progress</button>',()=>{
    let sch=clone(s.schools);const row=()=>{$('scl').innerHTML=sch.map((x,i)=>'<div class="schl"><input class="fld" id="sn'+i+'" data-i="'+i+'" data-f="n" value="'+esc(x.n)+'" aria-label="School"><input class="fld" id="so'+i+'" data-i="'+i+'" data-f="o" inputmode="decimal" value="'+(x.o||'')+'" aria-label="Overall score"><input class="fld" id="se'+i+'" data-i="'+i+'" data-f="m" inputmode="decimal" value="'+(x.m||'')+'" aria-label="Score in each section"><button class="ic" type="button" data-del="'+i+'" aria-label="Remove '+esc(x.n)+'">✕</button></div>').join('')};row();
    const put=()=>setSettings({schools:sch.filter(x=>x.n.trim())});
    $('scl').onchange=e=>{const t=e.target,f=t.dataset.f;if(!f)return;sch[+t.dataset.i][f]=f==='n'?t.value:Math.max(0,Math.min(9,parseFloat(t.value.replace(',','.'))||0));put()};
    $('scl').onclick=e=>{const b=e.target.closest('[data-del]');if(b){sch.splice(+b.dataset.del,1);row();put()}};$('sadd').onclick=()=>{sch.push({n:'',o:7,m:0,t:''});row();$('sn'+(sch.length-1)).focus()};
    $('thm').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;P.theme=b.dataset.t;theme();savePrefs();$$('button',$('thm')).forEach(x=>x.setAttribute('aria-pressed',x===b))};
    $('sd').onchange=e=>setSettings({date:e.target.value});$('sg').onchange=e=>setSettings({goal:+e.target.value});$('sm').onchange=e=>setSettings({min:+e.target.value});$('sz').onchange=e=>setSettings({size:+e.target.value});
    wireUpdateRow();$('wipe').onclick=()=>{if($('wipe').dataset.sure){const w=Date.now();D={set:{...D.set,wiped:w,stage:0,seen:0},res:[],runs:[],sets:[],cards:{}};clearLive();setSettings({});save('history',...DKEYS);$('dlg').close();render();toast('Everything is erased.')}else{$('wipe').dataset.sure=1;$('wipe').textContent='Tap again to erase every score, essay and card on all your devices'}};
    if(DESK)DESK.install.state().then(st=>{if((st==='available'||st==='installed'&&DESK.install.open)&&$('inst')){$('inst').hidden=false;$('insb').textContent=st==='installed'?'Open the app':'Install as an app';$('insb').onclick=()=>DESK.install[st==='installed'?'open':'request']().catch(()=>{})}}).catch(()=>{});
  });
  $('dlg').addEventListener('close',()=>{if(!X)render()},{once:true});
}
const dark=()=>getComputedStyle(document.documentElement).colorScheme==='dark'||(getComputedStyle(document.documentElement).colorScheme!=='light'&&matchMedia('(prefers-color-scheme:dark)').matches);
function theme(){const r=document.documentElement;if(P.theme==='auto')delete r.dataset.mode;else r.dataset.mode=P.theme;$('tc').content=dark()?'#15161c':'#ffffff'}
$('bMode').onclick=()=>{P.theme=dark()?'light':'dark';theme();savePrefs()};
$('bSet').onclick=settings;

/* ---------- moving around ---------- */
async function act(g){
  const [k,v]=g.split(':');if($('dlg').open)$('dlg').close();
  if(k==='test')startTest({ids:TESTS[v].parts.map(p=>p.id),tid:v,timed:true});
  else if(k==='part'){const p=PARTS[v];dlg(p.title,'<p>'+(p.k==='R'?'Practice at your own pace, or give yourself 20 minutes, about what one passage gets in the real test.':'Practice with pause and replay, or hear it once, like the real test.')+'</p><div class="acts"><button class="btn pri" type="button" id="pa">'+(p.k==='R'?'No clock':'With pause and replay')+'</button><button class="btn" type="button" id="pb">'+(p.k==='R'?'20 minutes':'Plays once')+'</button></div>',()=>{$('pa').onclick=()=>{$('dlg').close();startTest({ids:[v]})};$('pb').onclick=()=>{$('dlg').close();startTest({ids:[v],timed:true})}})}
  else if(k==='set'&&v){if(!PARTS[v]){const p=await getAtt(v);if(!p)return toast('That set isn’t on this device yet.');PARTS[v]=p}startTest({ids:[v]})}
  else if(k==='set')settings();
  else if(k==='write'){const [a,b]=pickTasks();startWrite({t1:a,t2:b,timed:true})}
  else if(k==='w1')startWrite({t1:v,timed:true});else if(k==='w2')startWrite({t2:v,timed:true});
  else if(k==='speak'){const c=id=>D.res.filter(r=>r.k==='S'&&String(r.t).split('+').includes(id)).length,p=shuffle(window.SPK1).sort((a,b)=>c(a[0])-c(b[0])),q=shuffle(window.SPK2).sort((a,b)=>c(a.id)-c(b.id));startSpeak({p1:[p[0][0],p[1][0]],p2:q[0].id})}
  else if(k==='s1')startSpeak({p1:[v]});else if(k==='s2')startSpeak({p2:v});
  else if(k==='mock')dlg('Full mock','<p>Listening, then Reading, then Writing, with no break: about 2 hours and 20 minutes. The real one is a little longer, because its recordings are. Results come at the end.</p><p class="soft">Use a laptop if you can, with headphones and a sheet of paper.</p><div class="acts"><button class="btn pri" type="button" id="mk1">Start</button><button class="btn" type="button" data-x="close">Not now</button></div>',()=>$('mk1').onclick=()=>{$('dlg').close();startMock()});
  else if(k==='cards')runDeck(v);
  else if(k==='skill'){P.sk=v;savePrefs();go('practice')}
  else if(k==='notes'){openNote=v;if(!D.set.seen)setSettings({seen:1});go('guide')}
  else if(k==='resume')resume();
  else if(k==='res')openResult(v);
}
function resume(){
  const l=live();if(!l)return render();const need=(l.ids||[]).filter(i=>!PARTS[i]);
  Promise.all(need.map(i=>getAtt(i).then(p=>{if(p)PARTS[i]=p}))).then(()=>{
    if((l.ids||[]).some(i=>!PARTS[i])){clearLive();toast('That practice set isn’t available any more.');return render()}
    X=l;X.started=false;X.asked=0;if(X.end&&X.end<Date.now()+5000)X.end=0;
    if(X.kind==='q')renderTest();else if(X.kind==='w')renderWrite();else renderSpeak();
  });
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-go],[data-v],[data-res],[data-stage],#view [data-sk]');if(!b||b.closest('#run'))return;const d=b.dataset;
  if(d.go)act(d.go);else if(d.v)go(d.v);else if(d.res){if($('dlg').open)$('dlg').close();openResult(d.res)}
  else if(d.stage!=null){setSettings({stage:+d.stage});render()}
  else if(d.sk){P.sk=d.sk;savePrefs();if(V==='practice')render();else go('practice')}
});
function render(){for(const b of $$('[data-v]',$('tabs')))b.dataset.v===V?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');VIEWS[V]()}
// Called when another device's data arrives: redraw only if nothing is being typed or read.
function refresh(){if(X||$('dlg').open||gen||document.activeElement?.matches?.('#view input,#view select'))return;const t=$('main').scrollTop,o=$$('#view details[open]').map(x=>x.id).filter(Boolean);if(V==='guide')return;render();$('main').scrollTop=t;o.forEach(i=>$(i)&&($(i).open=true))}
let rw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==rw){rw=innerWidth;if(!X&&V==='home')drawPens()}});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(VIEWS[h]&&h!==V&&!X)go(h)});
addEventListener('claude:export',e=>{const s=e.detail;if($('hist')&&s&&s.setRows)s.setRows('#hist',D.res.slice().reverse().map(r=>({What:lab(r),Section:SK[r.k],Date:new Date(r.at).toLocaleDateString(),Marks:r.n?r.ok+'/'+r.n:'',Band:r.band??''})))});

let DESK=null;
function boot(hot){
  load();theme();const h=location.hash.slice(1);V=VIEWS[h]?h:(hot&&hot.V)||'home';render();
  if(hot&&hot.X&&hot.X.kind&&hot.X.kind!=='c'&&hot.X.phase==='do'&&!(hot.X.ids||[]).some(i=>!PARTS[i])){try{localStorage.setItem(LIVE,JSON.stringify(hot.X))}catch(e){}resume()}
  if(window.claude?.use){
    const U=n=>window.claude.use(n).catch(()=>null);
    U('sample').then(s=>{SAMPLE=s;if(!X)refresh()});U('tts').then(t=>{TTS=t});U('dictation').then(d=>{if(d){DICT=d;wireDict()}});U('desktop').then(d=>{if(d&&d.install)DESK=d;if(d&&d.app)dockIcon(d)});
  }
  initDB().then(()=>{if(DB)DB.doc(BASE+'live').get().then(s=>{const x=s.exists&&s.data().x;if(x&&x.phase==='do'){remoteLive=clone(x);refresh()}}).catch(()=>{})});
}
function dockIcon(d){const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').drawImage(i,0,0,256,256);d.app.dock.setIcon(c.toDataURL('image/png')).catch(()=>{})};i.src='icons/icon-512.png'}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&X)saveLive(true)});
if('serviceWorker' in navigator&&location.protocol==='https:'&&!window.claude)navigator.serviceWorker.register('sw.js').catch(()=>{});
window.claude?.hot?.snapshot?.(()=>({X,V}));
{const h=window.claude?.hot;if(h&&h.ready)h.ready(boot);else boot(h&&h.data||{})}
