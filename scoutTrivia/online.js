'use strict';
{
 const rooms=createScoutRooms('scoutgames-trivia-v1-',3);
 const host='host';
 let role='', code='', hostPeer='', members=[], seat=-1, seats=0, revision=-1;
 let pending=false, soloState=null, roomNote='';
 const network={canAct:()=>!pending&&state?.active===seat,act};

 function roomStatus(message){el('onlineStatus').textContent=message;}
 function waitingBusy(busy){
  el('createRoom').disabled=busy;el('joinRoom').disabled=busy;el('start').disabled=busy;
 }
 function prepare(side,key){
  soloState=state;multiplayer=network;state=null;role=side;code=key;
  waitingBusy(true);show();
 }
 function exit(message){
  rooms.close();state=soloState;multiplayer=null;soloState=null;role='';code='';hostPeer='';
  members=[];seat=-1;seats=0;revision=-1;pending=false;roomNote='';
  waitingBusy(false);show();showRoom();roomStatus(message);
 }
 function showRoom(){
  const joined=seats>0;
  el('roomPanel').hidden=!joined;
  el('createRoom').hidden=joined;el('joinForm').hidden=joined;
  el('setup').hidden=joined;
  el('roomCode').textContent=code;
  el('roomPlayers').replaceChildren(...teams.slice(0,seats).map((team,index)=>{
   const item=document.createElement('li');
   item.append(makePawn(index,false),team.name+(index===seat?' · Tú':''));
   return item;
  }));
  const ready=!state||state.phase==='finished';
  el('startRoom').hidden=role!=='host'||!ready;
  el('startRoom').disabled=seats<2;
  el('startRoom').textContent=state?'Jugar otra partida':'Empezar partida';
  roomStatus(roomNote||(joined&&(state?(state.phase==='finished'?'Podéis jugar otra partida en esta sala.':'Partida en curso.'):seats<2?'Comparte el código para que se una otra persona.':'La sala está lista. Quien la creó puede empezar.')||''));
 }
 function publicState(run){
  if(!run)return null;
  return {version:run.version,players:run.players,phase:run.phase,active:run.active,round:run.round,die:run.die,
   question:run.question?{final:run.question.final}:null,publicQuiz:questionView(run),
   result:run.result?{correct:run.result.correct,badge:run.result.badge}:null};
 }
 function sendView(peerId){
  rooms.send(peerId,{type:'state',code,revision,seat:members.indexOf(peerId),seats:members.length,notice:roomNote,state:publicState(state)});
 }
 function broadcast(){
  seats=members.length;showRoom();
  for(const person of members)if(person!==host)sendView(person);
 }
 function submit(player,packet){
  if(!state||player!==state.active||packet.revision!==revision)return false;
  const {action,value}=packet;
  if(action==='roll'&&roll(state)){
   revision++;broadcast();animateDie();return true;
  }
  if(action==='move'&&Number.isInteger(value)&&move(state,value)){
   revision++;show();broadcast();
   if(seat===player)el('question').focus();
   return true;
  }
  if(action==='answer'&&Number.isInteger(value)&&state.question?.options[value]!==undefined&&answer(state,state.question.options[value])){
   revision++;show();broadcast();
   if(seat===player&&state.phase==='feedback')el('continue').focus();
   return true;
  }
  if(action==='next'&&advance(state)){
   revision++;show();broadcast();return true;
  }
  return false;
 }
 function act(action,value){
  if(!network.canAct())return;
  const packet={type:'action',revision,action,value};
  if(role==='host')submit(0,packet);
  else{
   pending=true;
   rooms.send(hostPeer,packet);
   el('status').textContent='Enviando tu jugada…';
  }
 }
 el('createRoom').onclick=async()=>{
  if(rolling||multiplayer)return;
  prepare('host','');roomStatus('Creando sala…');
  try{
   code=await rooms.create();members=[host];seat=0;seats=1;revision=0;
   waitingBusy(false);showRoom();
  }catch(error){exit(error.message);}
 };
 el('joinForm').onsubmit=async event=>{
  event.preventDefault();
  if(rolling||multiplayer)return;
  const key=el('roomInput').value.trim().toUpperCase();
  if(!/^[A-Z0-9]{6}$/.test(key)){roomStatus('Escribe un código de seis caracteres.');return;}
  prepare('guest',key);roomStatus('Conectando…');
  try{await rooms.join(key);}catch(error){exit(error.message);}
 };
 el('roomInput').oninput=event=>{event.target.value=event.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);};
 el('copyRoom').onclick=async()=>{
  try{await navigator.clipboard.writeText(code);roomStatus('Código copiado: '+code+'.');}
  catch{roomStatus('Comparte este código: '+code+'.');}
 };
 el('leaveRoom').onclick=()=>exit('Has salido de la sala.');
 el('startRoom').onclick=()=>{
  if(role!=='host'||members.length<2||state&&state.phase!=='finished')return;
  state=start(members.length);revision++;roomNote='';show();broadcast();
 };
 rooms.addEventListener('open',event=>{
  if(role==='guest'){hostPeer=event.detail;rooms.send(hostPeer,{type:'hello'});}
 });
 rooms.addEventListener('message',event=>{
  const {id,packet}=event.detail;
  if(role==='host'){
   if(packet.type==='hello'&&!members.includes(id)){
    if(state&&state.phase!=='finished'||members.length>=teams.length){
     rooms.send(id,{type:'notice',text:'La sala está llena o ya hay una partida en marcha.'});rooms.kick(id);return;
    }
    if(state?.phase==='finished')state=null;
    members.push(id);revision++;show();broadcast();
   }else if(packet.type==='action'&&members.includes(id)&&!submit(members.indexOf(id),packet))sendView(id);
  }else if(role==='guest'&&id===hostPeer){
   if(packet.type==='notice'){exit(packet.text);return;}
   if(packet.type!=='state'||!Number.isInteger(packet.revision)||packet.revision<revision||!teams[packet.seat])return;
   const prior=state?.phase, ownTurn=state?.active===seat;
   revision=packet.revision;code=packet.code;seat=packet.seat;seats=packet.seats;state=packet.state;pending=false;
   roomNote=packet.notice;waitingBusy(false);showRoom();
   if(state?.phase==='move'&&prior==='roll'){animateDie();return;}
   show();
   if(ownTurn&&prior==='move'&&state?.phase==='question')el('question').focus();
   if(ownTurn&&prior==='question'&&state?.phase==='feedback')el('continue').focus();
  }
 });
 rooms.addEventListener('drop',event=>{
  if(role==='guest'){exit('Se ha cerrado la conexión con la sala.');return;}
  if(role!=='host'||!members.includes(event.detail))return;
  members=members.filter(id=>id!==event.detail);
  if(state){state=null;roomNote='Se desconectó una persona. Puedes empezar otra partida con quienes quedan.';}
  revision++;show();broadcast();
 });
 rooms.addEventListener('problem',event=>{
  if(!seats)exit(event.detail);
  else roomStatus(event.detail);
 });
}
