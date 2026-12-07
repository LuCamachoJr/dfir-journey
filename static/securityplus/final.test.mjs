import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DOMAINS,makeAttempt,makeFinalAttempt,validateFinalForm,validExam,isFinalItem,isAvailable,summarize,readiness} from './engine.js';
import {restoreProfile} from './restore.js';
import {courseEvidence,finalStatus,finalHTML} from './final.js';
const read=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');
const practice=['questions.json','applied.json','readiness-2026.json','study-alignment.json'].flatMap(f=>JSON.parse(read(f)));
const rng=()=>.65, now=Date.UTC(2026,11,7,16);
const empty=()=>({name:'QA',history:[],active:null,potential:{}});
function fixture(){
 const forms=DOMAINS.flatMap(d=>{
  const primary=practice.find(q=>q.domain===d.id&&q.workspace);
  const pool=practice.filter(q=>q.domain===d.id&&!q.tasks);
  const covered=[...new Set(pool.map(q=>q.objective))].map(id=>pool.find(q=>q.objective===id));
  return [primary,...covered,...pool.filter(q=>!covered.includes(q)).slice(0,d.count-1-covered.length)];
 });
 return forms.map((q,i)=>({...q,id:'final-a-fixture-'+i}));
}
function complete(a,{closed=true,right=true}={}){
 const key=q=>q.tasks?q.tasks.map(t=>t.accept?t.accept[0]:t.correct):q.correct;
 a.answers=right?Object.fromEntries(a.questions.map((q,i)=>[i,key(q)])):{};
 a.closedBook=closed;a.ended=a.started+4500000;a.reason='submitted';a.result=summarize(a);return a;
}
test('the actual released form has a full blueprint, distinct prompts and no practice overlap',()=>{
 const bank=JSON.parse(read('final-a.json'));assert.ok(validateFinalForm(bank));
 assert.equal(bank.filter(q=>q.workspace).length,5);
 assert.ok(new Set(bank.map(q=>q.objective)).size===28);
 const normalize=s=>s.trim().toLowerCase().replace(/\s+/g,' ');
 const previous=new Set(practice.map(q=>normalize(q.prompt)));
 assert.equal(new Set(bank.map(q=>normalize(q.prompt))).size,90);
 for(const q of bank)assert.ok(!previous.has(normalize(q.prompt)),q.id);
 const exact=complete(makeFinalAttempt(bank,empty(),rng,now));
 assert.equal(exact.result.score,1);
 assert.equal(exact.result.pbq,1);
});
test('final bank cannot enter a practice draw, even when accidentally passed to the engine',()=>{
 const bank=fixture(),all=[...practice,...bank];
 assert.ok(validateFinalForm(bank));
 assert.ok(bank.every(q=>!isAvailable(q)));
 for(const mode of ['exam','adaptive','pbq']){
  const a=makeAttempt(all,empty(),mode,0,rng,now);
  assert.equal(a.questions.some(isFinalItem),false);
 }
 assert.throws(()=>validateFinalForm(bank.slice(1)),/blueprint/);
 assert.throws(()=>validateFinalForm([...bank.slice(0,-1),{...bank[0]}]),/duplicate/i);
});
test('final has one valid timed assessment, self-attested benchmark, and no effect on practice readiness',()=>{
 const bank=fixture(),p=empty(),a=makeFinalAttempt(bank,p,rng,now);
 assert.equal(a.deadline-now,5400000);
 assert.equal(a.questions.length,90);
 assert.equal(a.questions.filter(q=>q.workspace).length,5);
 assert.ok(a.checked.length===0&&a.questions.every(isFinalItem));
 p.history.push(complete(a,{closed:false}));
 assert.ok(validExam(a));
 assert.equal(finalStatus(p.history,now+5400000).label,'Final benchmark not met');
 a.closedBook=true;assert.equal(finalStatus(p.history,now+5400000).label,'Final benchmark met');
 assert.equal(finalStatus(p.history,now+32*86400000).label,'Final benchmark not met');
 assert.equal(readiness(p.history,now+5400000).met,0);
 assert.ok(courseEvidence(p.history).every(r=>r.n===0));
 assert.throws(()=>makeFinalAttempt(bank,p,rng,now),/already exposed/);
 assert.match(finalHTML(p),/Review my original final/);
 assert.doesNotMatch(finalHTML(p),/Start the reserved final/);
 a.ended=a.deadline+1;a.reason='timeout';assert.equal(validExam(a),false);
});
test('restore recomputes final scores, preserves an active timer and rejects final contamination',()=>{
 const bank=fixture(),catalog=[...practice,...bank];
 const a=makeFinalAttempt(bank,empty(),rng,now);
 const restored=restoreProfile({format:'breachsum-profile-v1',profile:{...empty(),active:structuredClone(a)}},catalog);
 assert.equal(restored.active.deadline,a.deadline);
 complete(a,{right:false});a.result.score=1;
 const b=restoreProfile({format:'breachsum-profile-v1',profile:{...empty(),history:[structuredClone(a)]}},catalog);
 assert.equal(b.history[0].result.score,0);
 assert.equal(finalStatus(b.history,now+5400000).label,'Final benchmark not met');
 assert.throws(()=>restoreProfile({format:'breachsum-profile-v1',profile:{...empty(),active:{...structuredClone(a),mode:'adaptive'}}},catalog),/reserved final/i);
 assert.throws(()=>restoreProfile({format:'breachsum-profile-v1',profile:{...empty(),history:[structuredClone(a)],active:{...structuredClone(a),id:'new-id'}}},catalog),/repeated/i);
});
test('reserved content is fetched only by final actions and timed review is unavailable before submit',()=>{
 const app=read('app.js');
 assert.match(app,/async function loadFinal\(\)/);assert.match(app,/if\(mode==='final'\)[\s\S]+await loadFinal\(\)/);
 assert.match(app,/if\(isTimed\(a\)\)return;if\(!complete/);
 assert.match(app,/!isTimed\(a\)\?[^\n]*data-action="check"/);
 assert.match(app,/profile\(\)\?\.active\?\.mode==='final'[\s\S]+Study and practice screens resume after you submit/);
 assert.doesNotMatch(app,/\['questions.json'[^\]]*final-a.json/);
 assert.match(finalHTML(),/original items, including five simulated PBQs/);
});
