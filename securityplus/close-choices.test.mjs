import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {CLOSE_QUESTIONS} from './close-choices-data.js';

test('close-choice drill contains 12 unique scenarios with one best and one close alternative',()=>{
 assert.equal(CLOSE_QUESTIONS.length,12);
 assert.equal(new Set(CLOSE_QUESTIONS.map(item=>item.id)).size,12);
 for(const topic of ['Availability','Data protection','Identity and access'])
  assert.equal(CLOSE_QUESTIONS.filter(item=>item.topic===topic).length,4);
 for(const {options,answer,closest,prompt,clue,why,change} of CLOSE_QUESTIONS){
  assert.equal(new Set(options).size,4);
  assert.ok(Number.isInteger(answer)&&options[answer]&&Number.isInteger(closest)&&options[closest]);
  assert.notEqual(answer,closest);
  for(const field of [prompt,clue,why,change])assert.ok(field.length>20);
 }
});

test('drill is standalone and guarded during timed exams',async()=>{
 const app=await readFile(new URL('./app.js',import.meta.url),'utf8');
 const drill=await readFile(new URL('./close-choices.js',import.meta.url),'utf8');
 assert.match(app, /href="#close-choices"/);
 assert.match(app, /if\(view==='close-choices'\)\{\s*if\(profile\(\)\?\.active\?\.deadline\)/);
 assert.doesNotMatch(drill,/localStorage|makeAttempt\(|makeFinalAttempt\(|restoreProfile|updateRecall|fetch\(/);
});
