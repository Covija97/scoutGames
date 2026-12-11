'use strict';
const {el,shuffle,painter,tree,scout}=ScoutGame;
const {prompts,replies}=CampPhrases;
const rooms=PhraseRooms;
const minimum=4,maximum=10,handSize=6,totalRounds=5,maxReply=120;
const hostId='host';
let role='', code='', nickname='', hostPeer='', pending=false, state=null, game=null;
let draftRound=0;

function room(name){
 return {phase:'lobby',round:0,players:new Map([[hostId,{name,hand:[],points:0}]])};
}
function beginRound(run){
 run.round++;
 run.prompt=run.prompts.pop();
 run.plays=new Map();
 run.votes=new Map();
 run.order=[];
 run.tokens=shuffle([...Array(maximum).keys()]);
 run.result=[];
 run.phase='write';
 for(const player of run.players.values()){
  while(player.hand.length<handSize){
   if(!run.deck.length){run.deck=shuffle(run.discard);run.discard=[];}
   if(!run.deck.length)break;
   player.hand.push(run.deck.pop());
  }
 }
}
function beginGame(run){
 if(!['lobby','finished'].includes(run.phase)||run.players.size<minimum)return false;
 run.prompts=shuffle([...prompts.keys()]);
 run.deck=shuffle([...replies.keys()]);run.discard=[];run.round=0;
 for(const player of run.players.values()){player.points=0;player.hand=[];}
 beginRound(run);return true;
}
function updatePhase(run){
 if(run.phase==='write'&&run.plays.size===run.players.size){
  run.order=shuffle([...run.plays.values()]);
  run.phase='vote';
 }else if(run.phase==='vote'&&run.votes.size===run.players.size){
  const tally=new Map();
  for(const id of run.votes.values())tally.set(id,(tally.get(id)||0)+1);
  const top=Math.max(...tally.values());
  run.result=run.order.map(({token,text,player})=>{
   const votes=tally.get(token)||0, winner=votes===top;
   if(winner)run.players.get(player).points++;
   return {text,name:run.players.get(player).name,votes,winner};
  });
  run.phase='result';
 }
}
function action(run,id,packet){
 const player=run.players.get(id);
 if(!player)return false;
 if(packet.type==='start')return id===hostId&&beginGame(run);
 if(packet.type==='next'&&id===hostId&&run.phase==='result'){
  if(run.round===totalRounds){run.phase='finished';return true;}
  for(const answer of run.plays.values())if(answer.card!==undefined)run.discard.push(answer.card);
  beginRound(run);return true;
 }
 if(packet.round!==run.round)return false;
 if(run.phase==='write'&&!run.plays.has(id)){
  let text,card;
  if(packet.type==='play'&&player.hand.includes(packet.card)){
   card=packet.card;text=replies[card];player.hand.splice(player.hand.indexOf(card),1);
  }else if(packet.type==='write'){
   text=cleanReply(packet.text);
   if(!text)return false;
  }else return false;
  run.plays.set(id,{token:run.tokens.pop(),player:id,text,card});
 }else if(packet.type==='vote'&&run.phase==='vote'&&!run.votes.has(id)&&
          run.order.some(answer=>answer.token===packet.token)&&run.plays.get(id)?.token!==packet.token){
  run.votes.set(id,packet.token);
 }else return false;
 updatePhase(run);return true;
}
function removePlayer(run,id){
 const player=run.players.get(id);
 if(!player)return;
 run.players.delete(id);
 if(!['write','vote','result'].includes(run.phase))return;
 run.discard.push(...player.hand);
 if(run.phase==='result'){
  if(run.players.size<3)run.phase='finished';
  return;
 }
 const answer=run.plays.get(id);
 if(answer){
  run.plays.delete(id);
  if(answer.card!==undefined)run.discard.push(answer.card);
  run.order=run.order.filter(entry=>entry!==answer);
 }
 run.votes.delete(id);
 if(answer)for(const [voter,token] of run.votes)if(token===answer.token)run.votes.delete(voter);
 if(run.players.size<3){run.phase='finished';return;}
 updatePhase(run);
}
function snapshot(run,id){
 const player=run.players.get(id), played=run.plays?.get(id);
 return {
  code,phase:run.phase,round:run.round,prompt:run.prompt,host:id===hostId,
  players:[...run.players].map(([key,{name,points}])=>({name,points,you:id===key})),
  hand:player.hand,played:played?{token:played.token,text:played.text}:null,voted:run.votes?.get(id),
  done:run.phase==='write'?run.plays.size:run.phase==='vote'?run.votes.size:0,
  answers:run.phase==='vote'?run.order.map(({token,text})=>({token,text})):[],result:run.phase==='result'?run.result:[]
 };
}
function publish(){
 for(const id of game.players.keys()){
  const view=snapshot(game,id);
  if(id===hostId){state=view;render();}
  else rooms.send(id,{type:'state',view});
 }
}
function request(type,data={}){
 if(!state||pending)return;
 const packet={type,round:state.round,...data};
 if(role==='host'){
  if(action(game,hostId,packet))publish();
 }else{
  pending=true;render();
  rooms.send(hostPeer,packet);
 }
}
function render(){
 el('entry').hidden=Boolean(state);
 el('lobby').hidden=!state;
 el('round').hidden=true;
 el('writeForm').hidden=true;
 el('advance').hidden=true;
 if(!state){el('stageTitle').textContent='Crea una sala o únete';return;}
 const {players,phase,round}=state;
 el('roomCode').textContent=state.code;
 el('playerCount').textContent=players.length+'/'+maximum;
 el('players').replaceChildren(...players.map(person=>{
  const item=document.createElement('li'), points=document.createElement('b');
  item.append(person.name+(person.you?' (tú)':''));points.textContent=person.points+' '+(person.points===1?'punto':'puntos');
  item.append(points);return item;
 }));
 if(phase==='lobby'||phase==='finished'){
  const finished=phase==='finished';
  el('stageTitle').textContent=finished?'Fin de la partida':'Sala de campamento';
  if(finished){
   const highest=Math.max(...players.map(person=>person.points));
   const winners=players.filter(person=>person.points===highest).map(person=>person.name);
   el('status').textContent=players.length<3?'Partida cerrada porque quedan menos de tres personas.':
    winners.length===1?'Gana '+winners[0]+' con '+highest+(highest===1?' punto.':' puntos.'):'Empate entre '+winners.join(', ')+' con '+highest+' puntos.';
  }else el('status').textContent=players.length<minimum?'Comparte el código. Faltan '+(minimum-players.length)+' para empezar.':'Todo listo. Quien creó la sala puede empezar.';
  draftRound=0;
  if(state.host){
   el('advance').hidden=false;el('advance').disabled=players.length<minimum;
   el('advance').textContent=finished?'Jugar otra partida':'Empezar partida';
   el('advance').onclick=()=>request('start');
  }
  return;
 }
 el('round').hidden=false;
 el('prompt').textContent=prompts[state.prompt];
 const title='Ronda '+round+'/'+totalRounds+' · ';
 if(phase==='write'){
  el('stageTitle').textContent=title+'Completa la frase';
  const submitted=Boolean(state.played);
  if(draftRound!==round){el('written').value='';draftRound=round;}
  el('writeForm').hidden=submitted;
  el('submitWritten').disabled=pending;
  const hand=state.hand.map(card=>answerButton(replies[card],()=>request('play',{card}),submitted));
  if(submitted)hand.unshift(answerButton(state.played.text,null,true,true,true));
  el('choices').replaceChildren(...hand);
  el('status').textContent=pending?'Enviando tu respuesta…':
   (submitted?'Respuesta enviada. ':'Elige una carta. ')+state.done+'/'+players.length+' han respondido.';
 }else if(phase==='vote'){
  el('stageTitle').textContent=title+'Vota tu favorita';
  const submitted=state.voted!==undefined;
  el('choices').replaceChildren(...state.answers.map(({token,text})=>{
   const mine=token===state.played?.token;
   return answerButton(text,()=>request('vote',{token}),submitted||mine,token===state.voted,mine);
  }));
  el('status').textContent=pending?'Enviando tu voto…':
   (submitted?'Voto enviado. ':'Elige una respuesta ajena. ')+state.done+'/'+players.length+' han votado.';
 }else{
  el('stageTitle').textContent=title+'Resultados';
  el('choices').replaceChildren(...state.result.map(answer=>{
   const item=document.createElement('div'), label=document.createElement('small');
   item.className='phrase-card'+(answer.winner?' winner':'');
   label.textContent=answer.name+' · '+answer.votes+(answer.votes===1?' voto':' votos')+(answer.winner?' · +1 punto':'');
   item.append(answer.text,label);return item;
  }));
  el('status').textContent=state.host?'Puedes continuar cuando todos hayan leído las respuestas.':'Esperando a que quien creó la sala continúe.';
  if(state.host){
   el('advance').hidden=false;el('advance').disabled=false;
   el('advance').textContent=round===totalRounds?'Ver resultado final':'Siguiente ronda';
   el('advance').onclick=()=>request('next');
  }
 }
}
function answerButton(text,handler,disabled,selected=false,mine=false){
 const button=document.createElement('button');
 button.className='phrase-card'+(mine?' mine':'');
 button.textContent=text;
 if(mine){const label=document.createElement('small');label.textContent='Tu respuesta';button.append(label);}
 button.disabled=disabled||pending;
 button.setAttribute('aria-pressed',String(selected));
 button.onclick=handler;
 return button;
}
function status(text){el('status').textContent=text;}
function entryBusy(busy){el('create').disabled=busy;el('join').disabled=busy;}
function exit(message=''){
 rooms.close();role='';state=null;game=null;hostPeer='';pending=false;draftRound=0;el('written').value='';
 entryBusy(false);render();status(message);
}
function cleanReply(value){
 return typeof value==='string'?value.trim().replace(/\s+/g,' ').slice(0,maxReply):'';
}
function cleanName(value){return typeof value==='string'?value.trim().replace(/\s+/g,' ').slice(0,24):'';}
async function enter(asHost){
 if(role)return;
 nickname=cleanName(el('nickname').value);
 const key=el('code').value.trim().toUpperCase();
 if(!nickname){status('Escribe un apodo para entrar.');el('nickname').focus();return;}
 if(!asHost&&!/^[A-Z0-9]{6}$/.test(key)){status('Introduce el código de seis caracteres.');el('code').focus();return;}
 role=asHost?'host':'guest';entryBusy(true);
 status(asHost?'Creando sala…':'Buscando sala…');
 try {
  if(asHost){
   code=await rooms.create();game=room(nickname);publish();
  }else await rooms.join(key);
 }catch(error){exit(error.message);}
}
el('writeForm').onsubmit=event=>{
 event.preventDefault();
 if(state?.phase!=='write'||state.played)return;
 const text=cleanReply(el('written').value);
 if(text)request('write',{text});
 else el('written').focus();
};
el('create').onclick=()=>enter(true);
el('joinForm').onsubmit=event=>{event.preventDefault();enter(false);};
el('code').oninput=event=>{event.target.value=event.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);};
el('copy').onclick=async()=>{
 try {await navigator.clipboard.writeText(state.code);status('Código copiado: '+state.code+'.');}
 catch {status('Comparte este código: '+state.code+'.');}
};
el('leave').onclick=()=>exit('Has salido de la sala.');
rooms.addEventListener('open',event=>{
 if(role==='guest'){hostPeer=event.detail;rooms.send(hostPeer,{type:'hello',name:nickname});}
});
rooms.addEventListener('message',event=>{
 const {id,packet}=event.detail;
 if(role==='host'&&game){
  if(packet.type==='hello'&&!game.players.has(id)){
   const name=cleanName(packet.name);
   const problem=!['lobby','finished'].includes(game.phase)?'La partida ya ha empezado.':
    game.players.size>=maximum?'La sala está llena.':!name?'Escribe un apodo.':
    [...game.players.values()].some(player=>player.name.toLowerCase()===name.toLowerCase())?'Ese apodo ya está en uso.':'';
   if(problem){rooms.send(id,{type:'notice',text:problem});rooms.kick(id);return;}
   game.players.set(id,{name,hand:[],points:0});publish();
  }else if(action(game,id,packet))publish();
  else if(game.players.has(id))rooms.send(id,{type:'state',view:snapshot(game,id)});
 }else if(role==='guest'&&id===hostPeer){
  if(packet.type==='notice'&&typeof packet.text==='string')exit(packet.text);
  else if(packet.type==='state'&&packet.view&&Array.isArray(packet.view.players)){
   state=packet.view;pending=false;render();
  }
 }
});
rooms.addEventListener('drop',event=>{
 if(role==='guest'){exit('Se ha cerrado la conexión con la sala.');return;}
 if(role==='host'&&game){removePlayer(game,event.detail);publish();}
});
rooms.addEventListener('problem',event=>{
 if(!state)exit(event.detail);
 else status(event.detail);
});

function drawScene(){
 const rect=painter(el('scene'));
 rect(0,0,320,96,'#2e4550');rect(0,58,320,38,'#4e7054');rect(230,12,17,14,'#f5d399');
 for(let i=0;i<55;i++)rect((i*73)%320,(i*17)%47,2,1,'#bccab0');
 [17,41,73,262,286,310].forEach((x,i)=>tree(rect,x,72+i%2*8));
 rect(131,82,57,4,'#405542');rect(144,80,30,3,'#765c47');
 for(let row=0;row<14;row++)rect(151+Math.abs(7-row)/2,66+row,Math.min(17,row+2),1,row<8?'#d99252':'#f5bd69');
 rect(156,74,7,5,'#fde29a');
 ['#e7a65a','#e5cc6d','#86afcc','#d68176','#9bc67e'].forEach((color,index)=>{
  const x=[91,113,139,189,213][index],y=[65,56,52,54,64][index];
  scout(rect,x,y,color);
 });
}
drawScene();render();
