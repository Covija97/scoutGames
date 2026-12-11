'use strict';
globalThis.CampParty=(()=>{
 const tiles=['start','gear','luck','trail','swap','gear','luck','trail','swap','gear','luck','trail'];
 const types={
  start:['Inicio','⛺'],gear:['Material','🎒'],luck:['Sorpresa','🍃'],trail:['Sendero','🥾'],swap:['Intercambio','🔄']
 };
 const arcade=FestivalArcade;
 const total=5;
 function start(members,shuffle){
  const kinds=shuffle(Object.keys(arcade.games));
  const order=[...kinds,...shuffle(kinds.slice(0,-1))].reverse();
  return {phase:'roll',round:1,active:0,turn:1,players:members.map(p=>({...p,position:0,coins:3,badges:0})),
   order,answers:{},challenge:null,notice:'',roll:null};
 }
 function award(player,value){
  player.coins=Math.max(0,player.coins+value);
  if(player.coins>=10){player.badges+=Math.floor(player.coins/10);player.coins%=10;}
 }
 function action(run,id,packet,random,shuffle){
  if(packet.round!==run.round||packet.phase!==run.phase)return false;
  const player=run.players.find(p=>p.id===id);
  if(!player)return false;
  if(packet.type==='roll'&&run.phase==='roll'&&run.players[run.active].id===id&&packet.turn===run.turn){
   const die=1+Math.floor(random()*4);
   player.position=(player.position+die)%tiles.length;
   const tile=tiles[player.position];
   let coins=0;
   if(tile==='start')coins=2;
   if(tile==='gear')coins=3;
   if(tile==='luck')coins=[-2,2,4][Math.floor(random()*3)];
   if(tile==='trail')coins=1;
   if(tile==='swap'){
    const rival=run.players[(run.active+1)%run.players.length];
    coins=Math.min(2,rival.coins);rival.coins-=coins;
   }
   award(player,coins);
   run.roll={id,die};run.turn++;
   run.notice=player.name+' sacó '+die+' y llegó a '+types[tile][0]+'. '+(coins>0?'+'+coins+' bellotas.':coins<0?'−'+(-coins)+' bellotas.':'Sin cambio de bellotas.');
   run.active++;
   if(run.active===run.players.length){
    run.active=0;run.phase='challenge';run.challenge={kind:run.order.pop(),seed:Math.floor(random()*0x100000000)};run.answers={};
   }
   return true;
  }
  if(packet.type==='answer'&&run.phase==='challenge'&&!Object.hasOwn(run.answers,id)){
   const score=arcade.grade(run.challenge,packet.choice);
   if(score===null)return false;
   run.answers[id]=score;
   if(Object.keys(run.answers).length===run.players.length){
    const high=Math.max(...Object.values(run.answers));
    for(const p of run.players){
     const points=run.answers[p.id];
     if(points>0)award(p,points===high?4:2);
    }
    run.phase='recap';
   }
   return true;
  }
  if(packet.type==='next'&&run.phase==='recap'&&id===0){
   if(run.round===total)run.phase='finished';
   else{run.round++;run.phase='roll';run.notice='';run.roll=null;run.challenge=null;}
   return true;
  }
  return false;
 }
 function view(run,id,members){
  if(!run)return {phase:'lobby',me:id,players:members};
  return {phase:run.phase,round:run.round,turn:run.turn,active:run.players[run.active].id,
   players:run.players,me:id,roll:run.roll,notice:run.notice,challenge:run.challenge,
   submitted:Object.hasOwn(run.answers,id),answered:Object.keys(run.answers).length,
   scores:run.phase==='recap'?run.players.map(p=>({name:p.name,score:run.answers[p.id]})):[]};
 }
 return {tiles,types,total,start,action,view};
})();
