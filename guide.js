// The Guide: study stages, notes, practice links and sources. Static text written for this app.
(function(){
const a=(u,t)=>'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';
const go=(k,t)=>'<button type="button" class="lk" data-go="'+k+'">'+t+'</button>';

// do: lines of html; go: [action, label] buttons; exit: plain-text checks.
window.STAGES=[
{name:'See the test',short:'Know what is coming before you study anything',
 do:['Read “The whole test in one minute” and the four section notes below.','Go through the test rules cards once.','Click through the official demo on your laptop, because the real test is on a computer.','Leave tests 1 and 2 here closed for now. You get only one honest first try at each.'],
 go:[['notes:n-minute','One-minute note'],['cards:rules','Test rules cards'],['notes:n-links','Official demos']],
 exit:['You can say what happens in each section without looking','You know what “ONE WORD ONLY” and “Not Given” mean in practice']},
{name:'Find your real level',short:'One timed go at each skill, no preparation',
 do:['Reading test 1 and Listening test 1, timed, in one sitting each.','One Writing test (both tasks, 60 minutes), then have it marked.','One Speaking test, answered out loud.','Use a laptop for Reading and Writing if you can.'],
 go:[['test:R1','Reading test 1'],['test:L1','Listening test 1'],['write','Writing test'],['speak','Speaking test']],
 exit:['All four pencils on Home have a band','You know which question types cost you the most']},
{name:'Fix what costs marks',short:'One Writing answer a week, plus your own mistakes',
 do:['Write one Task 2 answer a week. In a lighter week, add a Task 1.','After each marking, first ask: did I answer every part of the question? Then rewrite the weakest paragraph.','Once a week, go over the cards you missed.','In Reading and Listening, check each wrong answer against the line that proves it. When a section reaches about 33 out of 40, stop drilling it.'],
 go:[['skill:W','Writing tasks'],['cards:weak','Cards you missed'],['skill:R','Reading']],
 exit:['Reading and Listening at about 33 out of 40, Writing at about 7','Or three weeks left before the test. Move on then, whatever the scores say']},
{name:'One full mock',short:'The real length and order, once',
 do:['Listening, Reading and Writing back to back with no break. The real test takes 2 hours 32 minutes. The mock here is about 10 minutes shorter.','Add a Speaking test on another day, on a video call if you can.','A second mock is optional. Take it only if timing or one section went wrong.'],
 go:[['mock','Start the full mock'],['notes:n-links','Official practice']],
 exit:['You finished one, and you know how you want to split your time']},
{name:'Test week',short:'Rest, and sort the paperwork',
 do:['Two or three short warm-ups. Nothing new.','Reread your last marked essay.','Check your ID, the address, the arrival time and whether Speaking is on another day.','Leave the day before free.'],
 go:[['notes:n-day','Test day notes'],['cards:all','A quick mixed run']],
 exit:['Your bag is packed the night before, and you have slept']}
];

const T=(h,rows)=>'<div class="scroll"><table class="gt"><thead><tr>'+h.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((x,i)=>i?'<td>'+x+'</td>':'<th scope="row">'+x+'</th>').join('')+'</tr>').join('')+'</tbody></table></div>';
const bar=(k,n,m,t)=>'<div class="tl s-'+k+'"><b>'+n+'</b><span class="tb2"><i style="width:'+Math.round(m/60*100)+'%"></i></span><em>'+t+'</em></div>';

window.NOTES=[
{id:'n-minute',title:'The whole test in one minute',tag:'Start here',html:
 '<div class="tline">'+bar('L','Listening',32,'30 min + 2 to check')+bar('R','Reading',60,'60 min')+bar('W','Writing',60,'60 min')+bar('S','Speaking',14,'about 11 to 14 min')+'</div>'
 +'<ul><li><b>It’s on a computer.</b> You type everything, essays included. Paper IELTS is being phased out, so book the computer test.</li>'
 +'<li><b>Listening, Reading and Writing run back to back with no break,</b> and not always in that order.</li>'
 +'<li><b>Speaking is a live conversation with an examiner,</b> usually in person, sometimes by video call. It can be up to a week before or after the rest.</li>'
 +'<li><b>You get a band from 0 to 9 for each section</b> and an overall band, which is the average.</li>'
 +'<li><b>Being fluent isn’t the same as scoring 7.</b> Writing is the lowest section even for people who grew up speaking English, who average about 6.5. Half of its mark is for answering the task and organizing it.</li></ul>'},

{id:'n-listen',title:'Listening',tag:'30 min · 40 questions',sk:'L',html:
 T(['Part','You hear'],[['1','Two people, everyday: a booking, a lost item'],['2','One person, everyday: a tour, a local talk'],['3','Students or a tutor discussing coursework'],['4','A university lecture, no pause in the middle']])
 +'<h3>What fluent people get wrong</h3><ul>'
 +'<li><b>They hear the answer and misspell it.</b> A misspelled answer scores zero.</li>'
 +'<li><b>They write the first answer they hear.</b> Speakers correct themselves: “Tuesday. No, it’s moved to Thursday.”</li>'
 +'<li><b>They relax.</b> Each recording plays once. Miss one, let it go, and find the next.</li></ul>'
 +'<h3>What to do</h3><ul>'
 +'<li>Use the reading time to predict each gap: noun, number, plural, name?</li>'
 +'<li>Expect a paraphrase. The question says “staff”, the speaker says “the people who work here”.</li>'
 +'<li>In multiple choice, all the options get mentioned. Listen for the one that survives.</li>'
 +'<li>Check plurals and word limits in the last two minutes.</li></ul>'
 +'<p>'+go('part:l1p1','Try part 1')+go('cards:num','Numbers and names')+'</p>'},

{id:'n-read',title:'Reading',tag:'60 min · 40 questions',sk:'R',html:
 '<p>Three long passages, each harder than the last, and 40 questions. No extra time at the end.</p>'
 +'<h3>A split that works</h3><p>About 17 minutes, 20 minutes and 23 minutes. If a question takes more than 90 seconds, guess, flag it and move on.</p>'
 +'<h3>True, False, Not Given</h3><ul>'
 +'<li><b>True:</b> the passage says it, in other words.</li><li><b>False:</b> the passage says the opposite, or makes it impossible.</li><li><b>Not Given:</b> you can’t tell from the passage, even if you happen to know.</li></ul>'
 +'<p>Strong readers fail here because they fill gaps without noticing. Test yourself: can you put your finger on the words that prove it? If not, it’s Not Given.</p>'
 +'<h3>By question type</h3><ul>'
 +'<li><b>Headings:</b> what is the whole paragraph for? Ignore headings that match one detail.</li>'
 +'<li><b>Gaps:</b> copy the word exactly from the passage and obey the limit.</li>'
 +'<li><b>Matching information:</b> not in order, so leave it until you know the passage.</li>'
 +'<li><b>Most other types follow the order of the text.</b> Use that to know where to look.</li></ul>'
 +'<p>'+go('part:r1p1','Try a passage')+go('cards:tfng','Not Given cards')+'</p>'},

{id:'n-write1',title:'Writing Task 1: the report',tag:'20 min · 150+ words',sk:'W',html:
 '<p>You describe a graph, table, process or map to someone who can’t see it. No opinions, no reasons.</p>'
 +'<h3>A shape you can use every time</h3><ol>'
 +'<li><b>What it shows.</b> One sentence, in your own words.</li>'
 +'<li><b>Overview.</b> The two biggest things, without figures. Missing this keeps your task score down however good the English is.</li>'
 +'<li><b>Details, part one.</b> Group what behaves alike, with figures.</li>'
 +'<li><b>Details, part two.</b> The contrast.</li></ol>'
 +'<h3>For an engineer</h3><ul>'
 +'<li>Don’t report every data point. Choosing is part of the score.</li>'
 +'<li>Don’t explain causes. If it isn’t in the figure, leave it out.</li>'
 +'<li>Get units right, and don’t mix up percent and percentage points.</li></ul>'
 +'<p>'+go('skill:W','Open the tasks')+go('cards:data','Describing data cards')+'</p>'},

{id:'n-write2',title:'Writing Task 2: the essay',tag:'40 min · 250+ words',sk:'W',html:
 '<p>Task 2 has more influence on your Writing band than Task 1, so protect its 40 minutes.</p>'
 +'<h3>First, find every part of the question</h3>'
 +T(['It says','You must'],[['To what extent do you agree?','State how far, and defend exactly that'],['Discuss both views and give your opinion','Three jobs: view A, view B, yours'],['Do the advantages outweigh…?','Weigh them. A list isn’t an answer'],['Why…? What can be done?','Answer both, at similar length']])
 +'<h3>Then plan for 2 to 3 minutes</h3><ul>'
 +'<li>One idea per paragraph, pushed further: claim, why, a concrete example, so what.</li>'
 +'<li>Your position in the introduction, still there in the middle, and the same at the end.</li>'
 +'<li>Two developed ideas beat four mentioned ones.</li></ul>'
 +'<h3>What holds fluent writers back</h3><ul>'
 +'<li><b>Answering a nearby question</b> instead of the one on the screen.</li>'
 +'<li><b>Sweeping claims:</b> “everyone”, “always”, “since the dawn of time”.</li>'
 +'<li><b>Memorized openings and linker ladders</b> (Firstly, Moreover, Furthermore). A wholly memorized answer can score 0.</li>'
 +'<li><b>Technical writing habits:</b> acronyms, bullet points, passive fog. The reader is a general reader.</li>'
 +'<li><b>No proofreading.</b> There’s no spellchecker. Keep the last 2 minutes.</li></ul>'
 +'<p>'+go('skill:W','Open the prompts')+go('cards:tone','Academic tone cards')+'</p>'},

{id:'n-speak',title:'Speaking',tag:'11 to 14 min',sk:'S',html:
 T(['Part','What happens'],[['1','4 to 5 minutes of easy questions about you'],['2','A topic card. 1 minute to prepare, then talk for up to 2'],['3','4 to 5 minutes of broader, more abstract discussion']])
 +'<h3>What is marked</h3><p>Four things, equally: fluency and coherence, vocabulary, grammar, and pronunciation. Being easy to understand counts. Having no accent doesn’t.</p>'
 +'<h3>What to do</h3><ul>'
 +'<li><b>Part 1:</b> two or three sentences. Answer, add a reason or a detail, stop.</li>'
 +'<li><b>Part 2:</b> note four words, not sentences. Tell one real story and keep going until you’re stopped.</li>'
 +'<li><b>Part 3:</b> move from “I” to “people”. Give a view, a reason, an example, then the other side.</li>'
 +'<li>Need a second? Say so naturally: “I’ve never really thought about that. I suppose…”</li></ul>'
 +'<h3>What holds fluent speakers back</h3><ul><li>Answers that are correct but tiny.</li><li>Rehearsed speeches. They sound rehearsed.</li><li>Mixing in Tagalog, or terms only Filipinos use, such as “CR” and “batchmate”.</li></ul>'
 +'<p>'+go('speak','Try a Speaking test')+go('cards:ph','Philippine English cards')+'</p>'},

{id:'n-score',title:'How it is scored',tag:'With a calculator',calc:true,html:
 '<h3>Marks to bands</h3>'+T(['Band','Listening','Reading'],[['5','16','15'],['6','23','23'],['7','30','30'],['8','35','35']])
 +'<p class="src">Average marks out of 40, from IELTS.org. They move slightly with each version of the test. For half bands and band 9, this app uses the table that preparation sites commonly publish, so treat every band here as an estimate.</p>'
 +'<h3>Overall band</h3><p>The average of the four, rounded to the nearest half. Averages ending in .25 and .75 go up. Try it:</p><div id="calc"></div>'
 +'<ul><li><b>For 7.0 with nothing under 6.5,</b> the lowest set that works is 7, 7, 6.5, 6.5.</li><li><b>For 8.0,</b> your four bands must add up to 31.</li>'
 +'<li><b>Don’t aim to land exactly on 6.5.</b> The same person can move about 0.4 of a band in Listening or Reading by chance alone.</li></ul>'},

{id:'n-78',title:'What separates a 7 from an 8',tag:'Writing and Speaking',html:
 '<h3>Writing</h3>'+T(['','Band 7','Band 8'],[['Task','Every part answered, clear position, ideas extended but sometimes too general','Every part answered in enough depth, ideas relevant and well supported'],['Organization','Logical and clear, linking a little over- or underused','Easy to follow, linking you hardly notice'],['Words','Flexible, some less common choices, a few slips','Wide and precise, rare slips'],['Grammar','Many sentences with no errors','Most sentences with no errors']])
 +'<h3>Speaking</h3>'+T(['','Band 7','Band 8'],[['Fluency','Long turns without effort, some searching for words','Pauses are about ideas, not language'],['Words','Flexible, some idiom, paraphrases well','Wide, precise and natural on any topic'],['Grammar','Error-free sentences are frequent','Most sentences are error-free']])
 +'<p class="src">My summary, partly from memory. Before test week, read the official versions once: '+a('https://ielts.org/cdn/ielts-downloadable-assets/ielts-guidance-and-support/ielts-guides/ielts-writing-band-descriptors.pdf','Writing')+' and '+a('https://ielts.org/cdn/ielts-downloadable-assets/ielts-guidance-and-support/ielts-guides/ielts-speaking-band-descriptors.pdf','Speaking')+'.</p>'},

{id:'n-day',title:'Test day',tag:'Check before you book',html:
 '<h3>Confirmed</h3><ul>'
 +'<li>No break between Listening, Reading and Writing. Eat and use the bathroom first.</li>'
 +'<li>Headphones, pencil and paper are provided. The section closes by itself when the clock reaches zero.</li>'
 +'<li>On screen: a countdown, a word counter in Writing, and the passage beside the questions in Reading.</li>'
 +'<li>Results usually come in 1 to 5 days. Scores are normally accepted for two years.</li></ul>'
 +'<h3>Check these on the booking page</h3><ul class="chk">'
 +'<li><b>When to book.</b> About a month ahead. IDP Philippines closes bookings three weeks before the test and gives you 48 hours to pay.</li><li><b>The fee.</b> British Council Philippines lists PHP 14,480 from January 1, 2027. IDP may differ.</li><li><b>Your ID.</b> Bring the same one you booked with, or you can lose the test and the fee. IDP Philippines takes a passport, the National ID card (not the paper or phone version), PRC, SSS, GSIS or UMID.</li><li><b>Speaking.</b> It may be on another day.</li><li><b>One Skill Retake.</b> You can redo one section within 60 days, but some schools don’t accept it. Ask first.</li></ul>'
 +'<p>'+a('https://www.britishcouncil.ph/exam/ielts/book-test','British Council Philippines')+' · '+a('https://ielts.idp.com/philippines/about/article-ielts-test-registration-procedure','IDP Philippines')+' · '+a('https://www.britishcouncil.org.tw/en/exam/ielts/test-day','British Council Taiwan')+' · '+a('https://ielts.org/take-a-test/preparation-resources/on-test-day','IELTS.org')+'</p>'}
];

window.LINKS=[
 ['Official',[
  ['IELTS.org samples by question type','18 Listening and Reading samples on the real kind of screen, with answer keys, plus full-length demos.','No clock in the demos, so set a timer. The full demos list no answer key.','https://www.ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test','Free'],
  ['IELTS Trial Test','Listening, Reading and Writing against the clock, marked by an official examiner. The best free check on your Writing.','Only at some centers, and feedback takes 13 days.','https://ielts.org/take-a-test/preparation-resources/ielts-trial-test','Free'],
  ['Scored Writing answers','Real candidates’ answers with bands and examiner comments. See why a band is given.','Four samples, from band 4 to 7.5.','https://ielts.org/cdn/computer-delivered-sample-tests-academic-writing/ielts-academic-writing-example-responses-to-parts-1-and-2-with-band-scores-and-examiner-comments.pdf','Free'],
  ['British Council practice tests','All four skills, with practical timing advice.','The online Writing samples are the same as on IELTS.org.','https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests/academic','Free'],
  ['IELTS Ready','More than 40 full mock tests and a study plan, by the British Council’s count.','Opens once you book a test with them.','https://takeielts.britishcouncil.org/prepare/ielts-ready','With booking'],
  ['Cambridge IELTS 21 Academic','The official practice-test book series. The closest thing to the real test, with answers.','Paid. Number 21 is the newest I found.','https://www.cambridge.org/us/cambridgeenglish/catalog/cambridge-english-exams-ielts/ielts-21-practice-tests/ielts-21-practice-tests-academic-students-book-answers-digital-pack','Paid'],
  ['Speaking sample tasks','What the topic cards and questions look like.','No recordings and no scores.','https://ielts.org/cdn/ielts-downloadable-assets/ielts-sample-tests/ielts-speaking-sample-tasks-2023.pdf','Free']]],
 ['Teachers’ sites (unofficial)',[
  ['IELTS Liz: essay types','A quick way to see what each kind of Task 2 question asks for.','One teacher’s view. Some pages are years old.','https://ieltsliz.com/types-of-ielts-essays/','Free'],
  ['IELTS Liz: sentences to avoid','Stock phrases that don’t help.','Check advice against the official criteria.','https://ieltsliz.com/ielts-writing-tips-sentences-to-avoid/','Free'],
  ['IELTS Advantage: Task 2','Aimed at high bands.','A coaching business, so expect some selling.','https://www.ieltsadvantage.com/writing-task-2/','Free']]]
];
window.LINKFOOT='I opened the IELTS.org sample and Trial Test pages and the British Council Writing page. The other links came from those pages or from search results. Skip free copies of Cambridge books: they are probably unlicensed, and an error in a copied answer key would mislead you.';

window.SOURCES=[
 ['Format, no breaks, Speaking date',"https://www.britishcouncil.org.tw/en/exam/ielts/which-test/academic",'British Council Taiwan'],
 ['Computer test, 2-minute check, results',"https://takeielts.britishcouncil.org/blog/ielts-on-paper-vs-computer-how-to-choose",'British Council'],
 ['End of paper IELTS',"https://ielts.idp.com/about/news-and-articles/article-updates-to-ielts-test-delivery",'IDP'],
 ['Marks, bands, rounding, criteria',"https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail",'IELTS.org'],
 ['Margin of error',"https://ielts.org/researchers/our-research/test-statistics",'IELTS.org'],
 ['Writing rules (copied and memorized text)',"https://ielts.org/cdn/ielts-downloadable-assets/ielts-guidance-and-support/ielts-guides/ielts-writing-band-descriptors.pdf",'IELTS.org, May 2023'],
 ['Fee and results in the Philippines',"https://www.britishcouncil.ph/exam/ielts/dates-fees-locations",'British Council Philippines'],
 ['ID and booking in the Philippines',"https://ielts.idp.com/philippines/about/article-ielts-test-registration-procedure",'IDP Philippines'],
 ['One Skill Retake',"https://ielts.org/cdn/ielts-downloadable-assets/ielts-guidance-and-support/ielts-for-teachers/ielts-teachers-guide.pdf",'IELTS.org Teacher’s Guide'],
 ['Average bands by first language, 2024–2025',"https://www.ieltsmentor.ai/guides/ielts-test-taker-statistics-2024-2025/",'IELTS Mentor, a copy of the official table'],
 ['20 and 40 minutes, planning, proofreading',"https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests/academic/writing",'British Council']
];
window.SRCFOOT='Checked on December 24, 2026. Standard knowledge I didn’t confirm on an official page: recordings play once, ten questions per Listening part, no pause in part 4, spelling and word-limit rules, no spellchecker, the full list of question types, and the detail in the band 7 and 8 table. The average Writing band for first-language English speakers comes from a copy of the official table, because I couldn’t open the original. Master IELTS is an independent practice app. It isn’t made, approved or endorsed by the IELTS partners.';
})();
