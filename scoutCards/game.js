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
let state=read('cards-run',null);
if(!camps[state?.camp]||!Array.isArray(state.hand)||!state.resources)state=start(0);
const colors={map:'#c2d98c',gear:'#8fc5ce',tarp:'#c6b3e4',flame:'#f6bf73'};

function start(camp){
 const deck=shuffle([...cards.keys(),...cards.keys()]);
 return {camp,turn:1,energy:startEnergy,resources:{...initialResources},forecast:shuffle(camps[camp].forecast),hand:deck.splice(0,5),deck,discard:[],covered:false,result:null,played:0,log:[]};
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
 run.energy+= (card.energy||0)-card.cost;
 for(const stat of stats)run.resources[stat]=Math.max(0,run.resources[stat]+(card[stat]||0));
 const protectedNow=card.guard===run.forecast[run.turn-1]&&!run.covered;
 if(protectedNow)run.covered=true;
 run.played++;
 note(run,card.name+(protectedNow?' cubre el imprevisto.':'.'));
 return true;
}
function drawHand(run){
 run.discard.push(...run.hand);
 run.hand=[];
 while(run.hand.length<5){
  if(!run.deck.length){run.deck=shuffle(run.discard);run.discard=[];}
  run.hand.push(run.deck.pop());
 }
}
function closeTurn(run){
 if(run.result)return;
 const event=activeWeather(run);
 if(event.loss&&!run.covered){
  run.resources[event.stat]=Math.max(0,run.resources[event.stat]-event.loss);
  note(run,event.name+' · −'+event.loss+' '+labels[event.stat].toLowerCase()+'.');
 }
 if(reached(run)){run.result='win';return;}
 if(run.resources.mood===0||run.turn>=camps[run.camp].turns){run.result='loss';return;}
 run.turn++;run.energy=startEnergy;run.covered=false;
 drawHand(run);
}

function show(message=''){
 const camp=camps[state.camp], event=activeWeather(state);
 el('campName').textContent=camp.name;
 el('turn').textContent='Turno '+state.turn+'/'+camp.turns;
 el('resources').replaceChildren(...[
  ...stats.map(stat=>labels[stat]+' '+state.resources[stat]+'/'+camp.goal[stat]),'Energía '+state.energy+'/'+startEnergy
 ].map(text=>{const span=document.createElement('span');span.textContent=text;return span;}));
 el('weatherTitle').textContent=event.name;
 el('weatherText').textContent=event.loss?'Al terminar el turno · −'+event.loss+' '+labels[event.stat].toLowerCase()+'.':'No se pierde ningún recurso este turno.';
 el('ward').hidden=!state.covered;
 el('endTurn').disabled=Boolean(state.result);
 el('message').textContent=state.result==='win'?'¡Campamento abierto! Has alcanzado los tres objetivos en '+state.turn+' turnos.':
  state.result==='loss'?(state.resources.mood===0?'El ánimo se agotó antes de abrir el campamento.':'Se acabaron los turnos. El marcador indica qué recursos te faltaron.'):message;
 el('handTitle').textContent='Tu mano · '+state.hand.length+' cartas';
 el('hand').replaceChildren(...state.hand.map((id,index)=>buildCard(id,index)));
 const log=state.log.map(text=>{const li=document.createElement('li');li.textContent=text;return li;});
 el('log').replaceChildren(...log);
 el('history').hidden=!log.length;
 showCampChoice();
 write('cards-run',state);
}
function details(card){
 const lines=stats.filter(stat=>card[stat]).map(stat=>(card[stat]>0?'+':'−')+Math.abs(card[stat])+' '+labels[stat].toLowerCase());
 if(card.energy)lines.push('+1 energía');
 if(card.guard)lines.push(card.guard===state.forecast[state.turn-1]?'Cubre el imprevisto de este turno':'Cubre «'+weather[card.guard].name+'»');
 return lines.join(' · ');
}
function buildCard(id,index){
 const card=cards[id];
 const button=document.createElement('button');
 const canvas=document.createElement('canvas'), name=document.createElement('strong'), text=document.createElement('span'), cost=document.createElement('b');
 button.className='card';button.style.setProperty('--card-color',colors[card.type]);
 button.setAttribute('aria-label',card.name+', '+card.cost+' de energía. '+details(card));
 canvas.width=22;canvas.height=20;canvas.setAttribute('aria-hidden','true');
 const rect=painter(canvas);
 icons[card.type].forEach((row,y)=>[...row].forEach((pixel,x)=>{
  if(pixel!=='.')rect(3+x*2,2+y*2,2,2,pixel==='#'?colors[card.type]:'#fff0cd');
 }));
 name.textContent=card.name;text.textContent=details(card);cost.textContent=card.cost;
 button.append(canvas,name,text,cost);
 button.disabled=Boolean(state.result)||state.energy<card.cost;
 button.onclick=()=>{
  if(!play(state,index))return;
  show('Has jugado «'+card.name+'».');
  Array.from(el('hand').children).slice(index).find(next=>!next.disabled)?.focus();
  if(!el('hand').contains(document.activeElement))el('endTurn').focus();
 };
 return button;
}
function showCampChoice(){
 const pick=Number(el('campPick').value),camp=camps[pick];
 el('objective').textContent=camp.turns+' turnos · '+stats.map(stat=>camp.goal[stat]+' '+labels[stat].toLowerCase()).join(' · ');
 el('record').textContent=records[pick]?'Mejor partida en este lugar · '+records[pick]+' turnos.':'Completa este campamento para guardar tu mejor partida.';
}
el('campPick').append(...camps.map((camp,index)=>{
 const option=document.createElement('option');option.value=String(index);option.textContent=camp.name;return option;
}));
el('campPick').value=String(state.camp);
el('campPick').onchange=showCampChoice;
el('newGame').onclick=()=>{
 if(!state.result&&(state.played||state.turn>1)&&!confirm('¿Abandonar la partida actual y empezar otra?'))return;
 state=start(Number(el('campPick').value));show();
};
el('endTurn').onclick=()=>{
 closeTurn(state);
 if(state.result==='win'&&(!records[state.camp]||state.turn<records[state.camp])){
  records[state.camp]=state.turn;
  write('cards-records',records);
 }
 show();
 if(state.result)el('newGame').focus();
 else el('hand').children[0]?.focus();
};
show();
