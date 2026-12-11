import {STUDY} from './study-data.js';

export const REVIEW_VERSION = '1.1.0';
const intervals = [1, 3, 7, 14, 30];
const validTime = n => Number.isSafeInteger(n) && n > 0 && n < 8640000000000000;

export function nextReviewDay(now, days) {
 const d = new Date(now);
 d.setHours(0,0,0,0);
 d.setDate(d.getDate()+days);
 return d.getTime();
}

export function cleanReview(raw) {
 const result = {};
 for(const id of Object.keys(STUDY)){
  const r = raw?.[id];
  if(r && validTime(r.at) && Number.isInteger(r.step) && r.step >= -1 && r.step < intervals.length)
   result[id] = {at:r.at,step:r.step};
 }
 return result;
}

export function reviewPlan(history, raw, now = Date.now()) {
 const saved = cleanReview(raw), latest = new Map();
 for(const attempt of history ?? []){
  if(!['exam','adaptive','pbq'].includes(attempt.mode) || !validTime(attempt.ended) || attempt.ended > now) continue;
  for(const [index,row] of (attempt.result?.rows ?? []).entries()){
   if(!Object.hasOwn(STUDY,row.objective) || !Number.isFinite(row.score)) continue;
   const missed = row.score < 1;
   if(!missed && !['guess','uncertain'].includes(row.confidence) && !attempt.flags?.includes(index)) continue;
   const prior=latest.get(row.objective);
   if(!prior || prior.at <= attempt.ended) latest.set(row.objective,{at:attempt.ended,reason:missed?'Missed or partial credit':'Unsure, guessed, or flagged'});
  }
 }
 return [...latest].map(([id,miss])=>{
  const rated=saved[id], reset=!rated || miss.at > rated.at;
  const days=reset || rated.step===-1 ? 1 : intervals[rated.step];
  return {id,reason:miss.reason,step:reset?-1:rated.step,due:nextReviewDay(reset?miss.at:rated.at,days)};
 }).sort((a,b)=>a.due-b.due || a.id.localeCompare(b.id));
}

export function rateReview(plan, raw, id, remembered, now = Date.now()) {
 const item=plan.find(row=>row.id===id && row.due<=now);
 if(!item || typeof remembered!=='boolean') return null;
 const step=remembered ? Math.min(item.step+1,intervals.length-1) : -1;
 return {...cleanReview(raw),[id]:{at:now,step}};
}
