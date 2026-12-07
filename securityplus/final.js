import {TARGET,validExam} from './engine.js?v=final-a-1';
import {STUDY} from './study-data.js';
import {escapeHTML as esc} from './case-view.js';

export function finalStatus(history=[],now=Date.now()){
 const first=history.find(a=>a.mode==='final');
 if(!first)return {label:'Final not attempted',level:'neutral',gaps:[],attempt:null};
 const gaps=[];
 if(!validExam(first)||first.result?.rows?.length!==90||first.result?.rows?.some(r=>!r.fresh)||first.result?.domains?.length!==5)gaps.push('A valid, fully first-seen timed attempt');
 if(first.closedBook!==true)gaps.push('Confirm the attempt was closed-book');
 if(first.ended>now||now-first.ended>TARGET.days*86400000)gaps.push('Result is older than the 30-day readiness window or has an invalid timestamp');
 const score=first.result?.score, pbq=first.result?.pbq;
 if(!(score>=TARGET.overall))gaps.push('Overall below 85%');
 if(!(pbq>=TARGET.pbq))gaps.push('PBQs below 75%');
 for(const d of first.result?.domains??[])if(!(d.score>=TARGET.domain))gaps.push('Domain '+d.id+' below 75%');
 return {label:gaps.length?'Final benchmark not met':'Final benchmark met',level:gaps.length?'warn':'good',gaps,attempt:first};
}
export function courseEvidence(history=[]){
 const byId=new Map(Object.keys(STUDY).map(id=>[id,[]]));
 // Only first-seen practice questions qualify; drills and reserved final answers do not.
 for(const attempt of history)if(['exam','adaptive','pbq'].includes(attempt.mode))
  for(const row of attempt.result?.rows??[])if(row.fresh&&byId.has(row.objective)&&!byId.get(row.objective).some(r=>r.id===row.id))byId.get(row.objective).push(row);
 return [...byId].map(([id,rows])=>{
  const recent=rows.slice(-5), n=recent.length;
  const score=n?recent.reduce((s,r)=>s+r.score,0)/n:null;
  return {id,n,score,state:n<2?'Need practice evidence':score>=.75?'Practice target met':'Review and retest'};
 });
}
const percent=v=>Number.isFinite(v)?Math.round(v*100)+'%':'—';
export function finalHTML({history=[],active=null}={}){
 const result=finalStatus(history);
 const evidence=courseEvidence(history);
 const met=evidence.filter(r=>r.state==='Practice target met').length;
 const action=active?.mode==='final'?'<a class="button-link primary" href="#session">Resume final assessment</a>':
  active?'<p class="muted">Submit your saved practice session first. <a href="#session">Return to it</a>.</p>':
  result.attempt?'<button type="button" data-action="review-held-final">Review my original final</button>':
  '<button type="button" class="primary" data-start="final">Start the reserved final →</button>';
 return `<div class="page-title"><div class="eyebrow">SY0-701 · CAPSTONE</div><h1>Final assessment</h1><p>Use this final to test transfer after studying, not to learn the questions. It contains <b>90 original items, including five simulated PBQs</b>, covers all 28 objectives, and lasts 90 minutes.</p></div>
 <div class="grid-2"><section class="panel" aria-label="Reserved final result"><div class="eyebrow">ONE RESERVED FORM</div><h2 class="${result.level}">${esc(result.label)}</h2>
 <p>These items are never drawn into study, practice quizzes, workshops, or regular exams. No hints or explanations appear in the testing screen. The first submitted attempt is retained per profile; the form is not offered again as a fresh test. The clock continues if you leave.</p>
 ${result.attempt?`<p><b>${percent(result.attempt.result?.score)}</b> raw overall · <b>${percent(result.attempt.result?.pbq)}</b> PBQs</p>${result.gaps.length?`<ul>${result.gaps.map(g=>`<li>${esc(g)}</li>`).join('')}</ul>`:''}`:''}
 ${action}<p class="tiny muted">Target: 85% overall, 75% in each domain and on the PBQs, on a fresh closed-book attempt. This is an internal benchmark, not CompTIA’s scaled score, a proctored exam, or a guarantee.</p></section>
 <section class="panel"><div class="eyebrow">BEFORE THE FINAL</div><h2>Learn, practice, test</h2><ol><li>Work through the <a href="#study">28 objective lessons</a>. Explain the answer before revealing it.</li>
 <li>Recheck weak objectives using <a href="#practice">targeted drills, cases and timed practice exams</a>. Aim for two solid closed-book simulations before opening the final.</li><li>Take this form without notes or AI. After submitting, confirm how you took it and use the linked lessons to fix misses.</li></ol><p><b>${met} of 28</b> objectives currently meet the practice evidence target. This is guidance, not a gate.</p></section></div>
 <section class="panel"><h2>Objective practice checklist</h2><p class="muted">At least two distinct first-seen items and 75% or better on the latest up to five, excluding the final. Small samples are not proof of mastery.</p>
 <div class="table-scroll"><table><thead><tr><th scope="col">Objective</th><th scope="col">Evidence</th><th scope="col">Next step</th></tr></thead><tbody>${evidence.map(r=>`<tr><td><a href="#study/${r.id}">${r.id} ${esc(STUDY[r.id].title)}</a></td><td>${r.n?' '+r.n+' · '+percent(r.score):'None yet'}</td><td>${r.state}</td></tr>`).join('')}</tbody></table></div></section>`;
}
