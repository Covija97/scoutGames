'use strict';
globalThis.CampParty=(()=>{
 const arcade=FestivalArcade;
 const formats={
  2:[{label:'1 vs 1',group:'duel',sizes:[1,1]}],
  3:[{label:'1 vs 2',group:'asym',sizes:[1,2]},{label:'1 vs 1 vs 1',group:'free',sizes:[1,1,1]}],
  4:[{label:'2 vs 2',group:'teams',sizes:[2,2]},{label:'1 vs 3',group:'asym',sizes:[1,3]},{label:'1 vs 1 vs 1 vs 1',group:'free',sizes:[1,1,1,1]}]
 };
 function formatFor(size,kind){
  return formats[size].find(format=>format.group===arcade.games[kind].group);
 }
 function beginRound(run,random,shuffle){
  const pool=formats[run.players.length];
  const options=pool.map(format=>shuffle(Object.values(arcade.games).filter(game=>game.group===format.group).map(game=>game.id)));
  const diverse=options.map(group=>group.shift());
  const extras=shuffle(options.flat()).slice(0,4-diverse.length);
  run.candidates=shuffle([...diverse,...extras]);
  const kind=run.candidates[Math.floor(random()*run.candidates.length)];
  const format=formatFor(run.players.length,kind),seats=shuffle(run.players.map(p=>p.id));
  const alone=format.sizes.length===2&&format.sizes[0]===1&&format.sizes[1]>1;
  if(alone){
   if(!run.soloSeats.length)run.soloSeats=shuffle(seats);
   const id=run.soloSeats.pop();
   seats.splice(seats.indexOf(id),1);seats.unshift(id);
  }
  run.format=format.label;
  run.teams=format.sizes.map(size=>seats.splice(0,size));
  run.challenge={kind,seed:Math.floor(random()*0x100000000)};
  run.answers={};run.results=[];run.ready={};
  run.phase='roulette';
 }
 function start(members,total,random,shuffle){
  if(!formats[members.length]||!Number.isInteger(total)||total<3||total>12)return null;
  const run={round:1,total,players:members.map(p=>({...p,points:0,wins:0})),soloSeats:[]};
  beginRound(run,random,shuffle);
  return run;
 }
 function settle(run){
  const scored=run.teams.map(team=>({team,total:team.reduce((sum,id)=>sum+run.answers[id],0)}));
  const best=scored.reduce((a,b)=>a.total*b.team.length>=b.total*a.team.length?a:b);
  const winners=scored.filter(entry=>entry.total*best.team.length===best.total*entry.team.length);
  const tied=winners.length>1;
  run.results=scored.map(({team,total})=>{
   const won=best.total>0&&winners.some(entry=>entry.team===team);
   const points=won?tied?2:3:0;
   for(const id of team){
    const player=run.players.find(p=>p.id===id);
    player.points+=points;if(won&&!tied)player.wins++;
   }
   return {team,total,points};
  });
  run.phase='recap';
 }
 function action(run,id,packet,random,shuffle){
  if(!run||packet.round!==run.round||packet.phase!==run.phase||!run.players.some(p=>p.id===id))return false;
  if(packet.type==='reveal'&&id===0&&run.phase==='roulette'){run.phase='ready';return true;}
  if(packet.type==='ready'&&run.phase==='ready'&&!Object.hasOwn(run.ready,id)){
   run.ready[id]=true;
   if(Object.keys(run.ready).length===run.players.length)run.phase='challenge';
   return true;
  }
  if(packet.type==='answer'&&run.phase==='challenge'&&!Object.hasOwn(run.answers,id)){
   const score=arcade.grade(run.challenge,packet.choice);
   if(score===null)return false;
   run.answers[id]=score;
   if(Object.keys(run.answers).length===run.players.length)settle(run);
   return true;
  }
  if(packet.type==='next'&&id===0&&run.phase==='recap'){
   if(run.round===run.total)run.phase='finished';
   else{run.round++;beginRound(run,random,shuffle);}
   return true;
  }
  return false;
 }
 function view(run,id,members){
  if(!run)return {phase:'lobby',me:id,players:members};
  const revealed=run.phase!=='roulette';
  return {phase:run.phase,round:run.round,total:run.total,players:run.players,me:id,
   candidates:run.candidates,format:revealed?run.format:null,teams:revealed?run.teams:null,
   challenge:revealed?run.challenge:null,
   ready:Object.hasOwn(run.ready,id),readyCount:Object.keys(run.ready).length,
   submitted:Object.hasOwn(run.answers,id),answered:Object.keys(run.answers).length,
   scores:run.phase==='recap'?run.answers:{},results:run.phase==='recap'?run.results:[]};
 }
 return {start,action,view,formatFor};
})();
