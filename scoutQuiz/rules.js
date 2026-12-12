'use strict';
globalThis.ScoutQuiz=(()=>{
 const prizes=[100,300,900,2500,7500,20000,55000,140000,390000,1000000];
 const refuges=[2,5];
 const tiers=[0,0,0,1,1,1,2,2,2,2];
 const levels=['Fácil','Medio','Difícil'];
 const lifelines=['eliminate','hint','swap'];
 function draw(run){
  const tier=tiers[run.step];
  const [category,prompt,answer,...rest]=run.packs[tier].pop();
  const [wrong1,wrong2,wrong3,clue,explanation]=rest;
  const options=run.shuffle([answer,wrong1,wrong2,wrong3]);
  run.question={category,level:levels[tier],prompt,options,correct:options.indexOf(answer),clue,explanation};
  run.selected=null;run.removed=[];run.showHint=false;
 }
 function start(shuffle){
  const run={step:0,correct:0,earned:0,secured:0,payout:0,phase:'answer',outcome:'',
   packs:ScoutQuizQuestions.map(shuffle),shuffle,used:new Set()};
  draw(run);
  return run;
 }
 function select(run,index){
  if(run.phase!=='answer'||!run.question.options[index]||run.removed.includes(index))return false;
  run.selected=index;
  return true;
 }
 function lock(run){
  if(run.phase!=='answer'||run.selected===null)return false;
  run.phase='locked';
  return true;
 }
 function finish(run,outcome,payout){
  run.phase='end';run.outcome=outcome;run.payout=payout;
 }
 function reveal(run){
  if(run.phase!=='locked')return false;
  if(run.selected!==run.question.correct){
   finish(run,'lost',run.secured);
  }else{
   run.correct++;
   run.earned=prizes[run.step];
   if(refuges.includes(run.step))run.secured=run.earned;
   if(run.correct===prizes.length)finish(run,'won',run.earned);
   else run.phase='correct';
  }
  return true;
 }
 function advance(run){
  if(run.phase!=='correct')return false;
  run.step++;draw(run);run.phase='answer';
  return true;
 }
 function use(run,name){
  if(run.phase!=='answer'||!lifelines.includes(name)||run.used.has(name))return false;
  run.used.add(name);
  if(name==='hint')run.showHint=true;
  if(name==='swap')draw(run);
  if(name==='eliminate'){
   const wrong=run.question.options.map((_,index)=>index).filter(index=>index!==run.question.correct);
   run.removed=run.shuffle(wrong).slice(0,2);
   if(run.removed.includes(run.selected))run.selected=null;
  }
  return true;
 }
 function askToRetire(run){
  if(run.phase!=='answer'||run.earned===0)return false;
  run.phase='retire';
  return true;
 }
 function retire(run,confirmed){
  if(run.phase!=='retire')return false;
  if(confirmed)finish(run,'retired',run.earned);
  else run.phase='answer';
  return true;
 }
 return {prizes,refuges,lifelines,start,select,lock,reveal,advance,use,askToRetire,retire};
})();
