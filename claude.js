// Everything that asks Claude: marking writing and speaking, writing new sets, explaining an answer.
'use strict';
let SAMPLE=null,TTS=null,DICT=null;
const AIERR={rate_limited:'Claude is busy, or you have reached your usage limit. Your work is saved. Try again later.',not_granted:'You haven’t allowed this app to use Claude. Your work is saved.',sampling_disabled:'Claude isn’t available for this account.',session_expired:'Please sign in to Claude again.',refused:'Claude declined to answer that. Try changing the text.',invalid_json:'Claude’s answer came back broken. Try again.',cancelled:''};
const aiErr=e=>AIERR[e&&e.code]??'Something went wrong on the way to Claude. Your work is saved. Try again.';

// Public band descriptors, summarized. Writing (May 2023) and Speaking.
const RUB_W=`Task (Task Achievement in Task 1, Task Response in Task 2)
9: fully and appropriately satisfies the task; in Task 2 a fully developed position answers the question directly, ideas fully extended and well supported.
8: covers requirements well with occasional omissions; Task 1 key features skilfully selected, clearly presented and illustrated; Task 2 clear, well-developed position with relevant, extended, supported ideas.
7: Task 1 clear overview, data appropriately grouped, main trends or differences identified, key features could be more fully illustrated; Task 2 main parts addressed, clear developed position, main ideas extended but may over-generalize or lack focus.
6: Task 1 relevant overview attempted, key features adequately covered, some detail irrelevant, missing or inaccurate; Task 2 main parts addressed though some more than others, position relevant but conclusions may be unclear or repetitive, some ideas insufficiently developed.
5: Task 1 no clear overview, mechanical listing of detail, or data not supported by figures; Task 2 task only partly addressed, position expressed but development unclear, ideas limited.
4: minimal or tangential response; position hard to find; Task 1 few key features or confused.
Coherence and cohesion
9: effortless to follow, cohesion rarely attracts attention, paragraphing skilful. 8: logical sequence, cohesion well managed, occasional lapses, sufficient and appropriate paragraphing. 7: logically organized, clear progression, range of cohesive devices with some under- or over-use, paragraphing generally effective. 6: generally coherent, clear overall progression, cohesion within or between sentences faulty or mechanical, paragraphing not always logical. 5: organization evident but not wholly logical, repetitive or inaccurate linking, paragraphing may be inadequate. 4: no clear progression.
Lexical resource
9: full flexibility and precise use, natural and sophisticated control, minor errors extremely rare. 8: wide resource used fluently and flexibly for precise meaning, skilful uncommon items with occasional inaccuracies, occasional spelling or word-formation errors. 7: sufficient for some flexibility and precision, some less common or idiomatic items, some awareness of style and collocation, few errors. 6: generally adequate and appropriate, range restricted or imprecise, some spelling or word-formation errors that don't impede. 5: limited but minimally adequate, frequent simplification or repetition, noticeable errors. 4: limited and inadequate, or memorized formulaic language.
Grammatical range and accuracy
9: wide range with full flexibility and control, minor errors extremely rare. 8: wide range flexibly and accurately used, majority of sentences error-free, occasional non-systematic errors. 7: variety of complex structures with some flexibility, error-free sentences frequent, a few errors persist. 6: mix of simple and complex forms, complex ones less accurate, errors rarely impede. 5: limited range, frequent errors in complex sentences. 4: very limited, errors predominate.
Fixed rules: 20 words or fewer is band 1. Text copied from the question is ignored. A wholly memorized answer scores 0.`;
const RUB_S=`Fluency and coherence
9: fluent, pauses only to prepare content, fully coherent and appropriately extended. 8: fluent with very occasional repetition or self-correction, develops topics coherently and relevantly. 7: long turns without noticeable effort, some hesitation or repair that shows language search, flexible connectives. 6: willing to speak at length but coherence sometimes lost through hesitation, repetition or self-correction. 5: relies on repetition and slow speech to keep going, over-uses simple connectives.
Lexical resource
9: total flexibility and precision in all contexts, accurate idiom. 8: wide resource readily and flexibly used, skilful less common and idiomatic items despite occasional inaccuracy, effective paraphrase. 7: flexible across topics, some less common and idiomatic items and awareness of style and collocation with inappropriacies, effective paraphrase. 6: sufficient to discuss topics at length, inappropriate use occurs but meaning clear. 5: manages topics with limited flexibility.
Grammatical range and accuracy
9: precise and accurate apart from mistakes characteristic of native speech. 8: wide range flexibly used, majority of sentences error-free, occasional non-systematic errors. 7: range of structures used flexibly, error-free sentences frequent, some errors persist. 6: mix of short and complex forms, limited flexibility, errors frequent in complex structures but rarely impede. 5: basic forms fairly well controlled, complex ones usually contain errors.`;
const HOW=`Mark as an experienced IELTS examiner would. For each criterion give a whole number from 1 to 9: the highest band whose positive features are ALL shown. Use the whole scale. Give 8 or 9 when the features are there and 5 or lower when they are not, and do not settle on 6 or 7 to be safe. Look first at whether every part of the question gets a developed answer: clean English must not hide a thin answer, and a few slips must not sink a developed one. Quote only words that are really in the answer, exactly as written, and never invent an error. Philippine English forms that are non-standard internationally (for example "result to", "based from", "cope up with", "majority of" without an article, "researches") count as errors. British and American spelling are both fine if used consistently. Write to the test taker as "you", in plain US English, in short sentences.`;

const cl=(n,a,b)=>Math.max(a,Math.min(b,Math.round(Number(n)||a)));
function cleanMark(o,ks){
  if(!o||!Array.isArray(o.criteria))throw {code:'invalid_json'};
  const c=ks.map(k=>{const x=o.criteria.find(y=>y&&y.k===k);if(!x)throw {code:'invalid_json'};return {k,band:cl(x.band,1,9),why:String(x.why||''),next:String(x.next||'')}});
  return {c,fixes:(Array.isArray(o.fixes)?o.fixes:[]).filter(f=>f&&f.quote&&f.better).slice(0,5).map(f=>({quote:String(f.quote),better:String(f.better),why:String(f.why||''),type:String(f.type||'')})),first:String(o.first||''),good:(Array.isArray(o.good)?o.good:[]).slice(0,3).map(String),rewrite:String(o.rewrite||''),facts:(Array.isArray(o.facts)?o.facts:[]).slice(0,6).map(String)};
}
const SHAPE=ks=>`Reply with only one JSON object:
{"criteria":[${ks.map(k=>`{"k":"${k}","band":<whole number 1 to 9>,"why":"one or two sentences on what earned this band, with a short quote","next":"the one feature that blocked the next band up"}`).join(',')}],
"first":"the single change that would raise the score most, in one or two sentences",
"good":["up to 3 specific things done well"],
"fixes":[{"quote":"exact words from the answer, at most 15 words","better":"corrected or stronger version","why":"short reason","type":"grammar|word|spelling|punctuation|linking|tone|logic"}],
"rewrite":"RW"}
Give up to 5 fixes, the most damaging first. Real problems only, not matters of taste. If there are fewer, give fewer.`;
function askWriting(task,which,text){
  const n=words(text),t1=which==='t1';
  return HOW+'\n\n'+RUB_W+'\n\n---\nThis is IELTS Academic Writing '+(t1?'Task 1 (minimum 150 words, about 20 minutes)':'Task 2 (minimum 250 words, about 40 minutes)')+'.\n\nQUESTION\n'+(t1?task.prompt+' '+window.T1TAIL+'\n\nWHAT THE FIGURE SHOWS (exact data; readings within about 5% are fine)\n'+figText(task.fig):task.q+' '+task.ask)
   +'\n\nANSWER ('+n+' words)\n"""\n'+text+'\n"""\n\n'+(n<(t1?150:250)?'The answer is under the minimum length. Take into account how much less there is to assess.\n':'');
}
async function markWriting(task,which,text,signal){
  const t1=which==='t1',p=askWriting(task,which,text)
   +SHAPE(['task','cohesion','words','grammar']).replace('RW',t1?'the overview and the weakest body paragraph rewritten to band 8 or 9, keeping the writer’s own points':'the weakest body paragraph rewritten to band 8 or 9, keeping the writer’s own ideas and voice')
   +(t1?'\nAlso add "facts": a list of any figures, units or claims in the answer that do not match the data, or [].':'');
  return cleanMark(await SAMPLE.json(p,{modelTier:'complex',cache:false,signal}),['task','cohesion','words','grammar']);
}
const askSpeaking=turns=>HOW+'\n\n'+RUB_S+'\n\n---\nBelow is a transcript of an IELTS Speaking test. It was dictated or typed, so punctuation, capital letters and homophone slips are not the speaker’s errors, and pauses are missing. Ignore them. Judge fluency from development, coherence and the length of each turn. Pronunciation cannot be judged from text, so do not mention it.\n\n'
   +turns.map(t=>t.part+'\nEXAMINER: '+t.q+'\nCANDIDATE'+(t.sec?' ('+t.sec+' seconds)':'')+': '+(t.a||'(no answer)')).join('\n\n')+'\n\n';
async function markSpeaking(turns,signal){
  const p=askSpeaking(turns)+SHAPE(['fluency','words','grammar']).replace('RW','the weakest answer, rewritten as a natural spoken band 8 or 9 answer with the same ideas');
  return cleanMark(await SAMPLE.json(p,{modelTier:'complex',cache:false,signal}),['fluency','words','grammar']);
}
// The same marking request for a chat window, for when the app runs outside Claude.
const PLAIN=(n,part)=>`Reply in this order, in plain text:
1. The band for each of the ${n} criteria, with one or two sentences on why and what blocked the next band up.
2. The single change that would raise the score most.
3. Up to 5 fixes, the most damaging first: the exact words, a better version and a short reason.
4. ${part}, rewritten to band 8 or 9 with the same ideas.
5. A last line with the average of the ${n} bands, rounded to the nearest half band, as "Band: 6.5".`;
// One new practice set in the style of the test, checked before it is shown.
async function makeSet(k,types,topic,signal){
  const ask={tfng:'"tfng":[{"q":"statement","a":"TRUE|FALSE|NOT GIVEN","ref":"exact words from the text that prove it, or empty for NOT GIVEN","why":"one sentence"}] (6 items, in text order, at least 2 of them NOT GIVEN, none answerable by general knowledge)',
   gap:'"gap":[{"s":"a sentence or note with ___ where the word goes","a":"ONE word exactly as it appears in the text","ref":"exact words from the text containing it","why":"one sentence"}] (5 items, in text order, paraphrasing the text)',
   mc:'"mc":[{"q":"question or stem","o":["","","",""],"a":0,"ref":"exact words from the text","why":"one sentence that also says why the best wrong option fails"}] (4 items, "a" is the index of the right option)',
   headings:'"headings":{"list":["9 short headings, 3 of which fit no paragraph"],"a":[index of the right heading for each paragraph, in order],"why":["one sentence for each paragraph"]}'};
  const r=k==='R',p=r
   ?'Write a new IELTS Academic Reading passage and questions. Topic: '+(topic||'any general academic subject that is rarely used in IELTS books')+'. About 650 to 750 words in exactly 6 paragraphs, in the style of a good magazine article for general readers. Use only facts you are sure of, and avoid invented studies, people and numbers. Do not copy any published text.\nQuestions must be answerable from the text alone, with exactly one defensible answer.\nReply with only one JSON object: {"title":"","paras":["","","","","",""],'+types.map(t=>ask[t]).join(',')+'}'
   :'Write a new IELTS Listening '+(topic?'recording about '+topic:'recording')+'. '+(types[0]==='p4'?'It is Part 4: one lecturer, about 550 words, an academic subject, only facts you are sure of.':'It is Part 1: an everyday phone call between two people, about 450 words, with at least two answers that a speaker first gets wrong and then corrects, one spelled-out surname and one number.')+' Natural spoken English with contractions.\nThen 10 gaps in the order they are heard. Each answer is ONE WORD AND/OR A NUMBER, said clearly in the recording, and each gap line paraphrases what is said.\nReply with only one JSON object: {"title":"","scene":"You will hear ...","lines":[["A","text"],["B","text"]],"gaps":[{"s":"Label or note with ___","a":["answer","other accepted form"],"why":"one sentence"}]}. Use speaker "A" only for a lecture. Write numbers and spelled names the way they are spoken.';
  const o=await SAMPLE.json(p,{cache:false,signal});
  const id='x'+uid(),part={id,k,ai:true,title:String(o.title||'New set').slice(0,90),groups:[],key:{},why:{},ref:{}};let n=1;
  if(r){
    const ps=(o.paras||[]).map(String).filter(Boolean),txt=norm(ps.join(' '));if(ps.length<4)throw {code:'invalid_json'};
    part.text=ps.map((t,i)=>['ABCDEFGH'[i],t]);part.level='Written by Claude';
    const has=s=>s&&txt.includes(norm(s));
    if(o.headings&&Array.isArray(o.headings.list)&&Array.isArray(o.headings.a)&&o.headings.a.length===ps.length){const R=['i','ii','iii','iv','v','vi','vii','viii','ix','x','xi'],L=o.headings.list.slice(0,11);
      if(o.headings.a.every(x=>L[x]!==undefined)&&new Set(o.headings.a).size===ps.length){const s=n;ps.forEach((_,i)=>{part.key[n]=[R[o.headings.a[i]]];part.why[n]=String((o.headings.why||[])[i]||'');n++});
        part.groups.push({type:'headings',q:[s,n-1],head:'Choose the correct heading for each paragraph.',o:L.map((h,i)=>[R[i],String(h)]),items:ps.map((_,i)=>({n:s+i,q:'Paragraph '+'ABCDEFGH'[i]}))})}}
    const tf=(o.tfng||[]).filter(x=>x&&x.q&&['TRUE','FALSE','NOT GIVEN'].includes(x.a)&&(x.a==='NOT GIVEN'||has(x.ref)));
    if(tf.length){const s=n,it=tf.map(x=>{part.key[n]=[x.a];part.why[n]=String(x.why||'');if(x.a!=='NOT GIVEN')part.ref[n]=String(x.ref);return {n:n++,q:String(x.q)}});part.groups.push({type:'tfng',q:[s,n-1],head:'Do the following statements agree with the information in the passage?',items:it})}
    const gp=(o.gap||[]).filter(x=>x&&/_{2,}/.test(x.s)&&x.a&&words(x.a)===1&&has(x.ref)&&norm(x.ref).includes(norm(x.a)));
    if(gp.length){const s=n,b=gp.map(x=>{part.key[n]=[String(x.a)];part.why[n]=String(x.why||'');part.ref[n]=String(x.ref);return String(x.s).replace(/_{2,}/,'[['+(n++)+']]')});part.groups.push({type:'gap',q:[s,n-1],head:'Complete the sentences below.',limit:'ONE WORD ONLY from the passage',words:1,layout:'sentences',body:b})}
    const mc=(o.mc||[]).filter(x=>x&&x.q&&Array.isArray(x.o)&&x.o.length===4&&x.o[x.a]!==undefined&&has(x.ref));
    if(mc.length){const s=n,it=mc.map(x=>{const ord=shuffle([0,1,2,3]);part.key[n]=['ABCD'[ord.indexOf(Number(x.a))]];part.why[n]=String(x.why||'');part.ref[n]=String(x.ref);return {n:n++,q:String(x.q),o:ord.map(i=>String(x.o[i]))}});part.groups.push({type:'mc',q:[s,n-1],head:'Choose the correct letter, A, B, C or D.',items:it})}
  }else{
    const ls=(o.lines||[]).filter(l=>Array.isArray(l)&&l[1]).map(l=>[l[0]==='B'?'B':'A',String(l[1]).slice(0,1900)]),said=norm(ls.map(l=>l[1]).join(' '));if(ls.length<3)throw {code:'invalid_json'};
    part.cast={A:['Speaker A'],B:['Speaker B']};part.script=ls;part.scene=String(o.scene||'You will hear a recording.');part.kind='Written and read by Claude';
    const g=(o.gaps||[]).filter(x=>x&&/_{2,}/.test(x.s)&&Array.isArray(x.a)&&x.a[0]);
    const b=g.map(x=>{part.key[n]=x.a.map(String);part.why[n]=String(x.why||'');const li=ls.findIndex(l=>x.a.some(a=>norm(l[1]).includes(norm(a))));if(li>=0)(ls[li][2]=ls[li][2]||n);return String(x.s).replace(/_{2,}/,'[['+(n++)+']]')});
    if(b.length)part.groups.push({type:'gap',q:[1,n-1],head:'Complete the notes below.',limit:'ONE WORD AND/OR A NUMBER',words:1,layout:'sentences',body:b});
  }
  if(n<6)throw {code:'invalid_json'};
  part.q=[1,n-1];part.n=1;return part;
}
// A short explanation of one missed question.
async function explain(p,n,ans,onText,signal){
  const g=p.groups.find(g=>n>=g.q[0]&&n<=g.q[1]),it=(g.items||[]).find(i=>i.n===n);
  const src=p.k==='R'?p.text.map(x=>Array.isArray(x)?x[0]+'. '+x[1]:x).join('\n\n'):p.script.filter(r=>r[0]!=='_').map(r=>(p.cast[r[0]]||[r[0]])[0]+': '+r[1]).join('\n');
  const q=(it?it.q+(it.o?' Options: '+it.o.map((o,i)=>'ABCD'[i]+') '+o).join('; '):''):(g.body||[]).flat().find(l=>String(l).includes('[['+n+']]')))||g.text||'';
  return SAMPLE('You are helping a fluent English speaker prepare for IELTS Academic. Explain in at most 110 words, in plain US English, why the right answer to this question is right and why their answer is not. Quote the few words of the text that settle it, name the trap, and end with one habit that avoids it next time. No headings, no lists. If their answer is really defensible, say so.\n\nTEXT\n'+src+'\n\nQUESTION '+n+' ('+(TYPE[typeOf(g)]||'')+'): '+q+(g.o&&g.type!=='multi'?'\nOptions: '+g.o.map(o=>o.join(' ')).join('; '):'')+(g.type==='multi'?'\nOptions: '+g.o.map((o,i)=>'ABCDE'[i]+') '+o).join('; '):'')+'\nRIGHT ANSWER: '+p.key[n].join(' or ')+'\nTHEIR ANSWER: '+(ans||'(blank)'),{onText,signal});
}
