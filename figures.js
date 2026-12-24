// Draws the Task 1 figures and the two maps. figure(el, spec) redraws itself when the space changes.
'use strict';
const SER=['var(--c1)','var(--c2)','var(--c3)','var(--c4)','var(--c5)','var(--c6)'],INK=['#fff','#17181f','#17181f','#17181f','#17181f','#fff'];
const tx=(x,y,t,o='')=>'<text x="'+x+'" y="'+y+'" '+o+'>'+esc(t)+'</text>';
const legend=ns=>'<div class="lg">'+ns.map((n,i)=>'<span><i style="background:'+SER[i]+'"></i>'+esc(n)+'</span>').join('')+'</div>';
function lineFig(f,W){
  const H=Math.max(270,Math.min(360,W*.62)),L=36,Rr=44,T=26,B=28,n=f.x.length,X=i=>L+i*(W-L-Rr)/(n-1),Y=v=>T+(1-v/f.max)*(H-T-B);
  let s='<svg class="fg" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" role="img" aria-label="Line graph, '+esc(f.unit)+'">'+tx(0,12,f.unit,'class="ax"');
  for(let v=0;v<=f.max;v+=f.step)s+='<line x1="'+L+'" x2="'+(W-Rr)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" class="gr"/>'+tx(L-7,Y(v)+4,v,'class="ax" text-anchor="end"');
  f.x.forEach((x,i)=>{if(W>430||i%2===0)s+=tx(X(i),H-8,x,'class="ax" text-anchor="middle"')});
  f.s.forEach((q,k)=>{s+='<polyline fill="none" stroke="'+SER[k]+'" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="'+q.v.map((v,i)=>X(i)+','+Y(v)).join(' ')+'"/>'
    +q.v.map((v,i)=>'<circle cx="'+X(i)+'" cy="'+Y(v)+'" r="4.5" fill="'+SER[k]+'" class="dt"><title>'+esc(q.n)+', '+f.x[i]+': '+v+'</title></circle>').join('')+tx(W-Rr+9,Y(q.v[n-1])+4,q.v[n-1],'class="vl"')});
  return legend(f.s.map(q=>q.n))+s+'</svg>';
}
function barFig(f,W){
  const m=f.s.length,c=f.cats.length,H=Math.max(250,Math.min(330,W*.56)),L=32,T=26,B=28,gw=(W-L)/c,bw=Math.min(26,(gw-10-(m-1)*2)/m),Y=v=>T+(1-v/f.max)*(H-T-B),y0=Y(0);
  let s='<svg class="fg" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" role="img" aria-label="Bar chart, '+esc(f.unit)+'">'+tx(0,12,f.unit,'class="ax"');
  for(let v=0;v<=f.max;v+=f.step)s+='<line x1="'+L+'" x2="'+W+'" y1="'+Y(v)+'" y2="'+Y(v)+'" class="gr"/>'+tx(L-7,Y(v)+4,v,'class="ax" text-anchor="end"');
  f.cats.forEach((n,i)=>{const x0=L+i*gw+(gw-(bw*m+2*(m-1)))/2;
    f.s.forEach((q,k)=>{const x=x0+k*(bw+2),y=Y(q.v[i]),r=Math.min(4,bw/2,y0-y);
      s+='<path fill="'+SER[k]+'" d="M'+x+' '+y0+'V'+(y+r)+'q0 -'+r+' '+r+' -'+r+'h'+(bw-2*r)+'q'+r+' 0 '+r+' '+r+'V'+y0+'z"><title>'+esc(n+(m>1?', '+q.n:''))+': '+q.v[i]+'</title></path>'+(bw>12?tx(x+bw/2,y-5,q.v[i],'class="vl" text-anchor="middle"'+(bw<20?' style="font-size:11px"':'')):'')});
    s+=tx(L+i*gw+gw/2,H-8,n,'class="ax" text-anchor="middle"')});
  return (m>1?legend(f.s.map(q=>q.n)):'')+s+'</svg>';
}
function pieFig(f,W){
  const each=W>520?W/2:W,R=Math.min(118,each/2-14);
  return legend(f.n)+'<div class="pies">'+f.pies.map(p=>{let a=-Math.PI/2,s='<figure><figcaption>'+esc(p.t)+'</figcaption><svg class="fg" viewBox="0 0 '+(2*R+4)+' '+(2*R+4)+'" width="'+(2*R+4)+'" role="img" aria-label="Pie chart for '+esc(p.t)+'">';
    p.v.forEach((v,i)=>{const b=a+v/100*2*Math.PI,P=(t,r)=>(R+2+r*Math.cos(t)).toFixed(1)+' '+(R+2+r*Math.sin(t)).toFixed(1),mid=(a+b)/2,r2=v<8?R*.8:R*.66;
      s+='<path d="M'+P(0,0)+'L'+P(a,R)+'A'+R+' '+R+' 0 '+(v>50?1:0)+' 1 '+P(b,R)+'z" fill="'+SER[i]+'" stroke="var(--card)" stroke-width="2"><title>'+esc(f.n[i])+': '+v+'%</title></path><text x="'+(R+2+r2*Math.cos(mid)).toFixed(1)+'" y="'+(R+6+r2*Math.sin(mid)).toFixed(1)+'" text-anchor="middle" style="fill:'+INK[i]+';font-weight:700;font-size:'+(v<8?12:14)+'px">'+v+'%</text>';a=b});
    return s+'</svg></figure>'}).join('')+'</div>';
}
const tableFig=f=>'<div class="scroll"><table class="dtb"><thead><tr>'+f.cols.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+f.rows.map(r=>'<tr'+(r[0]==='Total'?' class="tot"':'')+'>'+r.map((c,i)=>i?'<td>'+esc(c)+'</td>':'<th scope="row">'+esc(c)+'</th>').join('')+'</tr>').join('')+'</tbody></table></div>';
// Small pictures for the salt process, 120 by 72.
const wave=(y,c='var(--sea)')=>'<path d="M0 '+y+'q7.5 -6 15 0t15 0 15 0 15 0 15 0 15 0 15 0 15 0V72H0z" fill="'+c+'"/>';
const crystals=(x,y)=>[[0,0],[12,-5],[23,1],[35,-4],[46,0]].map(([a,b])=>'<rect x="'+(x+a)+'" y="'+(y+b)+'" width="9" height="9" fill="var(--salt)" stroke="var(--ink)" stroke-width="1" transform="rotate(18 '+(x+a+4)+' '+(y+b+4)+')"/>').join('');
const PIC={
  gate:wave(34)+'<rect x="56" y="6" width="9" height="66" fill="var(--wood)"/><rect x="65" y="44" width="55" height="28" fill="var(--sand)"/><path d="M65 50h55v12H65z" fill="var(--sea)"/><path d="M44 56h34m-8 -6 8 6-8 6" fill="none" stroke="var(--ink)" stroke-width="2.5"/>',
  ponds:'<rect y="46" width="120" height="26" fill="var(--sand)"/>'+[4,43,82].map(x=>'<path d="M'+x+' 50h34l-4 12h-26z" fill="var(--sea)"/>').join('')+'<circle cx="98" cy="16" r="9" fill="var(--c4)"/>'+[20,34,48].map(x=>'<path d="M'+x+' 42q-5 -6 0 -12t0 -12" fill="none" stroke="var(--soft)" stroke-width="2"/>').join(''),
  crystal:'<rect y="42" width="120" height="30" fill="var(--sand)"/><path d="M12 46h96l-8 18H20z" fill="var(--sea)"/>'+crystals(32,42),
  rake:'<rect y="56" width="120" height="16" fill="var(--sand)"/><path d="M14 58 38 24l24 34z" fill="var(--salt)" stroke="var(--ink)" stroke-width="1.5"/><path d="M64 58 80 36l16 22z" fill="var(--salt)" stroke="var(--ink)" stroke-width="1.5"/><path d="M108 8 70 52m-8 -8 14 14" fill="none" stroke="var(--wood)" stroke-width="4" stroke-linecap="round"/>',
  wash:'<path d="M22 30h76l-8 36H30z" fill="var(--sea)" stroke="var(--ink)" stroke-width="1.5"/><path d="M60 4v12m-16 -12v10m32 -10v10" stroke="var(--sea)" stroke-width="4" stroke-linecap="round"/>'+crystals(33,44),
  oven:'<rect x="22" y="8" width="76" height="58" rx="5" fill="var(--soft)"/><rect x="31" y="22" width="58" height="34" rx="3" fill="#2b1a12"/>'+[42,58,74].map(x=>'<path d="M'+x+' 52q-7 -8 0 -16 2 7 5 8 3 5 -5 8z" fill="var(--c2)"/>').join('')+'<circle cx="36" cy="15" r="2.5" fill="var(--card)"/><circle cx="46" cy="15" r="2.5" fill="var(--card)"/>',
  sieve:'<path d="M24 14h72l-6 16H30z" fill="var(--wood)"/><path d="M30 30h60" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="4 4"/>'+crystals(33,8)+[36,46,56,66,76].map((x,i)=>'<circle cx="'+x+'" cy="'+(42+(i%2)*8)+'" r="2.5" fill="var(--salt)" stroke="var(--ink)" stroke-width=".8"/>').join('')+'<path d="M36 68q24 -18 48 0z" fill="var(--salt)" stroke="var(--ink)" stroke-width="1.5"/>'
};
const processFig=f=>f.bands.map(([n,a,b])=>'<div class="pb"><h4>'+esc(n)+'</h4><ol class="ps" start="'+(a+1)+'">'+f.steps.slice(a,b).map(p=>'<li><svg viewBox="0 0 120 72" aria-hidden="true">'+PIC[p.i]+'</svg><b>'+esc(p.t)+'</b><span>'+esc(p.d)+'</span></li>').join('')+'</ol></div>').join('');
const tree=(x,y,r=11)=>'<rect x="'+(x-1.5)+'" y="'+(y+r*.5)+'" width="3" height="'+r+'" fill="var(--wood)"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="var(--leaf)"/>';
const bld=(x,y,w,h,t,c='var(--build)')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" stroke="var(--ink)" stroke-width="1.5"/>'+t.split('|').map((l,i,a)=>tx(x+w/2,y+h/2+5+(i-(a.length-1)/2)*18,l,'class="ml" text-anchor="middle"')).join('');
const boat=(x,y)=>'<path d="M'+x+' '+y+'h22l-5 7h-13z" fill="var(--wood)" stroke="var(--ink)" stroke-width="1"/><path d="M'+(x+10)+' '+y+'v-13l9 11z" fill="var(--card)" stroke="var(--ink)" stroke-width="1"/>';
function harbour(now){
  let s='<svg class="fg mapsvg" style="--mz:1.2" viewBox="0 0 420 312" role="img" aria-label="Map of the harbour '+(now?'today':'in 1980')+'"><rect width="420" height="190" fill="var(--land)"/><rect y="190" width="420" height="122" fill="var(--sea)"/><path d="M0 190H420" stroke="var(--ink)" stroke-width="2"/>'+tx(24,292,'Sea','class="ml it"')+tx(22,24,'N','class="ml" text-anchor="middle"')+'<path d="M22 56V31m-5 7 5-7 5 7" fill="none" stroke="var(--ink)" stroke-width="2"/>';
  s+='<rect x="199" width="22" height="190" fill="var(--road)"/><path d="M210 4V186" stroke="var(--card)" stroke-width="1.5" stroke-dasharray="8 7"/>'+'<text class="ml" transform="translate(194 60) rotate(-90)" text-anchor="middle">Road</text>';
  s+='<rect x="201" y="190" width="18" height="'+(now?74:28)+'" fill="var(--wood)" stroke="var(--ink)" stroke-width="1.5"/>';
  if(now)s+='<path d="M8 180H412" stroke="var(--c5)" stroke-width="5" stroke-dasharray="12 5"/>'+tx(414,172,'Cycle path','class="ml" text-anchor="end"')+[16,42,176,244,288].map(x=>tree(x,160,8)).join('')+bld(146,262,128,34,'Ferry terminal')+tx(228,226,'Jetty','class="ml"');
  else s+=boat(150,216)+boat(306,214)+boat(344,226)+tx(228,210,'Jetty','class="ml"')+tx(290,258,'Fishing boats','class="ml it"');
  s+=bld(50,108,122,38,now?'Restaurants':'Fish market')+bld(50,38,122,38,now?'Apartments':'Warehouse')+bld(252,106,124,42,now?'Museum':'Boat repair|yard');
  s+=now?bld(246,14,150,66,'Car park','var(--road)'):'<rect x="246" y="14" width="150" height="66" fill="var(--leaf)" opacity=".55" stroke="var(--ink)" stroke-width="1.5"/>'+tx(321,52,'Field','class="ml" text-anchor="middle"');
  return s+'</svg>';
}
function marsh(W){
  const z=Math.max(1,Math.min(1.75,600/W)),lt=(l,x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(9+z*7)+'" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/>'+tx(x,y+6*z,l,'class="mk" text-anchor="middle"');
  let s='<svg class="fg mapsvg" style="--mz:'+z+'" viewBox="0 0 640 470" role="img" aria-label="Map of the nature reserve with places marked A to H"><rect width="640" height="470" fill="var(--land)"/><path d="M0 66q80 -14 160 0t160 0 160 0 160 0v34q-80 14 -160 0t-160 0 -160 0 -160 0z" fill="var(--sea)"/>'+tx(86,90,'River','class="ml it"');
  const pth='fill="none" stroke="var(--path)" stroke-width="13" stroke-linecap="round"';
  s+='<path d="M320 462V18M320 252H236M320 252H560" '+pth+'/><ellipse cx="146" cy="252" rx="100" ry="82" fill="none" stroke="var(--path)" stroke-width="9"/><ellipse cx="146" cy="252" rx="82" ry="64" fill="var(--sea)"/>'+tx(146,258,'Lake','class="ml it" text-anchor="middle"');
  s+='<rect x="302" y="56" width="36" height="54" fill="var(--wood)" stroke="var(--ink)" stroke-width="2"/>'+tx(346,122,'Bridge','class="ml"');
  s+=[[430,196],[462,216],[494,192],[526,214],[560,196],[594,216],[446,296],[478,312],[510,290],[542,314],[576,294],[608,312],[470,340],[534,344],[604,346]].map(p=>tree(p[0],p[1],14)).join('')+tx(500,372,'Wood','class="ml it" text-anchor="middle"');
  s+='<circle cx="320" cy="252" r="8" fill="var(--ink)"/>'+tx(332,266+10*z,'Signpost','class="ml"')+'<path d="M296 462h48" stroke="var(--ink)" stroke-width="5"/>'+tx(352,464,'Main gate','class="ml"');
  s+=lt('A',268,400)+lt('B',372,400)+lt('C',258,298)+lt('D',26,252)+lt('E',594,252)+lt('F',364,208)+lt('G',276,134)+lt('H',368,34);
  return s+'</svg>';
}
function drawFig(f,W){
  if(f.type==='line')return lineFig(f,W);if(f.type==='bar')return barFig(f,W);if(f.type==='pie')return pieFig(f,W);if(f.type==='table')return tableFig(f);if(f.type==='process')return processFig(f);
  if(f.type==='multi')return drawFig(f.a,W)+drawFig(f.b,W);
  if(f.type==='map')return f.id==='marsh'?marsh(W):'<div class="maps"><figure><figcaption>1980</figcaption>'+harbour(false)+'</figure><figure><figcaption>Today</figcaption>'+harbour(true)+'</figure></div>';
  return '';
}
const figRO=new ResizeObserver(es=>{for(const e of es){const el=e.target,w=Math.floor(e.contentRect.width);if(w>40&&Math.abs(w-(el._w||0))>3){el._w=w;el.innerHTML=drawFig(el._f,w)}}});
function figure(el,f){el._f=f;el._w=0;const w=Math.floor(el.clientWidth);if(w>40){el._w=w;el.innerHTML=drawFig(f,w)}figRO.observe(el)}
// The figure's numbers as text, for the marker.
function figText(f){
  if(f.type==='line')return 'Line graph ('+f.unit+'). Years: '+f.x.join(', ')+'\n'+f.s.map(s=>s.n+': '+s.v.join(', ')).join('\n');
  if(f.type==='bar')return 'Bar chart ('+f.unit+'). Categories: '+f.cats.join(', ')+'\n'+f.s.map(s=>s.n+': '+s.v.join(', ')).join('\n');
  if(f.type==='pie')return 'Pie charts (%). Categories: '+f.n.join(', ')+'\n'+f.pies.map(p=>p.t+': '+p.v.join(', ')).join('\n');
  if(f.type==='table')return 'Table\n'+[f.cols,...f.rows].map(r=>r.join(' | ')).join('\n');
  if(f.type==='process')return 'Process diagram\n'+f.bands.map(([n,a,b])=>n+':\n'+f.steps.slice(a,b).map(s=>s.t+': '+s.d).join('\n')).join('\n');
  if(f.type==='multi')return figText(f.a)+'\n\n'+figText(f.b);
  return 'Two maps of a harbour.\n1980: road from the north down to the waterfront; fish market west of the road on the waterfront; warehouse north of the market; boat repair yard east of the road on the waterfront; field in the north-east; short jetty at the end of the road; fishing boats in the water.\nToday: same road; the market building is now restaurants; the warehouse is apartments; the repair yard is a museum; the field is a car park; the jetty is longer with a ferry terminal at its end; a cycle path with trees runs along the waterfront; no fishing boats.';
}
