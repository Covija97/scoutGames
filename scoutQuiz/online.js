'use strict';
globalThis.ScoutQuizOnline=(()=>{
 const rooms=createScoutRooms('scoutgames-gran-reto-v1-',3);
 const host='host';
 const colors=['#ecc47b','#a8ca96','#86bddd','#e8a2ab'];
 const people=new Map();
 let role='',code='',hostPeer='',alias='',view=null,match=null;
 let attempt=0,joinTimer=0,nextPlayer=0,nextRound=0;
 const status=message=>{el('onlineStatus').textContent=message;};

 function renderRoom(){
  const joined=Boolean(view),canStart=role==='host'&&joined&&!view.playing;
  el('roomSetup').hidden=joined;
  el('roomLobby').hidden=!joined;
  el('roomStandings').hidden=!joined;
  el('roomCode').textContent=joined?code:'';
  el('roomStartActions').hidden=!canStart;
  el('startRoom').disabled=!canStart||view.connected<2;
  el('startRoom').textContent=view?.round?'Jugar otra partida':'Empezar partida';
  const busy=Boolean(role)&&!joined;
  for(const id of ['createRoom','joinRoom','roomInput','roomAlias'])el(id).disabled=busy;

  let players=view?.players??[];
  const finished=Boolean(view?.round)&&!view.playing;
  if(finished)players=[...players].sort((a,b)=>(b.points??-1)-(a.points??-1));
  const top=finished?players[0]?.points:null;
  const winners=top==null?[]:players.filter(player=>player.points===top);
  const winnerLine=el('roomWinner');
  winnerLine.hidden=!winners.length;
  winnerLine.textContent=winners.length===1?'Gana '+winners[0].name:
   winners.length?'Empate entre '+new Intl.ListFormat('es').format(winners.map(player=>player.name)):'';
  el('roomPlayers').replaceChildren(...players.map(player=>{
   const item=document.createElement('li'),name=document.createElement('strong'),score=document.createElement('span');
   item.style.setProperty('--player-color',colors[player.color]);
   if(winners.includes(player))item.dataset.winner='true';
   name.textContent=player.name+(player.id===view.playerId?' · Tú':'');
   score.textContent=player.points!=null?number(player.points)+' puntos':player.away?'Se desconectó':
    view.round?player.correct+' de '+rules.prizes.length+' aciertos':'En la sala';
   item.append(name,score);
   return item;
  }));
 }

 function leave(message='',solo=false){
  const wasPlaying=Boolean(view?.round);
  attempt++;clearTimeout(joinTimer);rooms.close();people.clear();
  role='';code='';hostPeer='';view=null;match=null;nextPlayer=0;nextRound=0;
  if(solo||wasPlaying)setQuizMode(!solo);
  renderRoom();status(message);
 }

 function player(name){
  const id=nextPlayer++;
  const color=colors.findIndex((_,index)=>![...people.values()].some(person=>person.color===index));
  return {id,color,name:typeof name==='string'&&name.trim().slice(0,18)||'Jugador '+(id+1)};
 }

 function stateFor(person){
  const playing=Boolean(match)&&[...match.players.values()].some(entry=>!entry.away&&entry.run.phase!=='end');
  const players=match?[...match.players.values()].map(({person,run,away})=>({
   ...person,away,correct:run.correct,points:run.phase==='end'?rules.score(run):null
  })):[...people.values()];
  return {type:'state',code,playerId:person.id,connected:people.size,round:match?.round??0,
   seed:match?.seed??0,playing,players};
 }

 function showState(snapshot){
  const startingRound=snapshot.playing&&snapshot.round!==view?.round;
  view=snapshot;
  clearTimeout(joinTimer);
  renderRoom();
  if(view.playing)status(view.players.find(player=>player.id===view.playerId)?.points==null?
   'Partida en curso.':'Has terminado. Esperando al resto de la sala…');
  else if(view.round)status(view.connected<2?'Hace falta otra persona para la revancha.':
   'Partida terminada. Quien creó la sala puede empezar otra.');
  else status(view.connected<2?'Comparte el código para que se una otra persona.':
   'La sala está lista. Quien la creó puede iniciar la partida.');
  if(startingRound)startOnlineQuiz(view.seed);
 }

 function broadcast(){
  for(const [id,person] of people){
   const snapshot=stateFor(person);
   if(id===host)showState(snapshot);
   else rooms.send(id,snapshot);
  }
 }

 function acceptProgress(id,round,moves){
  const entry=match?.players.get(id);
  if(!entry||entry.away||entry.run.phase==='end'||round!==match.round||!Array.isArray(moves))return;
  const previous=entry.run.moves;
  if(moves.length<=previous.length||!previous.every((move,index)=>move===moves[index]))return;
  const updated=rules.replayRun(match.seed,moves);
  if(!updated||updated.phase!=='end'&&updated.correct<=entry.run.correct)return;
  entry.run=updated;
  broadcast();
 }

 function progress(moves){
  if(!view?.playing)return;
  if(role==='host')acceptProgress(host,view.round,moves);
  else if(role==='guest')rooms.send(hostPeer,{type:'progress',round:view.round,moves});
 }

 el('onlineMode').onclick=()=>{
  if(starting||multiplayer)return;
  setQuizMode(true);renderRoom();
  el('createRoom').focus({preventScroll:true});
 };
 el('leaveRoom').onclick=()=>{
  leave('',true);
  el('onlineMode').focus({preventScroll:true});
 };
 el('createRoom').onclick=async()=>{
  if(role)return;
  const mine=++attempt;
  role='host';alias=el('roomAlias').value;
  FestivalVoice.activate();
  renderRoom();status('Creando sala…');
  try{
   const key=await rooms.create();
   if(mine!==attempt||!key)return;
   code=key;people.set(host,player(alias));broadcast();
  }catch(error){if(mine===attempt)leave(error.message);}
 };
 el('joinForm').onsubmit=async event=>{
  event.preventDefault();
  if(role)return;
  const key=el('roomInput').value;
  if(!/^[A-Z0-9]{6}$/.test(key)){status('Escribe un código de seis caracteres.');return;}
  const mine=++attempt;
  role='guest';code=key;alias=el('roomAlias').value;
  FestivalVoice.activate();
  renderRoom();status('Conectando…');
  joinTimer=setTimeout(()=>leave('La sala no responde. Comprueba el código y vuelve a intentarlo.'),35000);
  try{await rooms.join(key);}
  catch(error){if(mine===attempt)leave(error.message);}
 };
 el('roomInput').oninput=event=>{
  const field=event.target;
  field.value=field.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
 };
 el('copyRoom').onclick=async()=>{
  const key=code,copied=await ScoutGame.copyText(key);
  if(code===key)status((copied?'Código copiado: ':'Comparte este código: ')+key+'.');
 };
 el('startRoom').onclick=()=>{
  if(role!=='host'||people.size<2||view?.playing)return;
  const seed=crypto.getRandomValues(new Uint32Array(1))[0],players=new Map();
  for(const [id,person] of people)players.set(id,{person,run:rules.start(rules.seededShuffle(seed)),away:false});
  match={round:++nextRound,seed,players};
  FestivalVoice.activate();
  broadcast();
 };

 rooms.addEventListener('open',event=>{
  if(role!=='guest')return;
  hostPeer=event.detail;
  rooms.send(hostPeer,{type:'hello',alias});
 });
 rooms.addEventListener('message',event=>{
  const {id,packet}=event.detail;
  if(role==='host'&&packet.type==='hello'&&!people.has(id)){
   if(!people.has(host)||view?.playing||people.size>=colors.length){
    rooms.send(id,{type:'notice',text:'La sala está llena o ya hay una partida en marcha.'});
    rooms.kick(id);return;
   }
   people.set(id,player(packet.alias));broadcast();
  }else if(role==='host'&&packet.type==='progress'&&people.has(id)){
   acceptProgress(id,packet.round,packet.moves);
  }else if(role==='guest'&&id===hostPeer){
   if(packet.type==='notice'){leave(packet.text);return;}
   if(packet.type==='state'&&packet.code===code&&Array.isArray(packet.players)&&Number.isInteger(packet.round))showState(packet);
  }
 });
 rooms.addEventListener('drop',event=>{
  if(role==='guest'){leave('Se ha cerrado la conexión con la sala.');return;}
  if(role!=='host'||!people.delete(event.detail))return;
  const entry=match?.players.get(event.detail);
  if(entry)entry.away=true;
  broadcast();
 });
 rooms.addEventListener('problem',event=>{
  if(!view)leave(event.detail);
  else status(event.detail);
 });
 window.addEventListener('pagehide',()=>{
  if(role)leave('Se ha cerrado la conexión con la sala.');
 });
 return {progress};
})();
