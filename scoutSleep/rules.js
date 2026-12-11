'use strict';
globalThis.CampSleep=(()=>{
 const roles={
  scout:{name:'Acampista',icon:'⛺',hint:'Observa, debate y vota. Tu equipo gana si descubre a quienes sabotean.'},
  guard:{name:'Guardián del farol',icon:'🏮',hint:'Protege a una persona cada noche. El farol debe cambiar de sitio cada vez.'},
  look:{name:'Vigía del bosque',icon:'🔍',hint:'Investiga a una persona cada noche. Solo tú verás si es saboteadora.'},
  fox:{name:'Zorro',icon:'🦊',hint:'Elige a quién sacar del juego por la noche. Los Zorros ganan si igualan en número a las demás personas activas.'}
 };
 function start(members,shuffle){
  const deck=['fox','guard','look',...(members.length>=7?['fox']:[])];
  while(deck.length<members.length)deck.push('scout');
  const assigned=shuffle(deck);
  return {players:members.map((p,i)=>({...p,role:assigned[i],alive:true})),phase:'night',round:1,
   picks:{},previousGuard:null,clue:null,note:'',winner:null};
 }
 function living(run){return run.players.filter(p=>p.alive);}
 function choices(run,p){
  if(!p?.alive||Object.hasOwn(run.picks,p.id))return [];
  const alive=living(run);
  if(run.phase==='vote')return alive.filter(q=>q.id!==p.id);
  if(run.phase!=='night')return [];
  if(p.role==='fox')return alive.filter(q=>q.role!=='fox');
  if(p.role==='guard')return alive.filter(q=>q.id!==run.previousGuard);
  if(p.role==='look')return alive.filter(q=>q.id!==p.id);
  return [];
 }
 function tally(values){
  const counts=new Map();
  for(const id of values)counts.set(id,(counts.get(id)||0)+1);
  const max=Math.max(...counts.values());
  const top=[...counts].filter(([,n])=>n===max);
  return top.length===1?top[0][0]:null;
 }
 function finish(run){
  const alive=living(run), foxes=alive.filter(p=>p.role==='fox').length;
  if(foxes===0)run.winner='scouts';
  else if(foxes>=alive.length-foxes)run.winner='foxes';
  if(run.winner)run.phase='finished';
 }
 function resolve(run){
  const alive=living(run);
  if(run.phase==='night'){
   const actors=alive.filter(p=>p.role!=='scout');
   if(actors.some(p=>!Object.hasOwn(run.picks,p.id)))return;
   const guard=actors.find(p=>p.role==='guard'),look=actors.find(p=>p.role==='look');
   const protectedId=guard?run.picks[guard.id]:null;
   run.previousGuard=protectedId;
   const inspected=look&&alive.find(p=>p.id===run.picks[look.id]);
   run.clue=inspected?{viewer:look.id,text:inspected.name+(inspected.role==='fox'?' es Zorro.':' no es Zorro.')}:null;
   const target=tally(actors.filter(p=>p.role==='fox').map(p=>run.picks[p.id]));
   const victim=alive.find(p=>p.id===target&&p.id!==protectedId);
   if(victim)victim.alive=false;
   run.note=victim?victim.name+' queda fuera del campamento. Su rol era '+roles[victim.role].name+'.':'Amanece con toda la patrulla en el campamento.';
   run.phase='debate';
  }else if(run.phase==='vote'){
   if(alive.some(p=>!Object.hasOwn(run.picks,p.id)))return;
   const target=tally(Object.values(run.picks));
   const victim=alive.find(p=>p.id===target);
   if(victim)victim.alive=false;
   run.note=victim?victim.name+' queda fuera por votación. Su rol era '+roles[victim.role].name+'.':'La votación ha quedado empatada. Nadie sale.';
   run.phase='result';
  }
  run.picks={};finish(run);
 }
 function act(run,id,packet){
  if(!run||packet.phase!==run.phase||packet.round!==run.round)return false;
  if(packet.type==='next'&&id===0){
   if(run.phase==='debate'){run.phase='vote';return true;}
   if(run.phase==='result'){run.phase='night';run.round++;run.note='';run.clue=null;return true;}
  }
  const p=run.players.find(q=>q.id===id);
  if(packet.type!=='pick'||!choices(run,p).some(q=>q.id===packet.target))return false;
  run.picks[id]=packet.target;resolve(run);return true;
 }
 function view(run,id,members){
  if(!run)return {phase:'lobby',players:members,me:id};
  const p=run.players.find(q=>q.id===id),finished=run.phase==='finished';
  return {phase:run.phase,round:run.round,me:id,role:p.role,alive:p.alive,note:run.note,winner:run.winner,
   players:run.players.map(q=>({id:q.id,name:q.name,alive:q.alive,role:finished||!q.alive?q.role:null})),
   allies:p.role==='fox'?run.players.filter(q=>q.id!==id&&q.role==='fox').map(q=>q.name):[],
   clue:run.clue?.viewer===id?run.clue.text:'',
   ready:Object.hasOwn(run.picks,id),choices:choices(run,p).map(q=>({id:q.id,name:q.name}))};
 }
 return {roles,start,act,view};
})();
