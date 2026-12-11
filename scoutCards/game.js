'use strict';

const {el,shuffle,painter,read,write}=ScoutGame;
const stats=['plans','gear','mood'];
const labels={plans:'Planes',gear:'Material',mood:'Ánimo',energy:'Energía'};
const symbols={plans:'🗺️',gear:'🎒',mood:'😊',energy:'⚡'};
const icons={
 map:['........','..##..#.','.##.###.','.#.+..#.','.#++..#.','.#..++#.','.###.##.','........'],
 gear:['........','...##...','..#..#..','.######.','.#++++#.','.#.##.#.','.######.','........'],
 flame:['........','....#...','...##...','.#.###..','.##+##..','.##+###.','..####..','........'],
 tarp:['........','...##...','..####..','.##++##.','.#++++#.','.#.##.#.','##.##.##','........']
};
const cards=[
 {name:'Leer el mapa',type:'map',description:'Traza el camino hasta el campamento.',cost:1,plans:2},
 {name:'Marcar el sendero',type:'map',description:'Gasta balizas para señalizar el sendero.',cost:2,plans:4,gear:-1,guard:'fog'},
 {name:'Consejo de patrulla',type:'map',description:'Reúne a la patrulla y reparte tareas.',cost:2,plans:3,mood:1,guard:'delay'},
 {name:'Señales de pista',type:'map',description:'Deja marcas para que nadie se pierda.',cost:1,plans:1,mood:1,guard:'fog'},
 {name:'Revisar el almacén',type:'gear',description:'Haz recuento de las herramientas.',cost:1,gear:2},
 {name:'Reparar las tiendas',type:'gear',description:'Pospón una actividad para reforzar las tiendas.',cost:2,gear:4,plans:-1,guard:'wind'},
 {name:'Pedir prestado',type:'gear',description:'Consigue equipo a cambio de un turno extra de guardia.',cost:1,gear:3,mood:-1},
 {name:'Montar el toldo',type:'tarp',description:'Cubre las mochilas antes del chaparrón.',cost:1,gear:1,mood:1,guard:'rain'},
 {name:'Refugio de lona',type:'tarp',description:'Prepara un rincón seco para el grupo.',cost:2,gear:2,mood:2,guard:'rain'},
 {name:'Chocolate caliente',type:'flame',description:'Sirve algo caliente a toda la patrulla.',cost:1,mood:2,guard:'cold'},
 {name:'Preparar la velada',type:'flame',description:'Usa material para montar el decorado.',cost:2,mood:4,gear:-1,guard:'delay'},
 {name:'Compartir la merienda',type:'flame',description:'Reparte la merienda y recobra fuerzas.',cost:1,mood:1,energy:1},
 {name:'Asegurar las cuerdas',type:'tarp',description:'Sujeta las lonas antes de que sople el viento.',cost:1,gear:1,mood:1,guard:'wind'},
 {name:'Ronda de cuentos',type:'flame',description:'Anima la noche con una historia.',cost:2,mood:2,plans:2,guard:'cold'}
];
const weather={
 rain:{name:'Llega la lluvia',stat:'gear',loss:2},
 wind:{name:'Viento en la explanada',stat:'gear',loss:2},
 cold:{name:'Baja la temperatura',stat:'mood',loss:2},
 fog:{name:'Niebla en el sendero',stat:'plans',loss:2},
 delay:{name:'El autobús se retrasa',stat:'mood',loss:1},
 clear:{name:'Una tarde tranquila',loss:0}
};
const weatherArt={
 rain:{sky:'#324d60',sprite:['....ccc.....','...ccccc....','..cccccccc..','.cccccccccc.','.ssssssssss.','...b..b.....','..b..b..b...','....b..b....','..b......b..']},
 wind:{sky:'#375951',sprite:['.......cc...','..ccccc..c..','........cc..','.ccccccc....','........ccc.','...cccc...c.','......ccc...','..g.........','.ggg....g...']},
 cold:{sky:'#364f67',sprite:['...c....s...','..ccc.s.s.s.','...c...sss..','..csc.s.s.s.','.csssc..s...','.csssc......','..ccc...s...','.......sss..','........s...']},
 fog:{sky:'#465558',sprite:['......c.....','...c..cc....','...c.cccc...','..cccccccc..','.cccccccccc.','..ssssssss..','ssssssssssss','.ssssssss...','....ssssssss']},
 delay:{sky:'#49504a',sprite:['....yyyy....','...yyyyyy...','...byybyy...','...yyyyyy...','...bbbbbb...','......ssss..','.....s.cc.s.','.....s..c.s.','......ssss..']},
 clear:{sky:'#456956',sprite:['.....y......','..y..y..y...','....yyy.....','.y.yyyyy.y..','...yyyyy....','....yyy.....','..y..y..y...','.....y......','............']}
};
const weatherPalette={c:'#b8ccd2',s:'#e5eee0',b:'#90c6eb',g:'#c5dea0',y:'#ffcb72'};
const camps=[
 {name:'Pinar de primavera',difficulty:'Inicial',tip:'Empiezas con más material y ánimo. La lluvia y el viento cuestan un punto.',turns:7,goal:{plans:6,gear:6,mood:6},initial:{plans:0,gear:4,mood:5},losses:{rain:1,wind:1},forecast:['clear','rain','delay','wind','rain','clear','clear']},
 {name:'Refugio de Navidad',difficulty:'Intermedia',tip:'Reúne más recursos y prepara cartas contra el frío y la niebla.',turns:7,goal:{plans:9,gear:9,mood:8},initial:{plans:0,gear:3,mood:4},losses:{},forecast:['cold','clear','fog','cold','wind','delay','clear']},
 {name:'Travesía de verano',difficulty:'Avanzada',tip:'La niebla y el viento cuestan tres puntos. Guarda cartas para cubrirlos.',turns:7,goal:{plans:10,gear:9,mood:9},initial:{plans:0,gear:3,mood:4},losses:{fog:3,wind:3},forecast:['fog','clear','wind','fog','rain','cold','clear']}
];
const previousRules=[
 {turns:7,goal:{plans:6,gear:6,mood:6},losses:{}},
 {turns:8,goal:{plans:7,gear:7,mood:7},losses:{}},
 {turns:9,goal:{plans:8,gear:8,mood:8},losses:{}}
];
const iconColors={map:'#a1bc64',gear:'#70a9b5',tarp:'#a794c8',flame:'#df974f'};
const threats={rain:'lluvia',wind:'viento',cold:'frío',fog:'niebla',delay:'retraso'};
const startEnergy=3;
const records=read('cards-records-v2',{});
let match=read('cards-table',null);
let initialDeal=false;
if(['cpu','duel'].includes(match?.mode)&&match.runs?.[0]){
 const run=match.runs[match.active]||match.runs[0];
 match={mode:'solo',runs:[run],active:0,phase:run.result?'finished':match.phase,result:run.result};
}
if(!validMatch(match)){
 const previous=read('cards-run',null);
 match=newMatch(camps[previous?.camp]?previous.camp:0,'solo');
 if(camps[previous?.camp]&&Array.isArray(previous.hand)&&previous.resources){
  match.runs[0]=previous;
  match.result=previous.result;
  match.phase=previous.result?'finished':previous.hand.length?'hand':'draw';
 }else initialDeal=true;
}
for(const run of match.runs){
 run.rules??=previousRules[run.camp];
 while(run.forecast.length<run.rules.turns)run.forecast.push('clear');
 run.turnPlays??=run.log.some(entry=>cards.some(card=>entry.startsWith('Turno '+run.turn+' · '+card.name)))?1:0;
}
if(match.phase==='draw'&&match.runs[0].turn===1&&!match.runs[0].played){
 drawHand(match.runs[0]);match.phase='hand';initialDeal=true;
}
let busy=false,openingDeal=false;
const current=()=>match.runs[match.active];
const playerName=index=>'Patrulla '+(index+1);
let side=null,connected=false,awaiting=false,inRoom=false;
const online=()=>match.mode==='online';
const ownIndex=()=>side==='guest'?1:0;
const canAct=()=>!inRoom&&!online()||online()&&connected&&!awaiting&&match.active===ownIndex();

function validMatch(value){
 return value&&['solo','online'].includes(value.mode)&&
  value.runs?.length===(value.mode==='solo'?1:2)&&value.runs[value.active]&&
  value.runs.every(run=>camps[run.camp]&&Array.isArray(run.hand)&&run.resources)&&
  ['draw','hand','discard','refill','finished'].includes(value.phase);
}
function start(camp,deck,forecast){
 const {turns,goal,initial,losses}=camps[camp];
 return {camp,balanced:true,rules:{turns,goal,losses},turn:1,energy:startEnergy,resources:{...initial},forecast:[...forecast],hand:[],deck:[...deck],discard:[],covered:false,result:null,played:0,turnPlays:0,log:[]};
}
function newMatch(camp,mode){
 const deck=shuffle([...cards.keys(),...cards.keys()]);
 const opening=stats.map(stat=>deck.splice(deck.findIndex(id=>cards[id][stat]>=2),1)[0]);
 deck.push(...opening);
 const schedule=camps[camp].forecast;
 const forecast=camp===0?[schedule[0],...shuffle(schedule.slice(1))]:shuffle(schedule);
 const runs=Array.from({length:mode==='solo'?1:2},(_,index)=>start(camp,index?[...shuffle(deck.slice(0,-5)),...deck.slice(-5)]:deck,forecast));
 runs.forEach(drawHand);
 return {mode,runs,active:0,phase:'hand',result:null};
}
function activeWeather(run){
 const type=run.forecast[run.turn-1],event=weather[type];
 return {...event,loss:run.rules.losses[type]??event.loss};
}
function reached(run){
 return stats.every(stat=>run.resources[stat]>=run.rules.goal[stat]);
}
function note(run,message){run.log.unshift('Turno '+run.turn+' · '+message);}
function play(run,position){
 const card=cards[run.hand[position]];
 if(run.result||!card||run.energy<card.cost)return false;
 run.discard.push(...run.hand.splice(position,1));
 run.energy+=(card.energy||0)-card.cost;
 for(const stat of stats)run.resources[stat]=Math.max(0,run.resources[stat]+(card[stat]||0));
 const protectedNow=card.guard===run.forecast[run.turn-1]&&!run.covered;
 if(protectedNow)run.covered=true;
 run.played++;run.turnPlays++;
 note(run,card.name+(protectedNow?' cubre el imprevisto.':'.'));
 return true;
}
function drawCount(run){return Math.max(0,5-run.hand.length);}
function drawHand(run){
 for(let count=drawCount(run);count>0;count--){
  if(!run.deck.length){run.deck=shuffle(run.discard);run.discard=[];}
  if(!run.deck.length)break;
  run.hand.push(run.deck.pop());
 }
}
function closeTurn(run){
 if(run.result||!run.turnPlays)return false;
 const event=activeWeather(run);
 if(event.loss&&!run.covered){
  run.resources[event.stat]=Math.max(0,run.resources[event.stat]-event.loss);
  note(run,event.name+' · −'+event.loss+' '+labels[event.stat].toLowerCase()+'.');
 }
 if(run.resources.mood===0||run.turn>=run.rules.turns){run.result='loss';return true;}
 run.turn++;run.energy=startEnergy;run.covered=false;run.turnPlays=0;
 return true;
}
function advance(session){
 const run=session.runs[session.active];
 if(session.mode==='solo'){
  session.result=run.result;
 }else{
  const winner=session.runs.findIndex(player=>player.result==='win');
  if(winner>=0)session.result=winner;
  else if(session.runs.every(player=>player.result==='loss'))session.result='loss';
  if(session.result===null&&!session.runs[1-session.active].result)session.active=1-session.active;
 }
 session.phase=session.result===null?(drawCount(session.runs[session.active])?'draw':'hand'):'finished';
}
function completeObjectives(session){
 const run=session.runs[session.active];
 if(session.phase==='finished'||run.result||!reached(run))return false;
 run.result='win';
 if(session.mode==='solo'&&run.balanced&&(!records[run.camp]||run.turn<records[run.camp])){
  records[run.camp]=run.turn;write('cards-records-v2',records);
 }
 advance(session);
 return true;
}
function resultText(run){
 if(match.mode!=='solo'){
  if(match.result==='tie')return '¡Empate! Ambas patrullas abrieron el campamento en la misma ronda.';
  if(match.result==='loss')return 'Ninguna patrulla logró abrir el campamento.';
  return '¡'+playerName(match.result)+' gana el campamento!';
 }
 return match.result==='win'?'¡Campamento abierto! Has alcanzado los tres objetivos en '+run.turn+' turnos.':
  run.resources.mood===0?'El ánimo se agotó antes de abrir el campamento.':'Se acabaron los turnos. El marcador indica qué recursos te faltaron.';
}
function details(card){
 const lines=[...stats,'energy'].filter(stat=>card[stat]).map(stat=>symbols[stat]+' '+(card[stat]>0?'+':'−')+Math.abs(card[stat])+' '+labels[stat].toLowerCase());
 if(card.guard)lines.push('🛡️ Cubre '+threats[card.guard]);
 return lines;
}
function resourceBar(stat,value,target){
 const item=document.createElement('div'), label=document.createElement('span'), fill=document.createElement('progress'), amount=document.createElement('span');
 item.className='resource-bar '+stat;
 label.textContent=symbols[stat]+' '+labels[stat];
 fill.max=target;fill.value=Math.min(value,target);
 fill.setAttribute('aria-label',labels[stat]+': '+value+' de '+target);
 amount.className='resource-value';amount.textContent=value+'/'+target;
 item.append(label,amount,fill);
 return item;
}
function renderWeather(run,event){
 const type=run.forecast[run.turn-1],art=weatherArt[type],rect=painter(el('weatherArt'));
 rect(0,0,48,40,art.sky);
 art.sprite.forEach((row,y)=>[...row].forEach((pixel,x)=>{
  if(weatherPalette[pixel])rect(6+x*3,6+y*3,3,3,weatherPalette[pixel]);
 }));
 el('forecast').dataset.state=run.covered?'covered':event.loss?'risk':'clear';
 el('weatherState').textContent=run.covered?'🛡️ Imprevisto cubierto':event.loss?'⚠️ Imprevisto del turno':'☀️ Sin imprevistos';
 el('weatherTitle').textContent=event.name;
 el('weatherText').textContent=run.covered?'La carta jugada evita la pérdida de este turno.':event.loss?
  symbols[event.stat]+' Pierdes '+event.loss+' de '+labels[event.stat].toLowerCase()+' al terminar el turno.':'Tus recursos se mantienen al terminar el turno.';
}
function show(message=''){
 const index=online()?ownIndex():match.active;
 const run=match.runs[index],camp=camps[run.camp],event=activeWeather(run);
 const hasRival=online(), action=canAct();
 const drawing=action&&match.phase==='draw', playing=action&&match.phase==='hand', discarding=action&&match.phase==='discard';
 const refilling=action&&match.phase==='refill', finished=match.phase==='finished';
 const toDraw=drawCount(run);
 el('campName').textContent=camp.name;
 el('turn').textContent=(hasRival?playerName(match.active)+' · ':'')+'Turno '+run.turn+'/'+run.rules.turns;
 el('resources').replaceChildren(
  ...stats.map(stat=>resourceBar(stat,run.resources[stat],run.rules.goal[stat])),
  resourceBar('energy',run.energy,startEnergy)
 );
 const missing=stats.filter(stat=>run.resources[stat]<run.rules.goal[stat]).map(stat=>symbols[stat]+' '+(run.rules.goal[stat]-run.resources[stat])+' '+labels[stat].toLowerCase());
 el('goalStatus').textContent=missing.length?'Te falta: '+missing.join(' · ')+'.':'Metas alcanzadas. ¡Campamento abierto!';
 const turnsLeft=run.rules.turns-run.turn+1;
 el('goalDeadline').textContent=finished?'Partida terminada.':turnsLeft===1?'Último turno.':'Quedan '+turnsLeft+' turnos, contando este.';
 renderWeather(run,event);
 el('rival').hidden=!hasRival;
 if(hasRival){
  const rival=match.runs[1-index];
  el('rivalName').textContent=playerName(1-index);
  el('rivalScore').replaceChildren(...stats.map(stat=>resourceBar(stat,rival.resources[stat],run.rules.goal[stat])));
  el('rivalCards').replaceChildren(...Array.from({length:rival.result||finished?0:rival.hand.length},()=>{
   const card=document.createElement('span');card.className='card-back';card.textContent='◆';return card;
  }));
 }
 el('draw').disabled=!(drawing||refilling);
 el('deckCount').textContent='Mazo · '+run.deck.length;
 el('drawLabel').textContent=toDraw?'Robar '+toDraw+(toDraw===1?' carta':' cartas'):refilling?'Cerrar turno':'Empezar turno';
 el('drawLabel').hidden=!(drawing||refilling);
 el('discardLabel').textContent='Descarte · '+run.discard.length;
 el('discard').classList.toggle('has-cards',run.discard.length>0);
 const waiting=(online()||inRoom)&&!finished&&!action;
 el('handoff').hidden=!drawing&&!waiting;
 el('handoff').textContent=waiting?(awaiting?'Enviando tu jugada…':online()?'Turno de '+playerName(match.active)+'.':'Esperando a que empiece la partida en la sala.'):toDraw?'Pulsa el mazo para robar tu mano.':'Pulsa el mazo para empezar el turno.';
 const handVisible=playing||discarding||refilling||drawing||online()&&!action&&!finished;
 let stage;
 if(finished)stage='Partida terminada';
 else if(waiting)stage=awaiting?'Enviando jugada':online()?'Turno de '+playerName(match.active):'Sala online';
 else if(discarding)stage='Descarta una carta (opcional)';
 else if(drawing||refilling)stage=toDraw?'Roba del mazo':refilling?'Cierra el turno':'Empieza el turno';
 else stage='Juega cartas';
 if(el('handTitle').textContent!==stage)el('handTitle').textContent=stage;
 el('handCount').hidden=!handVisible;
 el('handCount').textContent=run.hand.length+(run.hand.length===1?' carta en mano':' cartas en mano');
 el('hand').hidden=!handVisible||!run.hand.length;
 el('hand').classList.toggle('wide-hand',run.hand.length>5);
 el('hand').replaceChildren(...(handVisible?run.hand.map(buildCard):[]));
 const last=match.lastPlayed;
 el('playedTitle').textContent=last&&hasRival?'Última carta · '+playerName(last.player):'Última carta jugada';
 el('playedCard').replaceChildren(...(cards[last?.id]?[cardFace(last.id,'div')]:[]));
 el('endTurn').hidden=finished||discarding||refilling||waiting;
 el('endTurn').disabled=!playing||!run.turnPlays;
 el('keepHand').hidden=!discarding;
 el('turnRule').hidden=!playing||Boolean(run.turnPlays);
 el('message').textContent=finished?resultText(run):message||
  (discarding?'Pulsa una carta para descartarla o conserva tu mano.':refilling?'Pulsa el mazo para terminar de preparar tu mano.':'');
 const log=run.log.map(text=>{const li=document.createElement('li');li.textContent=text;return li;});
 el('log').replaceChildren(...log);
 el('history').hidden=!log.length;
 showCampChoice();
 if(!online())write('cards-table',match);
}
function cardFace(id,tag){
 const card=cards[id],face=document.createElement(tag);
 const canvas=document.createElement('canvas'), name=document.createElement('strong'), description=document.createElement('span');
 const effects=document.createElement('span'), cost=document.createElement('b');
 face.className='card';
 face.style.setProperty('--card-color','var(--card-'+card.type+')');
 canvas.width=22;canvas.height=20;canvas.setAttribute('aria-hidden','true');
 const rect=painter(canvas);
 icons[card.type].forEach((row,y)=>[...row].forEach((pixel,x)=>{
  if(pixel!=='.')rect(3+x*2,2+y*2,2,2,pixel==='#'?iconColors[card.type]:'#fff0cd');
 }));
 name.textContent=card.name;
 description.className='card-description';description.textContent=card.description;
 effects.className='card-effects';
 effects.append(...details(card).map(text=>{const line=document.createElement('span');line.textContent=text;return line;}));
 cost.textContent='⚡'+card.cost;
 face.append(canvas,name,description,effects,cost);
 return face;
}
function buildCard(id,index){
 const run=online()?match.runs[ownIndex()]:current();
 const card=cards[id],offset=index-(run.hand.length-1)/2;
 const button=cardFace(id,'button');
 button.style.setProperty('--angle',offset*5+'deg');
 button.style.setProperty('--drop',Math.abs(offset)*6+'px');
 const discardChoice=canAct()&&match.phase==='discard';
 const canPlay=canAct()&&match.phase==='hand', affordable=run.energy>=card.cost;
 button.disabled=!(canPlay||discardChoice);
 button.setAttribute('aria-label',discardChoice?'Descartar '+card.name:card.name+', '+card.cost+' de energía. '+card.description+' '+details(card).join('. ')+(affordable?'':' · Falta energía.'));
 button.setAttribute('aria-disabled',String(button.disabled||canPlay&&!affordable));
 button.onclick=()=>discardChoice?chooseDiscard(index,button):playCard(index,button);
 return button;
}
function showCampChoice(){
 const pick=Number(el('campPick').value),camp=camps[pick];

 el('objective').textContent=camp.difficulty+' · '+camp.turns+' turnos. Meta: '+stats.map(stat=>camp.goal[stat]+' '+labels[stat].toLowerCase()).join(' · ')+'.';
 el('difficultyTip').textContent=camp.tip;
 el('onlineSetup').hidden=!inRoom&&el('modePick').value!=='online';
 el('newGame').hidden=inRoom||el('modePick').value==='online';
 el('record').textContent=records[pick]?'Récord en solitario en este lugar · '+records[pick]+' turnos.':'Completa este campamento en solitario para guardar tu récord.';
}
el('campPick').append(...camps.map((camp,index)=>{
 const option=document.createElement('option');option.value=String(index);option.textContent=camp.difficulty+' · '+camp.name;return option;
}));
el('campPick').value=String(current().camp);
el('modePick').value=read('cards-table',null)?match.mode:'online';
el('campPick').onchange=showCampChoice;
el('modePick').onchange=showCampChoice;
el('newGame').onclick=()=>{
 if(busy||inRoom)return;
 if(match.phase!=='finished'&&match.runs.some(run=>run.played||run.turn>1)&&!confirm('¿Abandonar la partida actual y empezar otra?'))return;
 match=newMatch(Number(el('campPick').value),'solo');
 showOpeningHand(true);
};
function revealCardTarget(target){
 const box=target.getBoundingClientRect();
 const height=document.documentElement.clientHeight;
 if(box.top<0||box.bottom>height)target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
}
function flightBox(box){
 const width=document.documentElement.clientWidth,height=document.documentElement.clientHeight;
 const w=Math.min(box.width,Math.max(1,width-16)),h=Math.min(box.height,Math.max(1,height-16));
 return {
  left:Math.max(8,Math.min(width-w-8,box.left+(box.width-w)/2)),
  top:Math.max(8,Math.min(height-h-8,box.top+(box.height-h)/2)),
  width:w,height:h
 };
}
async function flyCard(from,target,{id,delay=0,land}={}){
 const bounds=target.getBoundingClientRect();
 if(!bounds.width||!bounds.height)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const end=flightBox(bounds),start=reduced||!from?.width||!from.height?end:flightBox(from);
 const ghost=cards[id]?cardFace(id,'div'):document.createElement('div');
 if(!cards[id]){ghost.className='card-back';ghost.textContent='◆';}
 ghost.classList.add('flight-card');
 ghost.setAttribute('aria-hidden','true');
 Object.assign(ghost.style,{
  left:start.left+'px',top:start.top+'px',width:start.width+'px',height:start.height+'px',minHeight:'0'
 });
 document.body.append(ghost);
 land?.classList.add('card-in-flight');
 const x=end.left-start.left,y=end.top-start.top;
 const frames=reduced?[
  {opacity:0},{opacity:1,offset:.55},{opacity:0}
 ]:[
  {transform:'translate(0,0) rotate(-5deg)',opacity:0},
  {transform:'translate('+x*.18+'px,'+(y*.18-10)+'px) rotate(4deg)',opacity:1,offset:.2},
  {transform:'translate('+x+'px,'+y+'px) scale('+end.width/start.width+','+end.height/start.height+')',opacity:1}
 ];
 const duration=reduced?210:540;
 try{
  if(typeof ghost.animate==='function'){
   await ghost.animate(frames,{duration,delay:reduced?Math.min(delay,80):delay,fill:'both',easing:'ease-in-out'}).finished;
  }else{
   ghost.classList.add('flight-fallback');
   await new Promise(resolve=>setTimeout(resolve,240));
  }
 }catch{}finally{
  ghost.remove();land?.classList.remove('card-in-flight');
 }
}
async function dealAnimation(origin,firstNew,focusNew,hand=el('hand')){
 const own=hand===el('hand');
 if(own)hand.classList.add('dealing-hand');
 try{
  const first=hand.children[firstNew];
  if(own&&first&&!openingDeal){
   revealCardTarget(first);
   if(focusNew)first.focus({preventScroll:true});
  }
  await Promise.all(Array.from(hand.children).slice(firstNew).map((card,index)=>
   flyCard(origin,card,{delay:index*95,land:card})
  ));
 }finally{if(own)hand.classList.remove('dealing-hand');}
}
async function showOpeningHand(focus=false){
 openingDeal=true;busy=true;
 const table=el('table');
 table.classList.add('opening-deal');
 show('Repartiendo las cinco cartas…');
 const deck=el('deckFace'), hand=el('hand');
 const height=document.documentElement.clientHeight;
 const top=deck.getBoundingClientRect().top,bottom=hand.getBoundingClientRect().bottom;
 if(top<0||bottom>height)table.scrollIntoView({block:'start',inline:'nearest',behavior:'instant'});
 try {
  await dealAnimation(deck.getBoundingClientRect(),0,false);
 }finally{
  table.classList.remove('opening-deal');
  openingDeal=false;busy=false;
 }
 show();
 if(hand.children[0]){
  revealCardTarget(hand.children[0]);
  if(focus&&canAct())hand.children[0].focus({preventScroll:true});
 }
}
el('draw').onclick=async()=>{
 if(online()){onlineAction('draw');return;}
 if(busy||!['draw','refill'].includes(match.phase))return;
 const origin=el('deckFace').getBoundingClientRect();
 const run=current(),firstNew=run.hand.length;
 const refilling=match.phase==='refill';
 drawHand(run);
 const drawn=run.hand.length-firstNew;
 if(!refilling)match.phase='hand';
 show(drawn?'Has robado '+drawn+(drawn===1?' carta.':' cartas.'):'La mano está lista.');
 if(drawn){
  busy=true;
  try {await dealAnimation(origin,firstNew,!refilling);} finally {busy=false;}
 }else if(!refilling)el('hand').children[0]?.focus();
 if(refilling)finishTurn();
};
async function playCard(index,button){
 if(online()){onlineAction('play',index);return;}
 if(busy||match.phase!=='hand')return;
 const run=current(),id=run.hand[index],card=cards[id];
 if(!card)return;
 if(card.cost>run.energy){
  el('message').textContent='Falta energía para jugar «'+card.name+'».';
  return;
 }
 busy=true;
 const origin=button.getBoundingClientRect(),target=el('playedCard');
 revealCardTarget(target);
 button.classList.add('card-in-flight');
 try {await flyCard(origin,target,{id});}
 finally {button.classList.remove('card-in-flight');busy=false;}
 play(run,index);
 match.lastPlayed={id,player:match.active};
 const won=completeObjectives(match);
 show('Has jugado «'+card.name+'».');
 const available=el('hand').children;
 (won?el('message'):available[Math.min(index,available.length-1)]||el('endTurn')).focus({preventScroll:true});
}
async function chooseDiscard(index,button){
 if(online()){onlineAction('discard',index);return;}
 if(busy||match.phase!=='discard')return;
 const run=current(),id=run.hand[index],card=cards[id];
 if(!card)return;
 const origin=button.getBoundingClientRect(),target=el('discardFace');
 busy=true;
 revealCardTarget(target);button.classList.add('card-in-flight');
 try {await flyCard(origin,target,{id});}
 finally {button.classList.remove('card-in-flight');busy=false;}
 run.discard.push(...run.hand.splice(index,1));
 note(run,'Descartas «'+card.name+'».');
 prepareRefill('Has descartado «'+card.name+'». Pulsa el mazo para reponer tu mano.');
}
function prepareRefill(message){
 match.phase='refill';show(message);
 el('draw').focus();
}
el('keepHand').onclick=()=>{
 if(online()){onlineAction('keep');return;}
 if(!busy&&match.phase==='discard')prepareRefill();
};
el('endTurn').onclick=()=>{
 if(online()){onlineAction('end');return;}
 if(busy||match.phase!=='hand'||!current().turnPlays)return;
 if(!current().hand.length){prepareRefill();return;}
 match.phase='discard';show();
 el('keepHand').focus();
};
function finishTurn(){
 const run=current();
 if(!closeTurn(run))return;
 advance(match);
 if(match.phase==='draw'&&match.mode==='solo')match.phase='hand';
 show();
 (match.phase==='finished'?el('newGame'):match.phase==='draw'?el('draw'):el('hand').children[0])?.focus();
}
function applyOnlineAction(player,{action,index}){
 if(match.active!==player||match.phase==='finished')return false;
 const run=current(), id=Number.isInteger(index)?run.hand[index]:undefined;
 const move={action,player,index};
 if(action==='draw'&&['draw','refill'].includes(match.phase)){
  const before=run.hand.length;
  drawHand(run);move.drawn=run.hand.length-before;
  if(match.phase==='refill'){
   if(!closeTurn(run))return false;
   advance(match);
  }else match.phase='hand';
 }else if(action==='play'&&match.phase==='hand'&&cards[id]&&play(run,index)){
  match.lastPlayed={id,player};
  move.id=id;
  completeObjectives(match);
 }else if(action==='end'&&match.phase==='hand'&&run.turnPlays){
  match.phase=run.hand.length?'discard':'refill';
 }else if(action==='discard'&&match.phase==='discard'&&cards[id]){
  run.discard.push(...run.hand.splice(index,1));
  note(run,'Descartas «'+cards[id].name+'».');
  move.id=id;match.phase='refill';
 }else if(action==='keep'&&match.phase==='discard'){
  match.phase='refill';
 }else return false;
 match.lastMove=move;
 return true;
}
async function presentOnlineMove(move){
 if(!move){show();return;}
 const own=move.player===ownIndex(),hand=el(own?'hand':'rivalCards');
 const startCard=hand.children[move.index]||(!own?el('rivalName'):null);
 const origin=move.action==='draw'?el('deckFace').getBoundingClientRect():startCard?.getBoundingClientRect();
 busy=true;
 try{
  show();
  if(move.action==='draw'&&move.drawn){
   await dealAnimation(origin,Math.max(0,hand.children.length-move.drawn),own&&canAct(),hand);
  }else if(move.action==='play'&&cards[move.id]){
   const target=el('playedCard');
   revealCardTarget(target);
   await flyCard(origin,target,{id:move.id,land:target.children[0]});
  }else if(move.action==='discard'){
   const target=el('discardFace');
   revealCardTarget(target);
   await flyCard(origin,target,{id:own?move.id:undefined});
  }
 }finally{busy=false;}
 if(own&&move.action==='play'&&canAct())(hand.children[Math.min(move.index,hand.children.length-1)]||el('endTurn')).focus({preventScroll:true});
 if(own&&move.action==='discard'&&canAct())el('draw').focus({preventScroll:true});
}

if(!online()&&completeObjectives(match))show();
else if(initialDeal)showOpeningHand();
else show();
