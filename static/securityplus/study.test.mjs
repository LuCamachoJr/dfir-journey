import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateBank,makeAttempt,scoreQuestion,complete,summarize,validExam,evidence} from './engine.js';
import {STUDY,PORTS,OBJECTIVES_URL} from './study-data.js';
import {studyHTML,objectiveFromHash,objectiveStudyLink,portQuestions} from './study.js';
import {caseHTML} from './case-view.js';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const old=['questions.json','applied.json','readiness-2026.json'].flatMap(name=>JSON.parse(read(name)));
const extra=JSON.parse(read('study-alignment.json')),bank=[...old,...extra];
const objectives=[4,5,4,9,6].flatMap((n,d)=>Array.from({length:n},(_,i)=>`${d+1}.${i+1}`));
function rng(seed){
 return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
}
const answers=q=>q.tasks?q.tasks.map(t=>t.accept?t.accept[0]:t.correct):q.correct;

test('all 28 numbered lessons contain a teaching point, retrieval prompt, explanation, official source and practice action',()=>{
 assert.deepEqual(Object.keys(STUDY),objectives);
 for(const id of objectives){
  const r=STUDY[id],html=studyHTML(id);
  assert.ok(r.lesson.length>70&&r.prompt.length>10&&r.answer.length>20,id);
  assert.ok(html.includes(OBJECTIVES_URL+'#page='+r.page),id);
  assert.ok(html.includes('data-objective="'+id+'"'),id);
  assert.ok(html.includes('Reveal the reasoning'),id);
  assert.equal(objectiveFromHash('#study/'+id),id);
  assert.ok(objectiveStudyLink(id).includes('#study/'+id));
 }
 for(const bad of ['#study/../','https://example.com/#study/4.4','#study/9.9','#study/4.7?x=1'])assert.equal(objectiveFromHash(bad),null);
});
test('port recall in both directions has one correct choice, no duplicated choices, and replays only given cards',()=>{
 for(const direction of ['port','service']){
  for(const family of ['',...new Set(PORTS.map(c=>c.family))]){
   const questions=portQuestions({direction,family,random:rng(716)});
   assert.equal(questions.length,Math.min(8,PORTS.filter(c=>!family||c.family===family).length));
   assert.equal(new Set(questions.map(q=>q.card.service)).size,questions.length);
   for(const q of questions){
    assert.equal(q.answer,direction==='port'?q.card.endpoint:q.card.service);
    assert.equal(q.answers.length,4); assert.equal(new Set(q.answers).size,4);
    assert.equal(q.answers.filter(a=>a===q.answer).length,1);
   }
  }
  const only=[PORTS[0],PORTS[5]];
  const replay=portQuestions({direction,only,random:rng(5)});
  assert.deepEqual(new Set(replay.map(q=>q.card)),new Set(only));
 }
 assert.match(studyHTML(),/separate from your exam-readiness score/);
});
test('audit gaps have fresh, valid items and all four cases have teaching feedback',()=>{
 assert.ok(validateBank(bank));
 assert.equal(new Set(bank.map(x=>x.id)).size,bank.length);
 assert.equal(extra.length,32);
 assert.deepEqual(extra.filter(q=>q.workspace).map(q=>q.objective),['4.4','4.5','4.7','4.5']);
 for(const q of extra){
  assert.ok(Object.hasOwn(STUDY,q.objective));
  assert.equal(scoreQuestion(q,answers(q)),1,q.id);assert.equal(scoreQuestion(q,undefined),0,q.id);
  if(!q.workspace)continue;
  const all=answers(q);delete all[0];assert.equal(scoreQuestion(q,all),(q.tasks.length-1)/q.tasks.length,q.id);
  assert.equal(complete(q,all),false,q.id);
  assert.doesNotMatch(caseHTML(q,{},false),/Expected |field-feedback/);
  assert.match(caseHTML(q,all,true),/field-feedback/);
 }
 for(const [id,word] of [['1.2','control plane'],['1.2','data plane'],['2.1','exfiltration'],['2.4','logic bomb'],['4.1','tkip'],['4.7','technical debt'],['5.1','steward'],['5.4','controller']]){
  assert.ok(extra.some(q=>q.objective===id&&JSON.stringify(q).toLowerCase().includes(word)),id+' '+word);
 }
});
test('new bank keeps the timed blueprint, old item IDs, and objective drill scoping',()=>{
 const profile={history:[],potential:{}};
 for(let n=1;n<=150;n++){
  const a=makeAttempt(bank,profile,'exam',0,rng(n),1775550000000);
  a.ended=a.started+180000;a.answers=Object.fromEntries(a.questions.map((q,i)=>[i,answers(q)]));
  assert.ok(validExam(a));const result=summarize(a);assert.equal(result.score,1);assert.equal(result.pbq,1);
  assert.equal(a.questions.filter(q=>q.workspace).length,5);
  if(n===1)assert.equal(evidence([{result}]).reduce((t,x)=>t+x.n,0),90);
 }
 for(const id of objectives){
  const a=makeAttempt(bank,profile,'adaptive',Number(id[0]),rng(28),1775550000000,id);
  assert.ok(a.questions.every(q=>q.objective===id&&!q.tasks),id);
 }
 assert.equal(old.filter(q=>!bank.find(p=>p.id===q.id)).length,0);
});
test('lesson and drill are reachable without a profile and answers are linked only after feedback',()=>{
 const app=read('app.js'),html=read('index.html');
 assert.match(html,/href="#study"/);assert.match(html,/app\.js\?v=[a-z0-9-]+/);
 assert.match(app,/view==='study'\|\|objectiveFromHash\(location.hash\)/);
 assert.match(app,/checked\?[^\n]*objectiveStudyLink\(q.objective/);
 assert.doesNotMatch(read('study-data.js')+read('study.js'),/chatgpt\.site|localStorage|fetch\(/);
});

test('new case lessons open only the intended PBQ objective and preserve practice mode',()=>{
 const profile={history:[],potential:{}};
 for(const id of ['4.4','4.5','4.7']){
  const a=makeAttempt(bank,profile,'pbq',Number(id[0]),rng(54),1775550000000,id);
  assert.equal(a.deadline,null);assert.equal(a.mode,'pbq');
  assert.ok(a.questions.length&&a.questions.every(q=>q.workspace&&q.objective===id));
  assert.match(studyHTML(id,{caseCount:1}),/data-start="pbq"/);
 }
 assert.doesNotMatch(studyHTML('5.5'),/data-start="pbq"/);
 assert.match(studyHTML('4.4',{active:true}),/saved session/);
});
