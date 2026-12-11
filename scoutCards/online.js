'use strict';
{
 const rooms=createScoutRooms('scoutgames-cards-v3-',1);
 let code='',guest='',hostPeer='',soloMatch=null;
 let revision=-1,gameNumber=0,displayedGame=0,generation=0;
 let work=Promise.resolve();

 function roomStatus(message){el('onlineStatus').textContent=message;}
 function waitingBusy(waiting){
  el('createRoom').disabled=waiting;
  el('joinRoom').disabled=waiting;
 }
 function showRoom(message){
  const joined=Boolean(code&&inRoom&&(side==='host'||connected));
  const other=Boolean(side==='host'?guest:connected);
  el('roomPanel').hidden=!joined;
  el('createRoom').hidden=joined;el('joinForm').hidden=joined;
  el('roomCode').textContent=code;
  el('roomPlayers').replaceChildren(...Array.from({length:other?2:1},(_,seat)=>{
   const item=document.createElement('li');
   item.textContent=playerName(seat)+(seat===ownIndex()?' · Tú':'');return item;
  }));
  el('startRoom').hidden=side!=='host'||online()&&match.phase!=='finished';
  el('startRoom').disabled=!other;
  el('startRoom').textContent=online()?'Jugar otra partida':'Empezar partida';
  roomStatus(message??(joined?(online()?(match.phase==='finished'?'Podéis jugar otra partida desde esta sala.':'Partida en curso.'):
   other?'Las dos patrullas están listas. Quien creó la sala puede empezar.':'Comparte el código y espera a la otra patrulla.'):''));
 }
 function prepare(role,key){
  soloMatch=match;inRoom=true;side=role;code=key;
  connected=false;awaiting=false;revision=-1;
  waitingBusy(true);show();
 }
 function exit(message){
  generation++;work=Promise.resolve();rooms.close();
  match=soloMatch??match;
  soloMatch=null;side=null;inRoom=false;connected=false;awaiting=false;
  code='';guest='';hostPeer='';revision=-1;gameNumber=0;displayedGame=0;
  waitingBusy(false);show();showRoom(message);
 }
 function enqueue(callback){
  const room=generation;
  work=work.then(()=>{if(room===generation)return callback();});
  work.catch(()=>roomStatus('No se pudo mostrar la jugada. Puedes salir y crear otra sala.'));
 }
 function sendState(){
  if(!guest)return;
  let view=null;
  if(online()){
   const privateRun=match.runs[0];
   const move=match.lastMove;
   view={...match,lastMove:move?.action==='discard'&&move.player===0?{...move,id:undefined}:move,runs:[
    {...privateRun,hand:privateRun.hand.map(()=>null),deck:privateRun.deck.map(()=>null),discard:privateRun.discard.map(()=>null),log:[]},
    {...match.runs[1],deck:match.runs[1].deck.map(()=>null),discard:match.runs[1].discard.map(()=>null)}
   ]};
  }
  rooms.send(guest,{type:'state',code,revision,gameNumber,match:view});
 }
 async function submit(player,packet){
  if(!connected||!online()||packet.revision!==revision||!applyOnlineAction(player,packet)){
   if(player===1)sendState();
   else if(packet.action==='play')el('message').textContent='No tienes energía suficiente para jugar esta carta.';
   return;
  }
  revision++;
  sendState();showRoom();
  await presentOnlineMove(match.lastMove);
 }
 globalThis.onlineAction=(action,index)=>{
  if(busy||!canAct())return;
  const packet={type:'action',revision,action,index};
  if(side==='host')enqueue(()=>submit(0,packet));
  else{
   awaiting=true;
   rooms.send(hostPeer,packet);
   el('message').textContent='Enviando tu jugada…';
  }
 };
 el('createRoom').onclick=async()=>{
  if(inRoom||busy)return;
  prepare('host','');roomStatus('Creando sala…');
  try{code=await rooms.create();revision=0;waitingBusy(false);showRoom();}
  catch(error){exit(error.message);}
 };
 el('joinForm').onsubmit=async event=>{
  event.preventDefault();
  if(inRoom||busy)return;
  const key=el('roomInput').value.trim().toUpperCase();
  if(!/^[A-Z0-9]{6}$/.test(key)){roomStatus('Escribe un código de seis caracteres.');return;}
  prepare('guest',key);roomStatus('Conectando…');
  try{await rooms.join(key);}catch(error){exit(error.message);}
 };
 el('roomInput').oninput=event=>{
  event.target.value=event.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
 };
 el('copyRoom').onclick=async()=>{
  try{await navigator.clipboard.writeText(code);roomStatus('Código copiado: '+code+'.');}
  catch{roomStatus('Comparte este código: '+code+'.');}
 };
 el('leaveRoom').onclick=()=>exit('Has salido de la sala.');
 el('startRoom').onclick=()=>{
  if(side!=='host'||!guest||busy||online()&&match.phase!=='finished')return;
  enqueue(async()=>{
   if(!guest||online()&&match.phase!=='finished')return;
   match=newMatch(Number(el('campPick').value),'online');gameNumber++;revision++;
   sendState();showRoom();await showOpeningHand(true);
  });
 };
 rooms.addEventListener('open',event=>{
  if(side==='guest'){hostPeer=event.detail;rooms.send(hostPeer,{type:'hello'});}
 });
 rooms.addEventListener('message',event=>{
  const {id,packet}=event.detail;
  if(side==='host'){
   if(packet.type==='hello'&&!guest&&!online()){
    guest=id;connected=true;revision++;sendState();showRoom();
   }else if(id===guest&&packet.type==='action')enqueue(()=>submit(1,packet));
   else if(id!==guest){rooms.send(id,{type:'notice',text:'La sala ya está ocupada.'});rooms.kick(id);}
  }else if(side==='guest'&&id===hostPeer){
   if(packet.type==='notice'){exit(packet.text);return;}
   if(packet.type!=='state'||!Number.isInteger(packet.revision))return;
   enqueue(async()=>{
    if(packet.revision<revision||packet.revision===revision&&!awaiting)return;
    const updated=packet.revision>revision;
    revision=packet.revision;code=packet.code;connected=true;awaiting=false;
    waitingBusy(false);
    if(!packet.match){show();showRoom();return;}
    if(!validMatch(packet.match)||packet.match.mode!=='online')return;
    const opening=displayedGame!==packet.gameNumber;
    displayedGame=packet.gameNumber;match=packet.match;
    el('campPick').value=String(current().camp);
    showRoom();
    if(opening)await showOpeningHand();
    else await presentOnlineMove(updated?match.lastMove:null);
   });
  }
 });
 rooms.addEventListener('drop',event=>{
  if(side==='guest'){exit('Se ha cerrado la conexión con la sala.');return;}
  if(event.detail!==guest)return;
  generation++;work=Promise.resolve();guest='';connected=false;awaiting=false;
  match=soloMatch;revision++;show();showRoom('La otra patrulla se ha desconectado. Puedes compartir el código de nuevo.');
 });
 rooms.addEventListener('problem',event=>{
  if(!connected&&side==='guest')exit(event.detail);
  else roomStatus(event.detail);
 });
}
