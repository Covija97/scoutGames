'use strict';

const {el,shuffle,painter,read,write}=ScoutGame;
const stats=['plans','gear','mood'];
const labels={plans:'Planes',gear:'Material',mood:'Ánimo'};
const icons={
 map:['........','..##..#.','.##.###.','.#.+..#.','.#++..#.','.#..++#.','.###.##.','........'],
 gear:['........','...##...','..#..#..','.######.','.#++++#.','.#.##.#.','.######.','........'],
 flame:['........','....#...','...##...','.#.###..','.##+##..','.##+###.','..####..','........'],
 tarp:['........','...##...','..####..','.##++##.','.#++++#.','.#.##.#.','##.##.##','........']
};
const cards=[
 {name:'Leer el mapa',type:'map',cost:1,plans:2},
 {name:'Marcar el sendero',type:'map',cost:2,plans:4,gear:-1,guard:'fog'},
 {name:'Consejo de patrulla',type:'map',cost:2,plans:2,mood:2,guard:'delay'},
 {name:'Señales de pista',type:'map',cost:1,plans:1,mood:1,guard:'fog'},
 {name:'Revisar el almacén',type:'gear',cost:1,gear:2},
 {name:'Reparar las tiendas',type:'gear',cost:2,gear:4,guard:'wind'},
 {name:'Pedir prestado',type:'gear',cost:1,gear:3,mood:-1},
 {name:'Montar el toldo',type:'tarp',cost:1,gear:1,guard:'rain'},
 {name:'Refugio de lona',type:'tarp',cost:2,gear:2,mood:2,guard:'rain'},
 {name:'Chocolate caliente',type:'flame',cost:1,mood:2,guard:'cold'},
 {name:'Preparar la velada',type:'flame',cost:2,mood:4,guard:'delay'},
 {name:'Compartir la merienda',type:'flame',cost:1,mood:1,energy:1},
 {name:'Asegurar las cuerdas',type:'tarp',cost:1,gear:1,mood:1,guard:'wind'},
 {name:'Ronda de cuentos',type:'flame',cost:2,mood:3,plans:1,guard:'cold'}
];
const weather={
 rain:{name:'Llega la lluvia',stat:'gear',loss:2},
 wind:{name:'Viento en la explanada',stat:'gear',loss:2},
 cold:{name:'Baja la temperatura',stat:'mood',loss:2},
 fog:{name:'Niebla en el sendero',stat:'plans',loss:2},
 delay:{name:'El autobús se retrasa',stat:'mood',loss:1},
 clear:{name:'Una tarde tranquila',loss:0}
};
const camps=[
 {name:'Pinar de primavera',turns:6,goal:{plans:8,gear:8,mood:7},forecast:['clear','rain','delay','wind','rain','clear']},
 {name:'Refugio de Navidad',turns:6,goal:{plans:9,gear:8,mood:8},forecast:['cold','clear','fog','cold','wind','delay']},
 {name:'Travesía de verano',turns:7,goal:{plans:12,gear:10,mood:9},forecast:['fog','delay','clear','wind','fog','rain','cold']}
];
const startEnergy=3;
const initialResources={plans:0,gear:3,mood:4};
const records=read('cards-records',{});
const colors={map:'#a1bc64',gear:'#70a9b5',tarp:'#a794c8',flame:'#df974f'};
let match=read('cards-table',null);
if(!validMatch(match)){
 const previous=read('cards-run',null);
 match=newMatch(camps[previous?.camp]?previous.camp:0,'solo');
 if(camps[previous?.camp]&&Array.isArray(previous.hand)&&previous.resources){
  match.runs[0]=previous;
  match.result=previous.result;
  match.phase=previous.result?'finished':previous.hand.length?'hand':'draw';
 }
}
let selected=-1;
let busy=false;
const current=()=>match.runs[match.active];
const playerName=index=>'Patrulla '+(index+1);

function validMatch(value){
 return value&&['solo','duel'].includes(value.mode)&&
  value.runs?.length===(value.mode==='solo'?1:2)&&value.runs[value.active]&&
  value.runs.every(run=>camps[run.camp]&&Array.isArray(run.hand)&&run.resources)&&
  ['draw','hand','finished'].includes(value.phase);
}
function start(camp,deck,forecast){
 return {camp,turn:1,energy:startEnergy,resources:{...initialResources},forecast:[...forecast],hand:[],deck:[...deck],discard:[],covered:false,result:null,played:0,log:[]};
}
function newMatch(camp,mode){
 const deck=shuffle([...cards.keys(),...cards.keys()]);
 const forecast=shuffle(camps[camp].forecast);
 return {mode,runs:Array.from({length:mode==='duel'?2:1},()=>start(camp,deck,forecast)),active:0,phase:'draw',result:null};
}
function activeWeather(run){return weather[run.forecast[run.turn-1]];}
function reached(run){
 return stats.every(stat=>run.resources[stat]>=camps[run.camp].goal[stat]);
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
 run.played++;
 note(run,card.name+(protectedNow?' cubre el imprevisto.':'.'));
 return true;
}
function drawHand(run){
 while(run.hand.length<5){
  if(!run.deck.length){run.deck=shuffle(run.discard);run.discard=[];}
  run.hand.push(run.deck.pop());
 }
}
function closeTurn(run){
 const event=activeWeather(run);
 if(event.loss&&!run.covered){
  run.resources[event.stat]=Math.max(0,run.resources[event.stat]-event.loss);
  note(run,event.name+' · −'+event.loss+' '+labels[event.stat].toLowerCase()+'.');
 }
 run.discard.push(...run.hand);run.hand=[];
 if(reached(run)){run.result='win';return;}
 if(run.resources.mood===0||run.turn>=camps[run.camp].turns){run.result='loss';return;}
 run.turn++;run.energy=startEnergy;run.covered=false;
}
function advance(session){
 const run=session.runs[session.active];
 if(session.mode==='solo'){
  session.result=run.result;
 }else{
  const winner=session.runs.findIndex(player=>player.result==='win');
  if(winner>=0){
   const first=session.runs[winner], other=session.runs[1-winner];
   if(other.result==='win'){
    session.result=other.turn===first.turn?'tie':other.turn<first.turn?1-winner:winner;
   }else if(other.result||other.turn>first.turn){
    session.result=winner;
   }
  }else if(session.runs.every(player=>player.result==='loss')){
   session.result='loss';
  }
  if(session.result===null&&!session.runs[1-session.active].result)session.active=1-session.active;
 }
 session.phase=session.result===null?'draw':'finished';
}
function resultText(run){
 if(match.mode==='duel'){
  if(match.result==='tie')return '¡Empate! Ambas patrullas abrieron el campamento en la misma ronda.';
  if(match.result==='loss')return 'Ninguna patrulla logró abrir el campamento.';
  return '¡'+playerName(match.result)+' gana el campamento!';
 }
 return match.result==='win'?'¡Campamento abierto! Has alcanzado los tres objetivos en '+run.turn+' turnos.':
  run.resources.mood===0?'El ánimo se agotó antes de abrir el campamento.':'Se acabaron los turnos. El marcador indica qué recursos te faltaron.';
}
function details(card){
 const lines=stats.filter(stat=>card[stat]).map(stat=>(card[stat]>0?'+':'−')+Math.abs(card[stat])+' '+labels[stat].toLowerCase());
 if(card.energy)lines.push('+1 energía');
 if(card.guard)lines.push(card.guard===current().forecast[current().turn-1]?'Cubre el imprevisto de este turno':'Cubre «'+weather[card.guard].name+'»');
 return lines.join(' · ');
}
function show(message=''){
 const run=current(),camp=camps[run.camp],event=activeWeather(run);
 const duel=match.mode==='duel', drawing=match.phase==='draw', playing=match.phase==='hand', finished=match.phase==='finished';
 el('campName').textContent=camp.name;
 el('turn').textContent=(duel?playerName(match.active)+' · ':'')+'Turno '+run.turn+'/'+camp.turns;
 el('resources').replaceChildren(...[
  ...stats.map(stat=>labels[stat]+' '+run.resources[stat]+'/'+camp.goal[stat]),'Energía '+run.energy+'/'+startEnergy
 ].map(text=>{const span=document.createElement('span');span.textContent=text;return span;}));
 el('weatherTitle').textContent=event.name;
 el('weatherText').textContent=event.loss?'Al terminar el turno · −'+event.loss+' '+labels[event.stat].toLowerCase()+'.':'No se pierde ningún recurso este turno.';
 el('ward').hidden=!run.covered;
 el('rival').hidden=!duel;
 if(duel){
  const rival=match.runs[1-match.active];
  el('rivalName').textContent=playerName(1-match.active);
  el('rivalScore').textContent=stats.map(stat=>labels[stat]+' '+rival.resources[stat]).join(' · ');
  el('rivalCards').replaceChildren(...Array.from({length:rival.result||finished?0:5},()=>{
   const card=document.createElement('span');card.className='card-back';card.textContent='◆';return card;
  }));
 }
 el('draw').disabled=!drawing;
 el('drawLabel').textContent=drawing?'Robar 5 cartas':'Mazo · '+run.deck.length;
 el('discardLabel').textContent='Descarte · '+run.discard.length;
 el('discard').classList.toggle('has-cards',run.discard.length>0);
 el('handoff').hidden=!drawing;
 el('handoff').textContent=duel?'Pasa el dispositivo a '+playerName(match.active)+'. Cuando esté lista, que pulse el mazo.':'Pulsa el mazo para robar tu mano.';
 el('handTitle').textContent=playing?'Tu mano · '+run.hand.length+' cartas':'Tu mano';
 el('hand').hidden=!playing||!run.hand.length;
 el('hand').classList.remove('dealing');
 el('hand').replaceChildren(...(playing?run.hand.map(buildCard):[]));
 el('playCard').disabled=!playing||selected<0;
 el('endTurn').disabled=!playing;
 el('message').textContent=finished?resultText(run):message;
 const log=(!duel||playing||finished?run.log:[]).map(text=>{const li=document.createElement('li');li.textContent=text;return li;});
 el('log').replaceChildren(...log);
 el('history').hidden=!log.length;
 showCampChoice();
 write('cards-table',match);
}
function buildCard(id,index){
 const card=cards[id],offset=index-(current().hand.length-1)/2;
 const button=document.createElement('button');
 const canvas=document.createElement('canvas'), name=document.createElement('strong'), text=document.createElement('span'), cost=document.createElement('b');
 button.className='card';
 button.style.setProperty('--card-color',colors[card.type]);
 button.style.setProperty('--angle',offset*5+'deg');
 button.style.setProperty('--drop',Math.abs(offset)*6+'px');
 button.style.setProperty('--delay',index*45+'ms');
 button.setAttribute('aria-label',card.name+', '+card.cost+' de energía. '+details(card));
 button.setAttribute('aria-pressed',String(index===selected));
 canvas.width=22;canvas.height=20;canvas.setAttribute('aria-hidden','true');
 const rect=painter(canvas);
 icons[card.type].forEach((row,y)=>[...row].forEach((pixel,x)=>{
  if(pixel!=='.')rect(3+x*2,2+y*2,2,2,pixel==='#'?colors[card.type]:'#fff0cd');
 }));
 name.textContent=card.name;text.textContent=details(card);cost.textContent=card.cost;
 button.append(canvas,name,text,cost);
 button.onclick=()=>{
  if(busy)return;
  selected=selected===index?-1:index;
  Array.from(el('hand').children).forEach((item,i)=>item.setAttribute('aria-pressed',String(i===selected)));
  const affordable=current().energy>=card.cost;
  el('playCard').disabled=selected<0||!affordable;
  el('message').textContent=selected<0?'':card.name+' · '+details(card)+(affordable?'':' · Falta energía.');
 };
 return button;
}
function showCampChoice(){
 const pick=Number(el('campPick').value),camp=camps[pick];
 el('objective').textContent=camp.turns+' turnos · '+stats.map(stat=>camp.goal[stat]+' '+labels[stat].toLowerCase()).join(' · ');
 el('record').textContent=records[pick]?'Récord en solitario en este lugar · '+records[pick]+' turnos.':'Completa este campamento en solitario para guardar tu récord.';
}
el('campPick').append(...camps.map((camp,index)=>{
 const option=document.createElement('option');option.value=String(index);option.textContent=camp.name;return option;
}));
el('campPick').value=String(current().camp);
el('modePick').value=match.mode;
el('campPick').onchange=showCampChoice;
el('newGame').onclick=()=>{
 if(busy)return;
 if(match.phase!=='finished'&&match.runs.some(run=>run.played||run.turn>1)&&!confirm('¿Abandonar la partida actual y empezar otra?'))return;
 match=newMatch(Number(el('campPick').value),el('modePick').value);selected=-1;show();
 el('draw').focus();
};
el('draw').onclick=()=>{
 if(busy||match.phase!=='draw')return;
 const origin=el('draw').getBoundingClientRect();
 drawHand(current());match.phase='hand';show('Has robado cinco cartas. Elige cuál quieres jugar.');
 const hand=el('hand');
 Array.from(hand.children).forEach(button=>{
  const target=button.getBoundingClientRect();
  button.style.setProperty('--from-x',origin.left-target.left+'px');
  button.style.setProperty('--from-y',origin.top-target.top+'px');
 });
 hand.classList.add('dealing');
 hand.children[0]?.focus();
};
async function animatePlay(button){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!button.animate)return;
 const from=button.getBoundingClientRect(),to=el('discard').getBoundingClientRect();
 const destination=to.width?to:el('draw').getBoundingClientRect();
 const ghost=button.cloneNode(true);
 ghost.classList.add('flight-card');
 ghost.tabIndex=-1;ghost.setAttribute('aria-hidden','true');
 Object.assign(ghost.style,{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px'});
 el('hand').append(ghost);
 try {
  await ghost.animate([{transform:'none',opacity:1},{transform:'translate('+(destination.left-from.left)+'px,'+(destination.top-from.top)+'px) scale(.35) rotate(12deg)',opacity:.12}],{duration:280,easing:'ease-in'}).finished;
 } catch {} finally {ghost.remove();}
}
el('playCard').onclick=async()=>{
 if(busy||match.phase!=='hand'||selected<0)return;
 const run=current(),card=cards[run.hand[selected]];
 if(!card||card.cost>run.energy)return;
 busy=true;
 try {await animatePlay(el('hand').children[selected]);} finally {busy=false;}
 const previous=selected;
 play(run,selected);selected=-1;
 show('Has jugado «'+card.name+'».');
 const available=el('hand').children;
 (available[Math.min(previous,available.length-1)]||el('endTurn')).focus();
};
el('endTurn').onclick=()=>{
 if(busy||match.phase!=='hand')return;
 const run=current();closeTurn(run);
 if(match.mode==='solo'&&run.result==='win'&&(!records[run.camp]||run.turn<records[run.camp])){
  records[run.camp]=run.turn;write('cards-records',records);
 }
 advance(match);selected=-1;show();
 (match.phase==='finished'?el('newGame'):el('draw')).focus();
};
show();
