import {STUDY} from './study-data.js';
import {escapeHTML as esc} from './case-view.js';
import {reviewPlan,rateReview,REVIEW_VERSION} from './spaced.js';

const day = n => new Date(n).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
export function reviewSummary(profile, now=Date.now()){
 const rows=reviewPlan(profile.history,profile.spaced,now), n=rows.filter(r=>r.due<=now).length;
 return `<section class="panel spaced-panel"><div><div class="eyebrow">5 MINUTES · ACTIVE RECALL</div><h2>${n ? n+' objective'+(n===1?'':'s')+' due for review' : 'No objectives due today'}</h2><p>${n?'Recall before you read. Then apply it on a different scenario.':rows.length?'Next review: '+day(rows[0].due)+'.':'Missed, uncertain, guessed and flagged answers build your review queue.'}</p></div><a class="button-link ${n?'primary':''}" href="#review">Open Daily Review →</a></section>`;
}

export function reviewHTML(profile, now=Date.now(), bank=[]){
 const heading='<div class="page-title"><div class="eyebrow">SECURITY+ · SPACED PRACTICE</div><h1>Daily Review</h1><p class="muted">Recall first, check the reasoning, then apply it to a different question. These self-ratings don’t change your readiness score.</p></div>';
 if(!profile)return heading+'<section class="panel"><p>Choose a learner profile to build and save your personal review queue on this browser.</p><button class="primary" data-action="profile">Choose profile</button></section>';
 const rows=reviewPlan(profile.history,profile.spaced,now), due=rows.filter(r=>r.due<=now), next=rows.filter(r=>r.due>now);
 const upcoming=next.length?`<section class="panel"><h2>Upcoming</h2><ul>${next.map(r=>`<li><b>${esc(r.id)} · ${esc(STUDY[r.id].title)}</b> · ${day(r.due)}</li>`).join('')}</ul></section>`:'';
 if(!due.length)return heading+`<section class="panel"><h2>${rows.length?'You’re caught up':'Your queue starts with practice'}</h2><p>${rows.length?'Come back '+day(next[0].due)+' for your next review.': 'Finish a practice set or simulation. A miss, a guess, an uncertain answer, or a flag schedules that objective for the next day.'}</p><a class="button-link" href="#practice">Go to practice</a></section>`+upcoming;
 const cue=due[0], lesson=STUDY[cue.id];
 const seen=new Set(profile.history.flatMap(a=>(a.questions??[]).map(q=>q.id)));
 const fresh=bank.some(q=>q.objective===cue.id && !q.tasks && !seen.has(q.id));
 return heading+`<section class="panel review-card" data-review-card><div class="eyebrow">${due.length} DUE · OBJECTIVE ${esc(cue.id)}</div><h2 tabindex="-1" data-recall-heading>${esc(lesson.title)}</h2><p class="tiny muted">${esc(cue.reason)}</p><p>${esc(lesson.prompt)}</p>
 <details data-recall-answer><summary>Reveal after explaining it from memory</summary><p>${esc(lesson.answer)}</p><div class="actions"><button data-rating="again" data-id="${esc(cue.id)}">Needs work (tomorrow)</button><button class="primary" data-rating="remembered" data-id="${esc(cue.id)}">Recalled it</button></div></details>
 <div class="actions"><a href="#study/${esc(cue.id)}">Open the lesson</a> ${fresh&&!profile.active?`<button data-start="adaptive" data-fresh-only data-domain="${cue.id[0]}" data-objective="${esc(cue.id)}">Practice a fresh scenario</button>`:''}</div></section>`+upcoming;
}

export function bindReview(root, profile, onSave, now=()=>Date.now()){
 if(!profile)return;
 root.querySelectorAll('[data-rating]').forEach(button=>button.onclick=()=>{
  if(!button.closest('details')?.open)return;
  const stamp=now();
  const update=rateReview(reviewPlan(profile.history,profile.spaced,stamp),profile.spaced,button.dataset.id,button.dataset.rating==='remembered',stamp);
  if(update)onSave(update);
 });
}

export {REVIEW_VERSION};
