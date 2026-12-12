import {escapeHTML as esc} from './case-view.js';
import {CLOSE_QUESTIONS} from './close-choices-data.js';

export function bindCloseChoices(root) {
 let index=0, selected=null, checked=false, correct=0;
 const panel=root.querySelector('[data-close-panel]');
 function render(focus) {
  const item=CLOSE_QUESTIONS[index];
  if(!item){
   panel.innerHTML=`<h2 tabindex="-1" data-close-focus>Drill complete</h2><p><strong>${correct} of ${CLOSE_QUESTIONS.length}</strong> on this run. This is practice feedback only, not an exam or readiness score.</p><p class="muted">On any miss or correct guess, say the deciding clue out loud before you try again.</p><div class="actions"><button type="button" data-retry>Restart drill</button><a class="button-link" href="#practice">Back to Practice</a></div>`;
   panel.querySelector('[data-retry]').onclick=()=>{index=0;selected=null;checked=false;correct=0;render(true);};
  }else{
   panel.innerHTML=`<div class="question-head"><span>QUESTION ${index+1} OF ${CLOSE_QUESTIONS.length}</span><span>${esc(item.topic)}</span></div>
    <h2 id="close-prompt" tabindex="-1" data-close-focus>${esc(item.prompt)}</h2>
    <form><fieldset aria-labelledby="close-prompt" ${checked?'disabled':''} style="border:0;padding:0;margin:0;min-width:0">
    ${item.options.map((option,i)=>`<label class="option ${checked?(i===item.answer?'correct':i===selected?'incorrect':''):''}"><input type="radio" name="close-option" value="${i}" ${i===selected?'checked':''}><span class="choice-body">${esc(option)}${checked&&i===item.answer?' <strong>· Best answer</strong>':''}</span></label>`).join('')}
    </fieldset>${checked?`<section class="banner" aria-labelledby="close-result"><h3 id="close-result" tabindex="-1" data-close-focus-result>${selected===item.answer?'Correct':'Not quite'}</h3>
      <p><strong>Deciding clue:</strong> ${esc(item.clue)}</p>
      <p><strong>Closest alternative:</strong> ${esc(item.options[item.closest])}. ${esc(item.why)}</p>
      <p><strong>When it would be right:</strong> ${esc(item.change)}</p></section>`:''}
    <div class="actions"><button type="submit" class="primary" ${!checked&&selected===null?'disabled':''}>${checked?(index+1===CLOSE_QUESTIONS.length?'See drill result':'Next question →'):'Check answer'}</button></div></form>`;
   const form=panel.querySelector('form');
   form.onchange=event=>{if(!checked&&event.target.name==='close-option'){selected=Number(event.target.value);form.querySelector('[type="submit"]').disabled=false;}};
   form.onsubmit=event=>{
    event.preventDefault();
    if(!checked){
     if(selected===null)return;
     checked=true;if(selected===item.answer)correct++;
    }else{index++;selected=null;checked=false;}
    render(true);
   };
  }
  if(focus)(panel.querySelector('[data-close-focus-result]')||panel.querySelector('[data-close-focus]'))?.focus();
 }
 render(false);
}

export function closeChoicesHTML(){
 return '<div class="page-title"><a href="#practice">← Back to Practice</a><div class="eyebrow">UNTIMED · SEPARATE FROM EXAM SCORING</div><h1>Two Answers Look Right</h1><p class="muted">Pick the best fit, then check what rules out the closest alternative. This drill does not change your exam history, Daily Review, or reserved final. Leaving the drill resets the run.</p></div><article class="panel question" data-close-panel></article>';
}
