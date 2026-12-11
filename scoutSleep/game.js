'use strict';
const {el,shuffle,painter,tree,scout}=ScoutGame;
const {roles,start,act,view}=CampSleep;
const rooms=createScoutRooms('scoutgames-dusk-v1-',8);
const minimum=5,maximum=9;
let side='',code='',name='',hostPeer='',run=null,state=null,waiting=false,nextId=1,notice='';
const members=new Map();
const connected=()=>Boolean(state);
function status(text){el('status').textContent=text;}
function busy(value){el('create').disabled=value;el('join').disabled=value;}
function exit(message){
 rooms.close();side='';code='';hostPeer='';run=null;state=null;waiting=false;
 nextId=1;members.clear();busy(false);el('privateCard').open=false;render();status(message);
}
function publish(){
 const list=[...members.values()];
 for(const [key,person] of members){
  const payload={type:'state',code,notice,view:view(run,person.id,list)};
  if(key==='host'){state=payload.view;render();}
  else rooms.send(key,payload);
 }
}
function action(type,target){
 if(!state||waiting)return;
 const packet={type,phase:state.phase,round:state.round,target};
 if(side==='host'){
  if(type==='start'&&(!run||run.phase==='finished')&&members.size>=minimum){
   run=start([...members.values()],shuffle);notice='';el('privateCard').open=false;publish();
  }else if(act(run,0,packet))publish();
 }else{
  waiting=true;rooms.send(hostPeer,packet);render();
 }
}
function render(){
 el('entry').hidden=connected();el('room').hidden=!connected();
 el('publicNote').hidden=true;el('privateCard').hidden=true;el('next').hidden=true;
 el('choices').replaceChildren();
 if(!state){el('phase').textContent='Entra en una sala';drawScene(true);return;}
 const {phase,round,players,me,role,clue,allies}=state;
 el('roomCode').textContent=code;el('count').textContent=players.length+'/'+maximum;
 el('players').replaceChildren(...players.map(person=>{
  const li=document.createElement('li');
  li.classList.toggle('out',person.alive===false);
  li.textContent=person.name+(person.id===me?' · Tú':'')+(person.alive===false?' · Fuera':'')+
   (person.role?' · '+roles[person.role].name:'');
  return li;
 }));
 if(role){
  el('privateCard').hidden=false;
  el('myRole').textContent=roles[role].icon+' '+roles[role].name;
  el('roleHint').textContent=roles[role].hint;
  el('allies').hidden=!allies?.length;el('allies').textContent=allies?.length?'Tu equipo: '+allies.join(', ')+'.':'';
  el('clue').hidden=!clue;el('clue').textContent=clue?'Tu pista: '+clue:'';
 }
 el('publicNote').hidden=!state.note;el('publicNote').textContent=state.note||'';
 drawScene(phase==='night'||phase==='lobby');
 function next(label,type='next',disabled=false){
  if(side!=='host')return;
  const button=el('next');button.hidden=false;button.disabled=disabled;
  button.textContent=label;button.onclick=()=>action(type);
 }
 if(phase==='lobby'){
  el('phase').textContent='Sala de campamento';
  status(notice||(players.length<minimum?'Faltan '+(minimum-players.length)+' personas para empezar.':'Todo listo. Quien creó la sala puede empezar.'));
  next('Empezar partida','start',players.length<minimum);return;
 }
 if(phase==='finished'){
  el('phase').textContent=state.winner==='foxes'?'Ganan los Zorros':'Gana el campamento';
  status('Ya se pueden ver todos los roles.');next('Jugar otra partida','start',players.length<minimum);return;
 }
 el('phase').textContent={night:'Noche ',debate:'Amanece · Día ',vote:'Votación · Día ',result:'Resultado · Día '}[phase]+round;
 if(phase==='debate'){
  status(state.alive?'Debatid en persona o en vuestra llamada. Abre tu rol para consultar una pista privada.':'Estás fuera de la partida. Puedes seguir lo que pasa.');
  next('Abrir la votación');return;
 }
 if(phase==='result'){status('La votación ha terminado.');next('Ir a la siguiente noche');return;}
 if(!state.alive){status('Estás fuera de la partida. Puedes seguir lo que pasa.');return;}
 if(waiting||state.ready){status('Elección guardada. Espera al resto de la patrulla.');return;}
 if(!state.choices.length){status('Descansa. Esta noche te toca esperar.');return;}
 status(phase==='vote'?'Elige a quién apartar del campamento. Tu voto es secreto.':
  {fox:'Elige a quién apartar del campamento.',guard:'Elige a quién proteger con el farol.',look:'Elige a quién investigar.'}[role]);
 el('choices').replaceChildren(...state.choices.map(person=>{
  const button=document.createElement('button');button.textContent=person.name;button.onclick=()=>action('pick',person.id);return button;
 }));
}
function cleanName(value){return typeof value==='string'?value.trim().replace(/\s+/g,' ').slice(0,24):'';}
async function enter(host){
 if(side)return;
 name=cleanName(el('name').value);
 const key=el('code').value.trim().toUpperCase();
 if(!name){status('Escribe un apodo para entrar.');return;}
 if(!host&&!/^[A-Z0-9]{6}$/.test(key)){status('Introduce el código de seis caracteres.');return;}
 side=host?'host':'guest';busy(true);status(host?'Creando sala…':'Buscando sala…');
 try{
  if(host){code=await rooms.create();members.set('host',{id:0,name});publish();}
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
rooms.addEventListener('open',event=>{
 if(side==='guest'){hostPeer=event.detail;rooms.send(hostPeer,{type:'hello',name});}
});
rooms.addEventListener('message',event=>{
 const {id,packet}=event.detail;
 if(side==='host'){
  if(packet.type==='hello'&&!members.has(id)){
   const nickname=cleanName(packet.name);
   const problem=run?'La partida ya ha empezado.':members.size>=maximum?'La sala está llena.':
    !nickname?'Escribe un apodo.':[...members.values()].some(p=>p.name.toLowerCase()===nickname.toLowerCase())?'Ese apodo ya está en uso.':'';
   if(problem){rooms.send(id,{type:'notice',text:problem});rooms.kick(id);return;}
   members.set(id,{id:nextId++,name:nickname});publish();
  }else if(members.has(id)){
   if(act(run,members.get(id).id,packet))publish();
   else rooms.send(id,{type:'state',code,notice,view:view(run,members.get(id).id,[...members.values()])});
  }
 }else if(side==='guest'&&id===hostPeer){
  if(packet.type==='notice'){exit(packet.text);return;}
  if(packet.type==='state'&&packet.view&&Array.isArray(packet.view.players)){
   if(packet.view.phase==='night'&&packet.view.round===1&&(!state||['finished','lobby'].includes(state.phase)))el('privateCard').open=false;
   state=packet.view;code=packet.code;notice=packet.notice;waiting=false;render();
  }
 }
});
rooms.addEventListener('drop',event=>{
 if(side==='guest'){exit('Se ha cerrado la conexión con la sala.');return;}
 if(!members.delete(event.detail))return;
 if(run){run=null;notice='Se desconectó una persona. Podéis iniciar otra partida cuando estéis al menos cinco.';}
 publish();
});
rooms.addEventListener('problem',event=>{
 if(!connected())exit(event.detail);
 else status(event.detail);
});
function drawScene(night){
 const rect=painter(el('scene'));
 rect(0,0,320,100,night?'#26384d':'#b4d2a2');
 rect(0,65,320,35,night?'#405749':'#668251');
 rect(241,16,14,13,night?'#e1e9d8':'#ffe19a');
 if(night)for(let i=0;i<42;i++)rect((i*73)%320,4+(i*19)%48,2,1,'#aabfc1');
 [14,42,73,125,218,285,308].forEach((x,i)=>tree(rect,x,72+(i%3)*7));
 [91,153,242].forEach((x,i)=>{
  const y=77+i%2*9;
  for(let row=0;row<18;row++)rect(x-row,y-18+row,row*2+1,1,['#ba865b','#93a972','#b68a92'][i]);
  rect(x-3,y-9,6,9,'#354136');
 });
 rect(194,89,29,3,'#574535');rect(203,82,12,8,'#ce744c');rect(207,79,5,10,'#f8cb7a');
 scout(rect,167,70,'#dd9b65');scout(rect,235,72,'#86afcc');
}
render();
