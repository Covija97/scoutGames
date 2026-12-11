'use strict';
const {el,shuffle,painter,tree,read,write}=ScoutGame;
const categories=TrailQuiz;
const map=[
 ['nature','map','camp','culture','logic'],
 ['logic','', 'map','', 'nature'],
 ['culture','camp','refuge','logic','map'],
 ['map','', 'nature','', 'camp'],
 ['camp','nature','logic','culture','map']
];
const refuge=12,targetBadges=4;
const teams=[
 {name:'Zorro',color:'#f4b170',start:0},
 {name:'Nutria',color:'#91d6ad',start:24},
 {name:'Búho',color:'#d8aee5',start:4},
 {name:'Tejón',color:'#8cc8eb',start:20}
];
const tileKind=map.flat();
const byId=id=>categories.find(category=>category.id===id);
const refugeTile={name:'Refugio central',icon:'🏕️',color:'#e4d3b9'};
const pastel={nature:'#b8cba5',map:'#a6c4ca',camp:'#d8bd9d',culture:'#ceb5c5',logic:'#d8cea7'};
const tileInfo=index=>index===refuge?refugeTile:byId(tileKind[index]);
const neighbors=tileKind.map((kind,index)=>{
 if(!kind)return [];
 const col=index%5,row=Math.floor(index/5);
 return [[0,-1],[-1,0],[1,0],[0,1]].flatMap(([dx,dy])=>{
  const x=col+dx,y=row+dy;
  return map[y]?.[x]?[y*5+x]:[];
 });
});
const phases=['roll','move','question','feedback','finished'];
let state=read('trail-quiz-v1',null);
let rolling=false;
let multiplayer=null;
const canTakeTurn=()=>!rolling&&(!multiplayer||multiplayer.canAct());
if(!valid(state))state=null;

function valid(value){
 return value?.version===1&&phases.includes(value.phase)&&Array.isArray(value.players)&&
  value.players.length>=1&&value.players.length<=teams.length&&value.players[value.active]&&
  value.players.every(player=>tileKind[player.position]&&Array.isArray(player.badges))&&value.pools;
}
function start(count){
 return {version:1,players:teams.slice(0,count).map(team=>({position:team.start,badges:[]})),
  phase:'roll',active:0,round:1,die:0,question:null,result:null,
  pools:Object.fromEntries(categories.map(cat=>[cat.id,shuffle([...cat.questions.keys()])]))};
}
function targets(start,steps){
 let routes=[[start]];
 for(let step=0;step<steps;step++){
  routes=routes.flatMap(route=>neighbors[route.at(-1)].filter(next=>!route.includes(next)).map(next=>[...route,next]));
 }
 return new Set(routes.map(route=>route.at(-1)));
}
function drawQuestion(run,position){
 const selected=run.players[run.active];
 const final=position===refuge&&selected.badges.length>=targetBadges;
 const category=position===refuge?
  shuffle(categories.filter(cat=>run.pools[cat.id].length>0))[0]||shuffle(categories)[0]:byId(tileKind[position]);
 if(!run.pools[category.id].length)run.pools[category.id]=shuffle([...category.questions.keys()]);
 const entry=run.pools[category.id].pop();
 return {category:category.id,entry,final,options:shuffle([0,1,2])};
}
function roll(run){
 if(run.phase!=='roll')return false;
 run.die=1+Math.floor(Math.random()*3);
 run.phase='move';
 return true;
}
function move(run,position){
 if(run.phase!=='move'||!targets(run.players[run.active].position,run.die).has(position))return false;
 run.players[run.active].position=position;
 run.question=drawQuestion(run,position);run.phase='question';return true;
}
function answer(run,option){
 if(run.phase!=='question'||!run.question.options.includes(option))return false;
 const player=run.players[run.active],{category,final}=run.question;
 const correct=option===0, badge=correct&&!final&&!player.badges.includes(category);
 if(badge)player.badges.push(category);
 run.result={correct,badge,option};
 run.phase=correct&&final?'finished':'feedback';
 return true;
}
function advance(run){
 if(run.phase!=='feedback')return false;
 run.active=(run.active+1)%run.players.length;
 if(run.active===0)run.round++;
 run.phase='roll';run.die=0;run.question=null;run.result=null;return true;
}

const tileButtons=tileKind.map((kind,index)=>{
 if(!kind)return null;
 const button=document.createElement('button');
 button.type='button';button.className='tile';
 button.style.gridArea=(Math.floor(index/5)+1)+' / '+(index%5+1);
 button.style.setProperty('--tile',pastel[kind]??refugeTile.color);
 button.onclick=()=>{
  if(!canTakeTurn())return;
  if(multiplayer){multiplayer.act('move',index);return;}
  if(move(state,index)){show();el('question').focus();}
 };
 el('tiles').append(button);return button;
});
categories.concat(refugeTile).forEach(({id,name,icon,color})=>{
 const item=document.createElement('span'),chip=document.createElement('b');
 chip.style.setProperty('--tile',pastel[id]??color);chip.setAttribute('aria-hidden','true');
 item.append(chip,icon+' '+name);el('legend').append(item);
});
function drawTerrain(){
 const rect=painter(el('terrain'));
 rect(0,0,300,300,'#678450');
 for(let i=0;i<320;i++)rect((i*73)%300,(i*31)%300,2+i%4,1,i%2?'#7b975d':'#54734c');
 const center=index=>[42+54*(index%5),42+54*Math.floor(index/5)];
 for(let from=0;from<neighbors.length;from++){
  const [x,y]=center(from);
  for(const to of neighbors[from]){
   if(to<=from)continue;
   const [a,b]=center(to);
   rect(Math.min(x,a)-5,Math.min(y,b)-5,Math.abs(a-x)+10,Math.abs(b-y)+10,'#4d6745');
   rect(Math.min(x,a)-3,Math.min(y,b)-3,Math.abs(a-x)+6,Math.abs(b-y)+6,'#ac9867');
  }
 }
 [[90,110],[111,120],[204,104],[220,118],[92,216],[112,222],[204,215],[222,209],[12,87],[287,269],[20,293],[283,28]].forEach(([x,y])=>tree(rect,x,y));
}
function makePawn(team,marker){
 const token=document.createElement('span'), number=document.createElement('b');
 token.className='pawn'+(marker?' board-pawn':'');
 token.style.setProperty('--team',teams[team].color);
 number.textContent=String(team+1);token.append(number);
 return token;
}
const diceFaces=[
 [4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]
];
const landingAngles=[[0,0],[0,-90],[-90,0]];
const cube=el('dieCube');
diceFaces.forEach((dots,index)=>{
 const face=document.createElement('span');
 face.className='die-face';face.dataset.value=index+1;
 face.append(...Array.from({length:9},(_,i)=>{
  const pip=document.createElement('i');
  if(dots.includes(i))pip.className='pip';
  return pip;
 }));
 cube.append(face);
});
function showDie(face){
 const die=el('die');
 die.hidden=!face;
 if(!face)return;
 const [x,y]=landingAngles[face-1];
 cube.style.setProperty('--end-x',x+'deg');cube.style.setProperty('--end-y',y+'deg');
}
function updateBoard(){
 const player=state?.players[state.active], selected=player?.position;
 const reachable=state?.phase==='move'&&canTakeTurn()?targets(selected,state.die):new Set();
 tileButtons.forEach((button,index)=>{
  if(!button)return;
  const tile=tileInfo(index), isReachable=reachable.has(index), icon=document.createElement('span');
  icon.textContent=tile.icon;icon.setAttribute('aria-hidden','true');
  button.disabled=!isReachable;
  button.classList.toggle('reachable',isReachable);button.classList.toggle('current',selected===index);
  const pieceList=document.createElement('span');pieceList.className='pawns';pieceList.setAttribute('aria-hidden','true');
  const present=[];
  state?.players.forEach((crew,team)=>{
   if(crew.position===index){
    present.push(teams[team].name);
    pieceList.append(makePawn(team,true));
   }
  });
  const row=Math.floor(index/5)+1,col=index%5+1;
  button.classList.toggle('occupied',present.length>0);
  button.setAttribute('aria-label',tile.name+', fila '+row+', columna '+col+(present.length?' · '+present.join(', '):''));
  button.replaceChildren(icon,pieceList);
 });
}
function showTeams(){
 el('players').replaceChildren(...(state?.players||[]).map((player,index)=>{
  const li=document.createElement('li'),token=makePawn(index,false);
  const piece=document.createElement('span'),count=document.createElement('b');
  piece.className='quesito';
  const collected=categories.filter(category=>player.badges.includes(category.id));
  const stops=categories.flatMap((category,slot)=>{
   const start=slot*72,color=player.badges.includes(category.id)?category.color:'#405044';
   return [color+' '+start+'deg '+(start+68)+'deg','#223429 '+(start+68)+'deg '+(start+72)+'deg'];
  });
  const missing=categories.filter(category=>!player.badges.includes(category.id)).map(c=>c.name);
  piece.style.setProperty('--pieces','conic-gradient('+stops.join(',')+')');
  piece.style.setProperty('--team',teams[index].color);
  piece.setAttribute('role','img');
  piece.setAttribute('aria-label',(collected.length?'Conseguidas: '+collected.map(c=>c.name).join(', ')+'. ':'Aún sin insignias. ')+(missing.length?'Pendientes: '+missing.join(', ')+'.':''));
  count.textContent=player.badges.length+'/'+targetBadges;piece.append(count);
  if(index===state.active)li.setAttribute('aria-current','true');
  li.append(token,teams[index].name,piece);
  return li;
 }));
}
function questionView(run){
 if(!run.question)return null;
 if(run.publicQuiz)return run.publicQuiz;
 const {category,entry,options,final}=run.question,topic=byId(category),[text,...answers]=topic.questions[entry];
 return {category,final,text,answers:options.map(option=>answers[option]),
  correctChoice:run.result?options.indexOf(0):null,
  selectedChoice:run.result?options.indexOf(run.result.option):null};
}
function showQuestion(){
 const question=questionView(state),topic=byId(question.category);
 el('question').textContent=question.text;
 el('category').textContent=(question.final?'Pregunta final · ':'')+topic.icon+' '+topic.name;
 el('answers').replaceChildren(...question.answers.map((text,choice)=>{
  const button=document.createElement('button');button.textContent=text;
  button.disabled=state.phase!=='question'||!canTakeTurn();
  if(question.correctChoice===choice)button.className='correct';
  else if(question.selectedChoice===choice)button.className='incorrect';
  button.onclick=()=>{
   if(!canTakeTurn())return;
   if(multiplayer){multiplayer.act('answer',choice);return;}
   if(!answer(state,state.question.options[choice]))return;
   show();(state.phase==='finished'?el('start'):el('continue')).focus();
  };
  return button;
 }));
}

function show(){
 updateBoard();showTeams();
 const phase=state?.phase, question=state?.question;
 el('roll').hidden=phase!=='roll'||!canTakeTurn();el('continue').hidden=phase!=='feedback'||!canTakeTurn();
 el('quiz').hidden=!question;
 if(!rolling)showDie();
 el('dieResult').hidden=!state?.die||rolling;
 el('dieResult').textContent=state?.die?'Dado: '+state.die:'';
 el('start').textContent=state&&!multiplayer?'Nueva partida en solitario':'Jugar en solitario';
 if(!state){el('status').textContent=multiplayer?'Esperando a que empiece la partida en la sala.':'Juega en solitario o crea una sala en línea.';return;}
 const name='Patrulla '+teams[state.active].name;
 el('turnTitle').textContent=phase==='finished'?name+' gana':name+' · turno '+state.round;
 if(question)showQuestion();
 const result=state.result, badges=state.players[state.active].badges.length;
 el('status').textContent=({
  roll:badges>=targetBadges?'Ya tienes cuatro insignias. Busca un camino hasta el refugio.':'Tira el dado para avanzar por el tablero.',
  move:'Elige una casilla iluminada a '+state.die+(state.die===1?' paso.':' pasos.'),
  question:question?.final?'Acierta para ganar la partida.':'Elige una respuesta.',
  feedback:result?.badge?'¡Correcto! Has conseguido una insignia.':result?.correct?'¡Correcto! Ya tenías la insignia de esta categoría.':'La respuesta correcta está marcada en verde.',
  finished:'¡Has completado el recorrido y acertado la pregunta final!'
 })[phase];
 if(multiplayer&&phase!=='finished'&&!canTakeTurn())el('status').textContent='Turno de '+name+'.';
 if(!multiplayer)write('trail-quiz-v1',state);
}
el('setup').onsubmit=event=>{
 event.preventDefault();
 if(rolling||multiplayer)return;
 if(state&&state.phase!=='finished'&&(state.die||state.round>1)&&!confirm('¿Abandonar esta partida para empezar otra?'))return;
 state=start(1);show();el('roll').focus();
};
async function animateDie(){
 if(rolling)return;

 rolling=true;el('roll').disabled=true;el('start').disabled=true;
 el('status').textContent='El dado está rodando…';
 const die=el('die'),face=state.die;
 el('dieResult').hidden=true;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  if(el('roll')===document.activeElement)el('terrain').scrollIntoView({block:'nearest',behavior:'instant'});
  showDie(face);die.classList.add('rolling');
  await new Promise(resolve=>setTimeout(resolve,720));
  die.classList.remove('rolling');
  await new Promise(resolve=>setTimeout(resolve,280));
 }
 rolling=false;el('roll').disabled=false;el('start').disabled=false;
 show();
 if(canTakeTurn())tileButtons.find(button=>button&&!button.disabled)?.focus();
}
el('roll').onclick=()=>{
 if(!canTakeTurn()||state?.phase!=='roll')return;
 if(multiplayer){multiplayer.act('roll');return;}
 if(roll(state))animateDie();
};
el('continue').onclick=()=>{
 if(!canTakeTurn())return;
 if(multiplayer){multiplayer.act('next');return;}
 if(advance(state)){show();el('roll').focus();}
};
drawTerrain();show();
