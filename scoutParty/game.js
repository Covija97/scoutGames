'use strict';
const {el,shuffle,painter}=ScoutGame;
const {start,action,view,formatFor}=CampParty;
const rooms=createScoutRooms('scoutgames-festival-v8-',3);
const arcade=FestivalArcadeView;
const members=new Map();
const {colors,paint}=FestivalCharacters;
const podium=FestivalPodium;
let role='',code='',guestHost='',nickname='',run=null,state=null,waiting=false,nextId=1,notice='';
let hostTimer=0,scheduled='',rouletteTimer=0,spinRound=0,wheelStep=0,lobbyArrival='';
for(let rounds=3;rounds<=12;rounds++){
 const option=document.createElement('option');option.value=String(rounds);option.textContent=String(rounds);
 el('roundTotal').append(option);
}
el('roundTotal').value='5';
function status(text){el('status').textContent=text;}
function busy(value){el('create').disabled=value;el('join').disabled=value;}
function exit(message){
 rooms.close();role='';code='';guestHost='';run=null;state=null;waiting=false;
 nextId=1;members.clear();notice='';lobbyArrival='';arcade.stop();resetTimers();
 el('inviteQr').open=false;el('qrCanvas').hidden=true;qrCode='';
 busy(false);render();status(message);
}
function resetTimers(){
 clearTimeout(hostTimer);clearInterval(rouletteTimer);
 scheduled='';spinRound=0;podium.reset();
}
function schedule(){
 const type=run?.phase==='roulette'?'reveal':run?.phase==='recap'?'next':'';
 const key=type?run.round+':'+type:'';
 if(key===scheduled)return;
 clearTimeout(hostTimer);scheduled=key;
 if(key)hostTimer=setTimeout(()=>request(type),type==='reveal'?3600:11000);
}
function receiveState(next){
 if(next.phase==='lobby'){
  const arrivals=next.players.filter(person=>state?
   !state.players.some(previous=>previous.id===person.id):role==='guest'&&person.id===next.me);
  if(arrivals.length){
   const names=new Intl.ListFormat('es').format(arrivals.map(person=>person.name));
   lobbyArrival='¡'+names+(arrivals.length===1?' se ha unido':' se han unido')+' a la sala!';
  }else if(state?.phase!=='lobby'||next.players.length<state.players.length){
   lobbyArrival='';
  }
 }else lobbyArrival='';
 state=next;render();
}
function publish(){
 const group=[...members.values()];
 for(const [key,person] of members){
  const payload={type:'state',code,notice,view:view(run,person.id,group)};
  if(key==='host')receiveState(payload.view);
  else rooms.send(key,payload);
 }
 schedule();
}
function request(type,choice){
 if(!state||waiting)return;
 const packet={type,phase:state.phase,round:state.round,choice};
 if(role==='host'){
  if(type==='start'&&(!run||run.phase==='finished')&&members.size>=2){
   resetTimers();run=start([...members.values()],Number(el('roundTotal').value),Math.random,shuffle);notice='';publish();
  }else if(action(run,0,packet,Math.random,shuffle))publish();
 }else{
  waiting=true;rooms.send(guestHost,packet);render();
 }
}
function piece(index,kind){
 const token=document.createElement('span');
 token.className=kind;token.textContent=String(index+1);
 token.style.setProperty('--pawn',colors[index]);return token;
}
function roulette(){
 const list=el('roulette'),wheel=el('rouletteWheel'),phase=state?.phase;
 wheel.hidden=!['roulette','ready'].includes(phase);
 if(wheel.hidden){clearInterval(rouletteTimer);spinRound=0;return;}
 function pointAt(index){
  wheelStep=index;
  wheel.style.setProperty('--wheel-angle',(index*90-45)+'deg');
  Array.from(list.children).forEach((item,i)=>item.classList.toggle('highlight',i===index%4));
 }
 if(phase!=='roulette'||spinRound!==state.round){
  clearInterval(rouletteTimer);
  list.replaceChildren(...state.candidates.map(key=>{
   const card=document.createElement('li'),game=FestivalArcade.games[key];
   const content=document.createElement('div'),label=document.createElement('strong'),format=document.createElement('small');
   label.textContent=game.title;format.textContent=formatFor(state.players.length,key).label;
   content.append(FestivalArt.preview(game),label,format);card.append(content);
   if(key===state.challenge?.kind){card.classList.add('chosen');card.setAttribute('aria-current','true');}
   return card;
  }));
 }
 if(phase==='ready'){
  const index=state.candidates.indexOf(state.challenge.kind);
  if(index>=0)pointAt(wheelStep+(index-wheelStep%4+4)%4);
 }
 if(phase==='roulette'&&spinRound!==state.round){
  spinRound=state.round;
  let index=0;
  pointAt(index);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)rouletteTimer=setInterval(()=>pointAt(++index),135);
 }
}
function renderCatalog(){
 const {groups,games}=FestivalCatalog;
 const entries=Object.values(games);
 el('catalogSummary').textContent='Catálogo de '+entries.length+' minijuegos';
 el('catalog').replaceChildren(...groups.map(group=>{
  const section=document.createElement('section'), heading=document.createElement('h3'),list=document.createElement('ul');
  const available=entries.filter(entry=>entry.group===group.id);
  heading.textContent=group.name+' · '+available.length+' minijuegos';list.className='catalog-list';
  for(const game of available){
   const card=document.createElement('li'),title=document.createElement('p'),hint=document.createElement('p');
   title.className='catalog-title';title.textContent=game.title;hint.textContent=game.hint;
   card.append(FestivalArt.preview(game),title,hint);
   if(game.reference){
    const inspiration=document.createElement('small');
    inspiration.textContent='Inspiración: '+game.reference;
    card.append(inspiration);
   }
   list.append(card);
  }
  section.append(heading,list);return section;
 }));
}
function standings(revealed){
 const table=el('standings');table.hidden=!state?.round||!revealed;
 const ordered=[...(state?.players||[])].sort((a,b)=>(b.points||0)-(a.points||0));
 let lastPoints=null,place=0;
 el('ranking').replaceChildren(...ordered.map((person,index)=>{
  if(lastPoints!==person.points)place=index+1;
  lastPoints=person.points;
  const row=document.createElement('tr');
  for(const value of [place,person.name+(person.id===state.me?' · Tú':''),person.points??0]){
   const cell=document.createElement('td');cell.textContent=value;row.append(cell);
  }
  return row;
 }));
}
function teams(){
 const panel=el('matchup');
 panel.hidden=!state?.teams||state.phase==='finished';
 if(panel.hidden)return;
 const format=document.createElement('b');format.className='format';format.textContent=state.format;
 panel.replaceChildren(format,...state.teams.map(team=>{
  const label=document.createElement('span');
  label.className='team-members';
  team.forEach((id,index)=>{
   const seat=state.players.findIndex(p=>p.id===id);
   if(index)label.append(' + ');
   label.append(piece(seat,'token'),state.players[seat].name+(id===state.me?' (tú)':''));
  });
  return label;
 }));
}
const lines={
 lobby:['¡Ya estamos en la sala! Pasad el código a quien falte por llegar.','¡Micrófono listo y faroles encendidos! Estamos esperando a los demás jugadores.'],
 roulette:['¡Que gire la ruleta! ¿Qué reto nos deparará el campamento?','¡Agarraos las pañoletas! La siguiente prueba está a punto de salir.','¡Sube la tensión! Vamos a descubrir el siguiente minijuego.','¡Mirad la ruleta! Esta ronda puede cambiarlo todo.'],
 start:['¡Luces listas y jugadores preparados! Mirad la cuenta atrás.','¡El cronómetro está a punto de arrancar! Dadlo todo.','¡Ya estamos todos! Que se prepare el campamento.'],
 rise:['¡Preparad un redoble! El podio está subiendo.','¡Silencio en el campamento! Vamos a ver quién toma la delantera.','¡Estos pedestales tienen algo que contar! Mirad a lo alto.'],
 crown:[
  (winner,old)=>'¡'+winner+' le ha quitado la corona a '+old+'! ¡Tenemos nuevo líder!',
  (winner,old)=>'¡Vuelco en el podio! La corona de '+old+' ya está en manos de '+winner+'.',
  (winner,old)=>'¡Increíble remontada! '+winner+' acaba de arrebatarle la corona a '+old+'.'
 ]
};
function line(kind){const options=lines[kind];return options[((state?.round||1)-1)%options.length];}
function pointText(points){return points+' '+(points===1?'punto':'puntos');}
function chaseLine(){
 if(state.round<2)return '';
 const [leader,next]=[...state.players].sort((a,b)=>b.points-a.points);
 const gap=leader.points-next.points;
 if(!gap)return ' Hay empate en cabeza. ¿Quién se pondrá por delante?';
 const choices=[
  ' ¿Será capaz '+next.name+' de recortar '+pointText(gap)+' y alcanzar a '+leader.name+'?',
  ' '+next.name+' está a '+pointText(gap)+' de '+leader.name+'. ¿Veremos una remontada en esta ronda?',
  ' '+pointText(gap)+(gap===1?' separa a ':' separan a ')+next.name+' de la corona de '+leader.name+'.'
 ];
 return choices[(state.round-1)%choices.length];
}
function announceRecap(revealed){
 if(!revealed){say(line('rise'),'intriga');return;}
 const report=podium.report();
 if(report?.changed){say(line('crown')(report.current,report.previous),'sorpresa');return;}
 if(report?.closing){
  const {name,cut,gap}=report.closing;
  const endings=gap?
   ['Ya está a '+pointText(gap)+' de '+report.current+'.','Ahora solo le separan '+pointText(gap)+' de la corona.','¿Le dará alcance en la siguiente prueba? Está a '+pointText(gap)+'.']:
   ['¡Acaba de empatar con '+report.current+'!','¡La corona se decide en la próxima ronda!','¡Se acabó la ventaja de '+report.current+'!'];
  say('¡'+name+' ha recortado '+pointText(cut)+'! '+endings[(state.round-1)%endings.length],'sorpresa');return;
 }
 if(report?.tied){say('¡Empate en lo alto! '+report.current+' conserva la corona, pero el podio está al rojo vivo.','intriga');return;}
 if(report?.current){
  const messages=[
   '¡'+report.current+' lidera la clasificación con '+report.points+' puntos!',
   '¡Aplausos para '+report.current+'! Sigue en lo más alto con '+report.points+' puntos.',
   '¡Mirad ese pedestal! '+report.current+' tiene '+report.points+' puntos y va en cabeza.'
  ];
  say(messages[(state.round-1)%messages.length],'alegria');return;
 }
 say('El podio sigue vacío de puntos. ¡La próxima prueba puede ser vuestra!','intriga');
}
function render(){
 el('entry').hidden=Boolean(state);el('room').hidden=!state;
 el('next').hidden=true;el('readyButton').hidden=true;el('challenge').hidden=true;
 el('round').textContent=state?.round?'Ronda '+state.round+'/'+state.total:'';
 el('roundSettings').hidden=role!=='host'||!['lobby','finished'].includes(state?.phase);
 const revealed=podium.update(state,render);
 roulette();teams();standings(revealed);
 if(!state){arcade.stop();el('phase').textContent='Torneo';say('¡Bienvenidos a La Ruleta Scout! Preparad vuestro apodo y entrad en una sala.');return;}
 const {players,me,phase}=state;
 if(phase!=='challenge')arcade.stop();
 el('roomCode').textContent=code;el('count').textContent=players.length+'/4';
 el('players').hidden=Boolean(state.round);
 el('players').replaceChildren(...players.map((person,index)=>{
  const row=document.createElement('li');row.append(piece(index,'token'),person.name+(person.id===me?' · Tú':''));
  return row;
 }));
 function startButton(label){
  if(role!=='host')return;
  const button=el('next');button.hidden=false;button.disabled=players.length<2;
  button.textContent=label;button.onclick=()=>{FestivalVoice.activate();request('start');};
 }
 if(phase==='lobby'){
  el('phase').textContent='Sala del torneo';
  say(lobbyArrival||line('lobby'),'alegria');
  status(notice||(players.length>=2?'Todo listo. Elige las rondas y empieza el torneo.':'Comparte el código para que se una otra persona.'));
  startButton('Empezar torneo');return;
 }
 if(phase==='finished'){
  el('phase').textContent='Clasificación final';

  const best=Math.max(...players.map(p=>p.points));
  const names=players.filter(p=>p.points===best).map(p=>p.name);
  const winner=names[0],margin=best-Math.max(0,...players.filter(p=>p.name!==winner).map(p=>p.points));
  const ending=names.length>1?'¡Qué final tan igualado! '+names.join(' y ')+' comparten la victoria con '+pointText(best)+'.':
   margin===1?'¡Por un solo punto! '+winner+' se lleva la corona en un final de foto.':
   margin>=6?'¡Vaya torneo, '+winner+'! Una ventaja de '+pointText(margin)+' y la corona en lo más alto.':
   '¡Que caiga el confeti! '+winner+' cierra el torneo con '+pointText(best)+' y se lleva la corona.';
  say(ending,'alegria');
  status(names.length===1?'Gana '+names[0]+' con '+pointText(best)+'.':'Empate entre '+names.join(', ')+' con '+pointText(best)+'.');
  startButton('Jugar otro torneo');return;
 }
 if(phase==='roulette'){
  el('phase').textContent='Sorteando minijuego';say('¡Ronda '+state.round+'! '+line('roulette')+chaseLine(),'intriga');status('El reto empieza en cuanto termine el sorteo.');return;
 }
 el('challenge').hidden=false;
 const {challenge}=state, mini=FestivalArcade.games[challenge.kind];
 el('challengeTitle').textContent=mini.title;el('challengeTitle').hidden=phase==='ready';
 el('miniScores').hidden=phase!=='recap'||!revealed;
 el('miniClock').hidden=phase!=='challenge';
 el('miniCanvas').hidden=phase!=='challenge';el('miniControls').hidden=phase!=='challenge';
 if(phase==='ready'){
  el('phase').textContent='Preparaos para jugar';el('miniClock').textContent='';
  el('challengeHint').textContent='';
  say(mini.hint,'neutral',mini.title);
  const ready=el('readyButton');ready.hidden=false;ready.disabled=waiting||state.ready;
  ready.textContent=state.ready?'Listo ✓':'Listo';
  status(state.readyCount+'/'+players.length+' personas listas.');
  return;
 }
 if(phase==='recap'){
  el('phase').textContent='Resultados de la ronda';
  announceRecap(revealed);el('miniClock').textContent='';
  if(!revealed){el('challengeHint').textContent='';status('Suben los pedestales…');return;}
  el('challengeHint').textContent='Puntuaciones por equipo';
  el('miniScores').replaceChildren(...state.results.map(entry=>{
   const row=document.createElement('li');
   const names=entry.team.map(id=>state.players.find(p=>p.id===id).name).join(' + ');
   const score=Number((entry.total/entry.team.length).toFixed(2)).toLocaleString('es');
   row.textContent=names+' · '+score+' de media · +'+entry.points+' por persona';return row;
  }));
  status(state.round===state.total?'La clasificación final sale en unos segundos.':'La siguiente ronda empieza en unos segundos.');
  return;
 }
 el('phase').textContent='Minijuego';
 say(line('start'),'alegria');
 el('challengeHint').textContent=mini.hint;
 if(!state.submitted)arcade.show(state.round,challenge,inputs=>request('answer',inputs),colors[players.findIndex(p=>p.id===me)]);
 status((state.submitted?'Has terminado. ':'')+state.answered+'/'+players.length+' han terminado.');
}
function cleanName(value){return typeof value==='string'?value.trim().replace(/\s+/g,' ').slice(0,24):'';}
async function enter(host){
 if(role)return;
 nickname=cleanName(el('name').value);
 const key=el('code').value.trim().toUpperCase();
 if(!nickname){status('Escribe un apodo para entrar.');return;}
 if(!host&&!/^[A-Z0-9]{6}$/.test(key)){status('Introduce el código de seis caracteres.');return;}
 FestivalVoice.activate();
 role=host?'host':'guest';busy(true);status(host?'Creando sala…':'Buscando sala…');
 try{
  if(host){code=await rooms.create();members.set('host',{id:0,name:nickname});publish();}
  else await rooms.join(key);
 }catch(error){exit(error.message);}
}
el('create').onclick=()=>enter(true);
el('joinForm').onsubmit=event=>{event.preventDefault();enter(false);};
el('code').oninput=e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);};
el('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(code);status('Código copiado: '+code+'.');}
 catch{status('Comparte este código: '+code+'.');}
};
el('leave').onclick=()=>exit('Has salido de la sala.');
el('readyButton').onclick=()=>{FestivalVoice.activate();request('ready');};
const invitation=new URL(location.href);
const inviteCode=invitation.searchParams.get('sala')?.toUpperCase()||'';
el('code').value=/^[A-Z0-9]{6}$/.test(inviteCode)?inviteCode:'';
if(invitation.searchParams.has('sala')){
 invitation.searchParams.delete('sala');
 history.replaceState(history.state,'',invitation);
}
function inviteLink(){
 const link=new URL(location.href);
 link.searchParams.set('sala',code);link.hash='';
 return link.href;
}
let qrCode='';
el('inviteQr').ontoggle=async()=>{
 if(!el('inviteQr').open||!code||qrCode===code)return;
 const room=code,url=inviteLink(),canvas=el('qrCanvas');
 canvas.hidden=true;el('qrStatus').textContent='Generando QR…';
 try{
  const {default:encoder}=await import('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/+esm');
  if(room!==code)return;
  const qr=encoder(0,'M');qr.addData(url);qr.make();
  const cells=qr.getModuleCount(),size=5,margin=4;
  canvas.width=canvas.height=(cells+margin*2)*size;
  const rect=painter(canvas);rect(0,0,canvas.width,canvas.height,'#ffffff');
  for(let y=0;y<cells;y++)for(let x=0;x<cells;x++)if(qr.isDark(y,x))rect((margin+x)*size,(margin+y)*size,size,size,'#17281f');
  qrCode=room;canvas.hidden=false;el('qrStatus').textContent='Escanea para abrir la sala '+room+'.';
 }catch{el('qrStatus').textContent='El QR no ha cargado. Puedes copiar el enlace.';}
};
el('copyLink').onclick=async()=>{
 if(!code)return;
 const url=inviteLink();
 try{await navigator.clipboard.writeText(url);el('qrStatus').textContent='Enlace copiado.';}
 catch{el('qrStatus').textContent=url;}
};
rooms.addEventListener('open',event=>{
 if(role==='guest'){guestHost=event.detail;rooms.send(guestHost,{type:'hello',name:nickname});}
});
rooms.addEventListener('message',event=>{
 const {id,packet}=event.detail;
 if(role==='host'){
  if(packet.type==='hello'&&!members.has(id)){
   const name=cleanName(packet.name);
   const problem=run?'La partida ya ha empezado.':members.size>=4?'La sala está llena.':!name?'Escribe un apodo.':
    [...members.values()].some(p=>p.name.toLowerCase()===name.toLowerCase())?'Ese apodo ya está en uso.':'';
   if(problem){rooms.send(id,{type:'notice',text:problem});rooms.kick(id);return;}
   members.set(id,{id:nextId++,name});publish();
  }else if(members.has(id)){
   if(run&&action(run,members.get(id).id,packet,Math.random,shuffle))publish();
   else rooms.send(id,{type:'state',code,notice,view:view(run,members.get(id).id,[...members.values()])});
  }
 }else if(role==='guest'&&id===guestHost){
  if(packet.type==='notice'){exit(packet.text);return;}
  if(packet.type==='state'&&packet.view&&Array.isArray(packet.view.players)){
   if(state?.phase==='finished'&&packet.view.phase==='roulette'&&packet.view.round===1)resetTimers();
   code=packet.code;notice=packet.notice;waiting=false;receiveState(packet.view);
  }
 }
});
rooms.addEventListener('drop',event=>{
 if(role==='guest'){exit('Se ha cerrado la conexión con la sala.');return;}
 if(!members.delete(event.detail))return;
 if(run){resetTimers();run=null;notice='Se desconectó un jugador. Podéis iniciar otra partida.';}
 publish();
});
rooms.addEventListener('problem',event=>{
 if(!state)exit(event.detail);
 else status(event.detail);
});
function say(line,mood='neutral',title=''){
 const heading=el('presenterTitle');
 heading.hidden=!title;
 if(heading.textContent!==title)heading.textContent=title;
 const ready=el('presenterReady');
 ready.hidden=!title;
 if(el('presenterLine').textContent!==line)el('presenterLine').textContent=line;
 el('presenter').dataset.mood=mood;
 const phase=state?.phase==='lobby'&&lobbyArrival?'arrival':state?.phase||'welcome';
 const message=title?[title+'.',line,ready.textContent].join(' '):line;
 FestivalVoice.announce(message,mood,phase,state?.round);
}
function drawScene(frame=0){
 FestivalSky.draw(el('scene'),podium.altitude(),frame);
 paint(el('tejo'),'#f4cb75',{host:true,frame,mood:el('presenter').dataset.mood,talking:frame>0&&FestivalVoice.talking()});
 podium.paintFinal(frame);
}
drawScene();renderCatalog();render();
let sceneFrame=0;
setInterval(()=>{if(!document.hidden)drawScene(matchMedia('(prefers-reduced-motion: reduce)').matches?0:++sceneFrame);},85);
