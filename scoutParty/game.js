'use strict';
const {el,shuffle,painter,tree,scout}=ScoutGame;
const {tiles,types,total,start,action,view}=CampParty;
const rooms=createScoutRooms('scoutgames-festival-v1-',3);
const members=new Map();
const colors=['#edb573','#8bcbae','#d6abd9','#92bce1'];
const spaces=['#dec38e','#b6cba3','#c3aac9','#a4c5cc','#e2b294'];
const positions=[[4,1],[3,1],[2,1],[1,1],[1,2],[1,3],[1,4],[2,4],[3,4],[4,4],[4,3],[4,2]];
let role='',code='',guestHost='',nickname='',run=null,state=null,waiting=false,nextId=1,notice='';
let hiddenMemory='',lastRoll='',orderRound=0,orderedPicks=[];
const tileNodes=tiles.map((type,index)=>{
 const node=document.createElement('div'), label=document.createElement('strong'), icon=document.createElement('span'), tokens=document.createElement('div');
 const [row,col]=positions[index];
 node.className='space';node.style.gridArea=row+'/'+col;
 node.style.setProperty('--space',spaces[Object.keys(types).indexOf(type)]);
 const [text,symbol]=types[type];
 label.textContent=text;icon.className='icon';icon.textContent=symbol;icon.setAttribute('aria-hidden','true');
 tokens.className='pawns';node.append(icon,label,tokens);el('trailBoard').append(node);
 return {node,tokens};
});
function status(text){el('status').textContent=text;}
function busy(value){el('create').disabled=value;el('join').disabled=value;}
function exit(message){
 rooms.close();role='';code='';guestHost='';run=null;state=null;waiting=false;
 nextId=1;members.clear();hiddenMemory='';lastRoll='';notice='';orderRound=0;orderedPicks=[];
 busy(false);render();status(message);
}
function publish(){
 const group=[...members.values()];
 for(const [key,person] of members){
  const payload={type:'state',code,notice,view:view(run,person.id,group)};
  if(key==='host'){state=payload.view;render();}
  else rooms.send(key,payload);
 }
}
function request(type,choice){
 if(!state||waiting)return;
 const packet={type,phase:state.phase,round:state.round,turn:state.turn,choice};
 if(role==='host'){
  if(type==='start'&&(!run||run.phase==='finished')&&members.size>=2){
   run=start([...members.values()],shuffle);hiddenMemory='';lastRoll='';notice='';orderRound=0;publish();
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
function renderBoard(){
 const players=state?.players||[];
 const roll=state?.roll;
 const key=roll?state.round+':'+state.turn:'';
 for(const [index,{node,tokens}] of tileNodes.entries()){
  node.classList.toggle('last',Boolean(roll&&players.some(p=>p.id===roll.id&&p.position===index)));
  const pawns=players.flatMap((p,seat)=>{
   if(p.position!==index)return [];
   const marker=piece(seat,'pawn');
   marker.title=p.name;marker.setAttribute('aria-label',p.name);return [marker];
  });
  tokens.replaceChildren(...pawns);
  if(key&&key!==lastRoll&&node.classList.contains('last')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   node.animate?.([{transform:'scale(.92)'},{transform:'scale(1.09)'},{transform:'scale(1)'}],{duration:380});
  }
 }
 lastRoll=key;
}
function render(){
 el('entry').hidden=Boolean(state);el('room').hidden=!state;
 el('roll').hidden=true;el('next').hidden=true;el('challenge').hidden=true;
 el('round').textContent=state?.round?'Ronda '+state.round+'/'+total:'';
 renderBoard();
 if(!state){el('phase').textContent='Tablero';return;}
 const {players,me,phase,active}=state;
 el('roomCode').textContent=code;el('count').textContent=players.length+'/4';
 el('players').replaceChildren(...players.map((person,index)=>{
  const row=document.createElement('li'), score=document.createElement('small');
  row.append(piece(index,'token'),person.name+(person.id===me?' · Tú':''));
  if(person.coins!==undefined){score.textContent='🏅 '+person.badges+' · 🌰 '+person.coins;row.append(score);}
  if(phase==='roll'&&person.id===active)row.setAttribute('aria-current','true');
  return row;
 }));
 function next(label,type,disabled=false){
  if(role!=='host')return;
  const button=el('next');button.hidden=false;button.disabled=disabled;
  button.textContent=label;button.onclick=()=>request(type);
 }
 if(phase==='lobby'){
  el('phase').textContent='Sala de campamento';
  status(notice||(players.length>=2?'Todo listo. Quien creó la sala puede empezar.':'Comparte el código para que se una otra persona.'));
  next('Empezar partida','start',players.length<2);return;
 }
 if(phase==='finished'){
  el('phase').textContent='Fin del festival';
  const scores=players.map(p=>p.badges*10+p.coins),best=Math.max(...scores);
  const names=players.filter((_,i)=>scores[i]===best).map(p=>p.name);
  status(names.length===1?'Gana '+names[0]+'.':'Empate entre '+names.join(', ')+'.');
  next('Jugar otra partida','start');return;
 }
 if(phase==='roll'){
  const name=players.find(p=>p.id===active).name;
  el('phase').textContent=active===me?'Tu turno':'Turno de '+name;
  status((state.notice?state.notice+' ':'')+(active===me?'Tira el dado para avanzar.':'Esperando a '+name+'.'));
  el('roll').hidden=active!==me;el('roll').disabled=waiting;
  return;
 }
 el('challenge').hidden=false;
 const {challenge}=state;
 el('challengeTitle').textContent=challenge.kind;
 el('answers').replaceChildren();
 el('question').classList.remove('memory-sequence');
 if(phase==='recap'){
  el('phase').textContent='Resultados del minijuego';
  el('question').textContent='Respuesta correcta: '+challenge.correct+'.';
  status(state.correct.length?state.correct.join(', ')+' suman cuatro bellotas.':'Esta vez nadie ha acertado.');
  next(state.round===total?'Ver resultado final':'Siguiente ronda','next');return;
 }
 el('phase').textContent='Minijuego';
 const memoryKey=String(state.round);
 if(!state.submitted&&challenge.preview&&hiddenMemory!==memoryKey){
  el('question').textContent=challenge.preview;el('question').classList.add('memory-sequence');
  const button=document.createElement('button');button.textContent='Ya lo he memorizado';
  button.onclick=()=>{hiddenMemory=memoryKey;render();};el('answers').append(button);
  status('Memoriza la secuencia antes de ver la pregunta.');return;
 }
 el('question').textContent=challenge.question;
 if(challenge.ordered){
  if(orderRound!==state.round){orderRound=state.round;orderedPicks=[];}
  const suffix=orderedPicks.length?' '+orderedPicks.map(index=>challenge.options[index]).join(' → ')+'.':'';
  status((state.submitted?'Orden enviado.':'Pulsa las cuatro cartas en orden.')+suffix+' '+state.answered+'/'+players.length+' han respondido.');
  const buttons=challenge.options.map((text,index)=>{
   const button=document.createElement('button');button.textContent=text;
   button.disabled=waiting||state.submitted||orderedPicks.includes(index);
   button.onclick=()=>{orderedPicks.push(index);if(orderedPicks.length===4)request('answer',orderedPicks);else render();};
   return button;
  });
  const undo=document.createElement('button');undo.textContent='Deshacer';
  undo.disabled=!orderedPicks.length||waiting||state.submitted;
  undo.onclick=()=>{orderedPicks.pop();render();};
  el('answers').replaceChildren(...buttons,undo);return;
 }
 status((state.submitted?'Respuesta enviada. ':'Elige una respuesta. ')+state.answered+'/'+players.length+' han respondido.');
 el('answers').replaceChildren(...challenge.options.map((text,index)=>{
  const button=document.createElement('button');button.textContent=text;button.disabled=waiting||state.submitted;
  button.onclick=()=>request('answer',index);return button;
 }));
}
function cleanName(value){return typeof value==='string'?value.trim().replace(/\s+/g,' ').slice(0,24):'';}
async function enter(host){
 if(role)return;
 nickname=cleanName(el('name').value);
 const key=el('code').value.trim().toUpperCase();
 if(!nickname){status('Escribe un apodo para entrar.');return;}
 if(!host&&!/^[A-Z0-9]{6}$/.test(key)){status('Introduce el código de seis caracteres.');return;}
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
el('roll').onclick=()=>request('roll');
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
   if(packet.view.phase==='roll'&&packet.view.round===1&&(!state||['finished','lobby'].includes(state.phase))){hiddenMemory='';orderRound=0;}
   state=packet.view;code=packet.code;notice=packet.notice;waiting=false;render();
  }
 }
});
rooms.addEventListener('drop',event=>{
 if(role==='guest'){exit('Se ha cerrado la conexión con la sala.');return;}
 if(!members.delete(event.detail))return;
 if(run){run=null;notice='Se desconectó una patrulla. Podéis iniciar otra partida.';}
 publish();
});
rooms.addEventListener('problem',event=>{
 if(!state)exit(event.detail);
 else status(event.detail);
});
function drawScene(){
 const rect=painter(el('scene'));
 rect(0,0,160,110,'#528177');rect(0,58,160,52,'#678755');
 for(let i=0;i<75;i++)rect((i*37)%160,61+(i*19)%48,3,1,i%2?'#83a063':'#52764d');
 rect(114,12,16,15,'#f5d399');
 [12,35,131,150].forEach((x,i)=>tree(rect,x,72+i%2*8));
 for(let row=0;row<20;row++)rect(75-row,49+row,row*2+1,1,'#e0ad6d');
 rect(71,62,8,7,'#645040');
 scout(rect,51,76,'#dd9b65');scout(rect,99,73,'#86afcc');
 rect(75,101,21,3,'#574535');rect(82,93,7,9,'#ed954e');
}
drawScene();render();
