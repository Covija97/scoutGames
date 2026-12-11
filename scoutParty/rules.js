'use strict';
globalThis.CampParty=(()=>{
 const tiles=['start','gear','luck','trail','swap','gear','luck','trail','swap','gear','luck','trail'];
 const types={
  start:['Inicio','⛺'],gear:['Material','🎒'],luck:['Sorpresa','🍃'],trail:['Sendero','🥾'],swap:['Intercambio','🔄']
 };
 const challenges=[
  {kind:'Relevos',question:'Ordena la salida. Búho abre el relevo. Nutria sale justo después. Tejón corre el último tramo.',options:['Zorro','Búho','Tejón','Nutria'],sequence:[1,3,0,2]},
  {kind:'Preparar la mochila',question:'Coloca el mapa primero. El agua va entre el mapa y la linterna. El chubasquero va al final.',options:['Agua','Chubasquero','Mapa','Linterna'],sequence:[2,0,3,1]},
  {kind:'Memoria',preview:'🌙 · 🥾 · 🌲 · ⛺',question:'¿Qué objeto estaba en segundo lugar?',options:['🥾 Botas','🌙 Luna','🌲 Pino','⛺ Tienda']},
  {kind:'Memoria',preview:'🍎 · 🧭 · 🏮 · 🐾',question:'¿Qué objeto estaba justo antes del farol?',options:['🧭 Brújula','🐾 Huellas','🍎 Manzana','🏮 Farol']},
  {kind:'Memoria',preview:'⛺ · 🍎 · 🌙 · 🥾 · 🧭',question:'¿Cuál era el objeto del centro?',options:['🌙 Luna','🥾 Botas','🍎 Manzana','🧭 Brújula']},
  {kind:'Orientación',question:'Sales mirando al norte y giras un cuarto de vuelta hacia la derecha. ¿Hacia dónde miras?',options:['Este','Sur','Oeste','Norte']},
  {kind:'Orientación',question:'Caminas tres pasos al este, uno al norte y tres al oeste. ¿Dónde estás respecto al inicio?',options:['Un paso al norte','Un paso al sur','Tres pasos al oeste','En el inicio']},
  {kind:'Orientación',question:'Estás mirando al oeste. Das media vuelta y luego giras un cuarto de vuelta a la izquierda. ¿Hacia dónde miras?',options:['Norte','Sur','Este','Oeste']},
  {kind:'Reparto de equipo',question:'Hay cuatro tiendas con dos sacos en cada una. Si te prestan otros tres sacos, ¿cuántos tienes?',options:['Once','Nueve','Diez','Doce']},
  {kind:'Reparto de equipo',question:'Tres patrullas traen cuatro linternas cada una. Dos linternas no funcionan. ¿Cuántas quedan?',options:['Diez','Ocho','Doce','Catorce']},
  {kind:'Reparto de equipo',question:'Repartes quince manzanas entre cuatro equipos a partes iguales. ¿Cuántas sobran?',options:['Tres','Una','Dos','Cuatro']},
  {kind:'Código del campamento',question:'La serie es 2, 4, 8, 16. ¿Cuál es la siguiente clave?',options:['32','22','24','30']},
  {kind:'Código del campamento',question:'Si A vale 1, B vale 2 y C vale 3, ¿cuánto vale CAB al sumar sus letras?',options:['6','5','7','8']},
  {kind:'Código del campamento',question:'La clave repite Pino, Luna, Río. ¿Qué símbolo va en la octava posición?',options:['Luna','Pino','Río','Sol']}
 ];
 const total=5;
 function start(members,shuffle){
  const shuffled=shuffle([...challenges.keys()]);
  const ordered=shuffled.find(index=>challenges[index].sequence);
  const order=shuffle([ordered,...shuffled.filter(index=>index!==ordered).slice(0,total-1)]);
  return {phase:'roll',round:1,active:0,turn:1,players:members.map(p=>({...p,position:0,coins:3,badges:0})),
   order,optionOrder:[],answers:{},challenge:null,notice:'',roll:null};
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
    run.active=0;run.phase='challenge';run.challenge=run.order.pop();
    run.optionOrder=shuffle([0,1,2,3]);run.answers={};
   }
   return true;
  }
  if(packet.type==='answer'&&run.phase==='challenge'&&!Object.hasOwn(run.answers,id)){
   const challenge=challenges[run.challenge];
   if(challenge.sequence){
    const order=packet.choice;
    if(!Array.isArray(order)||order.length!==4||new Set(order).size!==4||order.some(n=>!Number.isInteger(n)||n<0||n>3))return false;
    run.answers[id]=challenge.sequence.every((value,index)=>run.optionOrder[order[index]]===value);
   }else{
    if(!Number.isInteger(packet.choice)||packet.choice<0||packet.choice>=4)return false;
    run.answers[id]=run.optionOrder[packet.choice]===0;
   }
   if(Object.keys(run.answers).length===run.players.length){
    for(const p of run.players)if(run.answers[p.id])award(p,4);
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
  const source=challenges[run.challenge];
  const challenge=source?{
   kind:source.kind,preview:source.preview,question:source.question,ordered:Boolean(source.sequence),
   options:run.optionOrder.map(index=>source.options[index]),
   correct:run.phase==='recap'?(source.sequence?source.sequence.map(index=>source.options[index]).join(' → '):source.options[0]):null
  }:null;
  return {phase:run.phase,round:run.round,turn:run.turn,active:run.players[run.active].id,
   players:run.players,me:id,roll:run.roll,notice:run.notice,challenge,
   submitted:Object.hasOwn(run.answers,id),answered:Object.keys(run.answers).length,
   correct:run.phase==='recap'?run.players.filter(p=>run.answers[p.id]).map(p=>p.name):[]};
 }
 return {tiles,types,total,start,action,view};
})();
