import {STUDY,PORTS,OBJECTIVES_URL,IANA_URL} from './study-data.js';
import {escapeHTML as esc} from './case-view.js';

const randSort=(items,random=Math.random)=>{
 const result=[...items];for(let i=result.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;
};
export function objectiveFromHash(hash){
 const m=String(hash).match(/^#study\/([1-5]\.\d)$/);return m&&Object.hasOwn(STUDY,m[1])?m[1]:null;
}
export function portQuestions({family='',direction='port',limit=8,random=Math.random,only=null}={}){
 const forward=direction!=='service';
 const selected=only??(family?PORTS.filter(p=>p.family===family):PORTS);
 return randSort(selected,random).slice(0,limit).map(card=>{
  const answer=forward?card.endpoint:card.service;
  const invert=forward?'endpoint':'service';
  const other=randSort(PORTS.filter(p=>p!==card),random).map(p=>p[invert]).filter(p=>p!==answer);
  const answers=randSort([answer,...[...new Set(other)].slice(0,3)],random);
  return {card,answer,answers,prompt:forward?`Which common port and transport match ${card.service}?`:`Which service commonly uses ${card.endpoint}?`};
 });
}
export function objectiveStudyLink(id,label='Review objective '+id){
 return Object.hasOwn(STUDY,id)?`<a class="tiny study-link" href="#study/${esc(id)}">${esc(label)}</a>`:'';
}
function lessonSection(id,caseCount,active){
 const row=STUDY[id];
 return `<section class="panel lesson-card"><div class="eyebrow">LESSON · OBJECTIVE ${esc(id)}</div>
 <h2>${esc(row.title)}</h2><p>${esc(row.lesson)}</p>
 <div class="lesson-recall"><h3>Explain it before you reveal it</h3><p>${esc(row.prompt)}</p>
 <details><summary>Reveal the reasoning</summary><p>${esc(row.answer)}</p></details></div>
 ${active?`<p class="muted">You have a saved session. Submit it before starting another, or <a href="#session">return to your session</a>.</p>`:''}
 <div class="actions"><button type="button" class="primary" data-start="adaptive" data-domain="${id[0]}" data-objective="${esc(id)}">Practice objective ${esc(id)} →</button>
 ${caseCount?`<button type="button" data-start="pbq" data-domain="${id[0]}" data-objective="${esc(id)}">Practice a case for ${esc(id)} →</button>`:''}
 <a href="${OBJECTIVES_URL}#page=${row.page}" target="_blank" rel="noopener noreferrer">Official objective reference</a></div></section>`;
}
export function studyHTML(id=null,{caseCount=0,active=false}={}){
 const nav=Object.values(STUDY).map(o=>`<a class="study-objective" data-study-card href="#study/${esc(o.id)}"><b>${esc(o.id)}</b> ${esc(o.title)}</a>`).join('');
 return `<div class="page-title"><div class="eyebrow">LEARN · RETRIEVE · APPLY</div><h1>Study the decision.</h1><p class="muted">Read a short lesson, explain the example in your own words, then practice that objective on a different item. Review is separate from your exam-readiness score.</p></div>
 ${id?lessonSection(id,caseCount,active):''}
 <section class="panel"><h2>All 28 study objectives</h2><label for="study-search">Find an objective by topic or number</label>
 <input id="study-search" type="search" placeholder="Try exfiltration, RTO, technical debt or 4.7">
 <p class="tiny muted" id="study-count" aria-live="polite">28 objectives</p><div class="study-index">${nav}</div></section>
 <section class="panel" id="port-drill"><div class="eyebrow">ACTIVE RECALL</div><h2>Protocol and port practice</h2><p>Choose a family, say the answer before looking at the choices, then flip the direction. Replay only the misses when you finish. Ports are common defaults, not proof of what a service actually runs.</p>
 <div class="drill-settings">
 <label>Protocol family <select id="drill-family"><option value="">Mixed families</option>${[...new Set(PORTS.map(p=>p.family))].map(f=>`<option>${esc(f)}</option>`).join('')}</select></label>
 <label>Question direction <select id="drill-direction"><option value="port">Service to port</option><option value="service">Port to service</option></select></label>
 <button type="button" id="drill-start">Start practice round</button>
 </div><div id="drill-result" class="lesson-recall"></div>
 <details class="clear-space"><summary>Show the quick reference</summary><div class="table-scroll"><table><thead><tr><th>Service</th><th>Common port / transport</th><th>Use</th></tr></thead><tbody>${PORTS.map(p=>`<tr><td>${esc(p.service)}</td><td>${esc(p.endpoint)}</td><td>${esc(p.cue)}</td></tr>`).join('')}</tbody></table></div></details>
 <p class="tiny"><a href="${IANA_URL}" target="_blank" rel="noopener noreferrer">IANA service and port registry</a> · See the ${objectiveStudyLink('4.5','4.5 secure-protocol lesson')} for choosing a service in context.</p></section>`;
}
export function bindStudy(root){
 const select=id=>root.querySelector('#'+id);
 const lookup=select('study-search'), count=select('study-count'), links=[...root.querySelectorAll('[data-study-card]')];
 const key=str=>String(str).toLowerCase().replace(/[^a-z0-9.]+/g,' ').trim();
 lookup?.addEventListener('input',()=>{
  const words=key(lookup.value).split(' ').filter(Boolean);let visible=0;
  for(const link of links){
   const lesson=STUDY[objectiveFromHash(link.hash)];
   const text=key(Object.values(lesson).join(' '));
   const match=words.every(w=>text.includes(w));link.hidden=!match;if(match)visible++;
  }
  count.textContent=visible?visible+' '+(visible===1?'objective':'objectives'):'No matches. Try a different term or objective number.';
 });
 const result=select('drill-result');
 if(!result)return;
 let list=[],index=0,score=0,misses=[],answered=false,drillDirection='port';
 function start(only=null){
  drillDirection=select('drill-direction').value;
  list=portQuestions({family:select('drill-family').value,direction:drillDirection,only});
  index=0;score=0;misses=[];draw(true);
 }
 function draw(focus=false){
  answered=false;const q=list[index];
  if(!q){
   result.innerHTML=`<h3 tabindex="-1">Round complete: ${score} of ${list.length}</h3>${misses.length?`<p>Review: ${esc(misses.map(c=>c.service+' '+c.endpoint).join('; '))}</p><button type="button" id="drill-replay">Replay misses</button>`:'<p>Try the reverse direction without checking the quick reference.</p>'}`;
   select('drill-replay')?.addEventListener('click',()=>start([...misses]));
  } else {
   result.innerHTML=`<p class="tiny muted">Item ${index+1} of ${list.length} · ${score} correct</p><h3 tabindex="-1">${esc(q.prompt)}</h3>
   <div class="drill-options">${q.answers.map((a,j)=>`<button type="button" data-choice="${j}">${esc(a)}</button>`).join('')}</div>
   <p class="drill-feedback" role="status" aria-live="polite"></p><button type="button" id="drill-next" hidden>${index+1===list.length?'See round result':'Next item'}</button>`;
   const options=[...result.querySelectorAll('[data-choice]')], feedback=result.querySelector('.drill-feedback'), next=select('drill-next');
   for(const button of options)button.onclick=()=>{
    if(answered)return;answered=true;const correct=q.answers[Number(button.dataset.choice)]===q.answer;
    if(correct)score++;else misses.push(q.card);
    for(const b of options)b.disabled=true;
    feedback.textContent=(correct?'Correct. ':'Answer: '+q.answer+'. ')+q.card.cue;
    feedback.classList.add(correct?'good':'warn');next.hidden=false;next.focus();
   };
   next.onclick=()=>{index++;draw(true);};
  }
  if(focus)result.querySelector('h3')?.focus();
 }
 select('drill-start').onclick=()=>start();
}
