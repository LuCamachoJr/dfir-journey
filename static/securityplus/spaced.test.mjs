import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cleanReview,nextReviewDay,reviewPlan,rateReview} from './spaced.js';
import {reviewHTML} from './spaced-view.js';

const start = new Date(2026,11,11,14).getTime();
const row=(objective,score,confidence='sure')=>({objective,score,confidence});
const session=(rows,ended=start,mode='adaptive',flags=[])=>({ended,mode,flags,result:{rows}});
test('misses, partials, uncertainty and flags schedule one card per objective, not final or confident correct answers',()=>{
 const history=[session([row('1.1',0),row('1.1',.5),row('1.2',1,'guess'),row('1.3',1,'uncertain'),row('1.4',1),row('2.1',1)],start,'adaptive',[4]),session([row('4.7',0)],start,'final')];
 const plan=reviewPlan(history,{},start);
 assert.deepEqual(plan.map(x=>x.id),['1.1','1.2','1.3','1.4']);
 assert.ok(plan.every(x=>x.due===nextReviewDay(start,1)));
 assert.match(reviewHTML({history},start),/You’re caught up/);
 assert.match(reviewHTML({history},nextReviewDay(start,1)),/4 DUE/);
});

test('correct answers expand intervals and a recall miss resets to tomorrow',()=>{
 const history=[session([row('1.1',0)])]; let state={},now=nextReviewDay(start,1);
 for(const gap of [1,3,7,14,30,30]){
  const plan=reviewPlan(history,state,now); state=rateReview(plan,state,'1.1',true,now);
  const [next]=reviewPlan(history,state,now);
  assert.equal(next.due,nextReviewDay(now,gap));
  assert.equal(rateReview([next],state,'1.1',true,now),null);
  now=next.due;
 }
 state=rateReview(reviewPlan(history,state,now),state,'1.1',false,now);
 assert.equal(reviewPlan(history,state,now)[0].due,nextReviewDay(now,1));
 assert.equal(state['1.1'].step,-1);
});

test('later miss resets; earlier review dates and profile backup records are safely handled',()=>{
 let now=nextReviewDay(start,1);
 const history=[session([row('1.1',0)])];
 const progress={'1.1':{step:3,at:now},'4.7':{step:99,at:now},'__invalid':{step:0,at:now}};
 assert.deepEqual(cleanReview(JSON.parse(JSON.stringify(progress))),{'1.1':{step:3,at:now}});
 history.push(session([row('1.1',0)],now+3600000));
 assert.equal(reviewPlan(history,progress,now+3600001)[0].step,-1);
});

test('fresh practice shortcut appears only when an unseen qualifying question exists',()=>{
 const a=session([row('1.1',0)]);
 a.questions=[{id:'old'}];
 const profile={history:[a]}, now=nextReviewDay(start,1);
 assert.doesNotMatch(reviewHTML(profile,now,[{id:'old',objective:'1.1'}]),/Practice a fresh scenario/);
 assert.match(reviewHTML(profile,now,[{id:'new',objective:'1.1'}]),/Practice a fresh scenario/);
 assert.doesNotMatch(reviewHTML({...profile,active:{}},now,[{id:'new',objective:'1.1'}]),/Practice a fresh scenario/);
});
