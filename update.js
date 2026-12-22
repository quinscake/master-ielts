// The Update button. A downloaded copy compares its folder with GitHub and saves only the files that changed.
// On the web nothing needs saving, so it just loads the page again. Inside Claude it stays hidden.
'use strict';
const REPO='quinscake/master-ielts',API='https://api.github.com/repos/'+REPO,ZIP='https://github.com/'+REPO+'/archive/refs/heads/main.zip',UK='mielts:upd';
const LOCAL=!window.claude&&(location.protocol==='file:'||/^(localhost|127\.0\.0\.1)$/.test(location.hostname));
const HERE=location.protocol==='file:'?decodeURIComponent(location.pathname).split('/').slice(-2)[0]:'';
const VER=/^([0-9a-f]{40}) (\S+)$/.exec(window.VERSION||''),MINE=VER?VER[1]:'';
let latest=null,upBusy=false;
const upMem=o=>{try{const m=JSON.parse(localStorage.getItem(UK)||'{}');if(o)localStorage.setItem(UK,JSON.stringify({...m,...o}));return m}catch(e){return {}}};
const say=(code,msg)=>Object.assign(new Error(msg),{code,say:msg});
async function gh(p){
  let r;try{r=await fetch(API+p)}catch(e){throw say('net','Couldn’t reach GitHub. Check your connection and try again.')}
  if(r.status===403||r.status===429)throw say('limit','GitHub is limiting requests from your network. Try again in an hour.');
  if(!r.ok)throw say('gh','GitHub didn’t answer properly. Try again later.');return r.json();
}
async function findNewest(){const [c]=await gh('/commits?sha=main&per_page=1');latest={sha:c.sha,tree:c.commit.tree.sha,at:c.commit.committer.date};upMem({at:Date.now(),latest});return latest}
const isNew=()=>!!latest&&latest.sha!==MINE;

// The folder is remembered between visits, so it's chosen only once.
const idb=(mode,f)=>new Promise((ok,no)=>{const o=indexedDB.open('mielts-update',1);o.onupgradeneeded=()=>o.result.createObjectStore('k');o.onerror=()=>no(o.error);o.onsuccess=()=>{const t=o.result.transaction('k',mode),q=f(t.objectStore('k'));t.oncomplete=()=>{o.result.close();ok(q.result)};t.onerror=()=>no(t.error)}});
const savedDir=()=>idb('readonly',s=>s.get('dir')).catch(()=>null),keepDir=d=>idb('readwrite',s=>s.put(d,'dir')).catch(()=>{}),dropDir=()=>idb('readwrite',s=>s.delete('dir')).catch(()=>{});
const read=async(dir,path)=>{const p=path.split('/'),n=p.pop();for(const s of p)dir=await dir.getDirectoryHandle(s);return (await (await dir.getFileHandle(n)).getFile()).arrayBuffer()};
async function put(dir,path,data){const p=path.split('/'),n=p.pop();for(const s of p)dir=await dir.getDirectoryHandle(s,{create:true});const w=await (await dir.getFileHandle(n,{create:true})).createWritable();await w.write(data);await w.close()}
// Is this the folder the app is running from? Unzipping often leaves a folder inside a folder, so look one level down too.
async function appIn(dir){
  const ok=async d=>(!HERE||d.name===HERE)&&await read(d,'index.html').then(b=>new TextDecoder().decode(b).includes('<title>Master IELTS</title>')).catch(()=>false);
  if(await ok(dir))return dir;let n=0;
  for await(const d of dir.values()){if(++n>200)break;if(d.kind==='directory'&&await ok(d))return d}
  return null;
}
// Git's own fingerprint of a file, so it can be compared with GitHub's list without downloading it.
async function gitSha(buf){const h=new TextEncoder().encode('blob '+buf.byteLength+'\0'),a=new Uint8Array(h.length+buf.byteLength);a.set(h);a.set(new Uint8Array(buf),h.length);return [...new Uint8Array(await crypto.subtle.digest('SHA-1',a))].map(x=>x.toString(16).padStart(2,'0')).join('')}
async function syncTo(dir,tell){
  const to=latest,all=(await gh('/git/trees/'+to.tree+'?recursive=1')).tree.filter(f=>f.type==='blob'&&f.path!=='version.js'&&!/(^|\/)\./.test(f.path)),want=[];
  tell('Comparing '+all.length+' files…');
  for(const f of all)if(await read(dir,f.path).then(gitSha).catch(()=>'')!==f.sha)want.push(f);
  // Everything is downloaded and checked before anything is written, so a dropped connection can't leave half an update.
  const got=[];let i=0,n=0;tell('Getting '+want.length+' file'+(want.length===1?'':'s')+'…');
  await Promise.all([0,1,2,3,4].map(async()=>{while(i<want.length){const f=want[i++];let b;
    try{const r=await fetch('https://raw.githubusercontent.com/'+REPO+'/'+to.sha+'/'+f.path.split('/').map(encodeURIComponent).join('/'));if(!r.ok)throw 0;b=await r.arrayBuffer()}catch(e){throw say('net','The download stopped partway. Nothing was changed. Try again.')}
    if(await gitSha(b)!==f.sha)throw say('bad','A file arrived damaged. Nothing was changed. Try again.');
    got.push([f.path,b]);tell('Getting files… '+(++n)+' of '+want.length)}}));
  tell('Saving…');
  try{for(const [p,b] of got)await put(dir,p,b);await put(dir,'version.js','// Written by the Update button. See update.js.\nwindow.VERSION=\''+to.sha+' '+to.at+'\';\n')}
  catch(e){throw say('write','The browser couldn’t save every file. Close anything that has this folder open, then press Update again.')}
  return got.length;
}
async function runUpdate(){
  if(upBusy)return;upBusy=true;const box=$('upb'),tell=t=>{box.innerHTML='<p role="status"><span class="spin"></span>'+t+'</p>'};
  try{
    let dir=await savedDir();
    if(dir&&await dir.requestPermission({mode:'readwrite'})!=='granted')throw say('perm','The browser needs your permission to save the new files. Press Update and choose Allow.');
    if(dir&&!await appIn(dir)){await dropDir();throw say('gone','The folder you chose before has moved. Press Update and choose it again.')}
    if(!dir){const picked=await showDirectoryPicker({id:'master-ielts',mode:'readwrite'});dir=await appIn(picked);if(!dir)throw say('other','That isn’t the folder this app runs from. Choose '+(HERE?'“'+HERE+'”':'the one with index.html in it')+'.');await keepDir(dir)}
    await syncTo(dir,tell);upMem({want:latest.sha});location.reload();
  }catch(e){upBusy=false;drawUpdate(e.name==='AbortError'?'':e.say||'The update didn’t work. Your copy still runs as before.')}
}
async function drawUpdate(err){
  const box=$('upb');if(!box)return;const can='showDirectoryPicker' in window,first=can&&!await savedDir(),same=isNew()&&VER&&new Date(VER[2]).toDateString()===new Date(latest.at).toDateString(),d=t=>new Date(t).toLocaleString([],{month:'long',day:'numeric',...(same?{hour:'numeric',minute:'2-digit'}:{year:'numeric'})});
  const e=err?'<p role="alert" style="color:var(--no)"><b>'+esc(err)+'</b></p>':'';
  if(!latest){box.innerHTML=(e||'<p>Couldn’t check right now.</p>')+'<button class="btn pri" id="upc" type="button">Check again</button>';$('upc').onclick=updates;return}
  if(!isNew()){box.innerHTML=e+'<p>You have the newest version, from '+d(latest.at)+'.</p>';return}
  box.innerHTML=e+'<p>A new version from '+d(latest.at)+' is ready'+(VER?'. Yours is from '+d(VER[2]):'')+'.</p><div id="upn"></div>'
   +(can?(first?'<p>The first time, choose the folder this app runs from'+(HERE?', <b>'+esc(HERE)+'</b>':'')+', and allow the browser to save changes.</p>':'')+'<p class="soft sm">Your scores, essays and cards stay as they are.</p><button class="btn pri" id="upg" type="button">Update</button>'
    :'<p>This browser can’t save into a folder. Use Chrome or Edge for one-click updates, or download the new version and unzip it over your old folder. Your progress stays.</p><a class="btn pri" href="'+ZIP+'">Download the new version</a>');
  if($('upg'))$('upg').onclick=runUpdate;
  if(MINE)gh('/compare/'+MINE+'...'+latest.sha).then(c=>{const l=c.commits.map(x=>x.commit.message.split('\n')[0]).reverse().slice(0,6);if(l.length&&$('upn'))$('upn').innerHTML='<h3 style="margin-top:0">What’s new</h3><ul>'+l.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'}).catch(()=>{});
}
async function updates(){
  dlg('Updates','<div id="upb"><p role="status"><span class="spin"></span>Checking GitHub…</p></div>');
  let err='';try{await findNewest()}catch(e){latest=null;err=e.say}mark();drawUpdate(err);
}
function mark(){const b=$('bUp');b.hidden=!LOCAL;b.classList.toggle('new',isNew());b.setAttribute('aria-label',isNew()?'Update to the new version':'Check for updates')}
// The line in Settings.
function updateRow(){
  if(window.claude)return '';
  return '<h3>Version</h3>'+(LOCAL?'<p class="soft" style="margin:0">'+(isNew()?'A new version is ready.':VER?'From '+day(VER[2])+'.':'Downloaded copy.')+'</p><button class="lk" type="button" id="upl">'+(isNew()?'Update':'Check for updates')+'</button>'
   :'<p class="soft" style="margin:0">New versions arrive by themselves when you open the app online.</p><button class="lk" type="button" id="upl">Get the newest now</button>');
}
function wireUpdateRow(){if($('upl'))$('upl').onclick=LOCAL?updates:()=>location.reload()}
$('bUp').onclick=updates;
if(LOCAL){
  const m=upMem();latest=m.latest||null;mark();
  if(m.want){upMem({want:''});if(m.want===MINE)toast('Updated. Your progress is still here.');else{dropDir();toast('The update went into another copy of the app. Press Update and choose this one.')}}
  if(!m.at||Date.now()-m.at>36e5||!latest)findNewest().then(mark).catch(()=>{});
}
