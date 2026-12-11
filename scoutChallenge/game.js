'use strict';
const {el,shuffle,buttons,painter,tree,scout} = ScoutGame;
const disciplines=['Memoria','Orientación','Relevos','Mensajes cifrados'];
const branches=['Castores','Lobatos','Rangers','Pioneros','Rutas'];
const colors=['#dd934e','#efd274','#80badd','#d77b72','#94c582'];
const symbols=['Pino','Luna','Río','Sol','Tienda','Nube','Bota','Hoja'];
const bearings=['Norte','Nordeste','Este','Sureste','Sur','Suroeste','Oeste','Noroeste'];
const alphabet='ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
let game;
let record=ScoutGame.read('challenge-record',0);
const previous=[];
function chooseQuestion(round) {
 let item;
 for(let attempt=0;attempt<8;attempt++){
  item=question(round);
  const signature=item.preview||item.prompt;
  if(previous[round]!==signature){previous[round]=signature;break;}
 }
 return item;
}

function question(round) {
 if(round===0){
  const sequence=shuffle(symbols).slice(0,5), position=1+Math.floor(Math.random()*3);
  return {prompt:'¿Qué símbolo ocupaba la posición '+(position+1)+'?', preview:sequence.join(' · '), answer:sequence[position], options:shuffle(sequence)};
 }
 if(round===1){
  const start=Math.floor(Math.random()*8), turn=shuffle([1,2,-1,-2])[0];
  const answer=bearings[(start+turn+8)%8];
  const options=shuffle([answer,...shuffle(bearings.filter(item=>item!==answer)).slice(0,3)]);
  const amount=Math.abs(turn)===1?'45°':'90°';
  return {prompt:'Miras hacia '+bearings[start]+'. Giras '+amount+' a la '+(turn>0?'derecha':'izquierda')+'. ¿Hacia dónde miras ahora?',reference:bearings.join(' → '),answer,options};
 }
 if(round===2){
  const order=shuffle(['Alma','Leo','Vera','Nico']);
  if(Math.random()<.5){
   return {prompt:order[1]+' corre el segundo tramo y '+order[0]+' llega antes. '+order[2]+' entrega el testigo a '+order[3]+'. Pulsa los cuatro nombres en orden.',answer:order,options:shuffle(order)};
  }
  return {prompt:order[2]+' sale justo antes que '+order[3]+'. '+order[0]+' abre el relevo y '+order[3]+' corre el último tramo. Pulsa los cuatro nombres en orden.',answer:order,options:shuffle(order)};
 }
 const source=shuffle(['PINO','LAGO','LUNA','RUTA','SETA','LOMA','ROCA','HOJA']).slice(0,4);
 const coded=Array.from(source[0],letter=>alphabet[(alphabet.indexOf(letter)+1)%alphabet.length]).join('');
 return {prompt:'Descifra '+coded+'. Cada letra del mensaje se cambió por la siguiente del alfabeto.',reference:alphabet.split('').join(' '),answer:source[0],options:shuffle(source)};
}
function start(players) {
 const first=Number(el('branchOne').value), second=Number(el('branchTwo').value);
 const teams=players===1?[first]:[first,first===second?(second+1)%branches.length:second];
 game={teams,scores:teams.map(()=>0),round:0,turn:0,question:chooseQuestion(0),phase:'ready',picked:[]};
 el('results').textContent='';
 render();
}
function render() {
 const done=game?.round===disciplines.length, active=game&&!done;
 el('arena').hidden=!active;
 el('scoreboard').hidden=!game;
 el('champRecord').textContent='Récord en solitario · '+record+'/4';
 el('discipline').textContent=active?disciplines[game.round]:'';
 el('turn').textContent=active?'Ronda '+(game.round+1)+'/'+disciplines.length+' · '+branches[game.teams[game.turn]]:'';
 el('score').replaceChildren(...(game?.teams??[]).map((branch,index)=>{
  const name=document.createElement('span');name.textContent=branches[branch]+' '+game.scores[index]+'/'+disciplines.length;return name;
 }));
 if(active){
  const q=game.question, ready=game.phase==='ready', preview=game.phase==='preview', selecting=game.phase==='answer';
  el('prompt').textContent=ready?'Cuando estés preparado, comienza tu turno.':preview?'Memoriza la posición de cada símbolo.':q.prompt;
  el('reference').hidden=!(preview||!ready&&q.reference);
  el('reference').textContent=preview?q.preview:q.reference||'';
  el('action').hidden=!(ready||preview||game.phase==='feedback');
  el('action').textContent=ready?'Empezar turno':preview?'Ya lo tengo':game.phase==='feedback'?'Continuar':'';
  el('picked').textContent=game.picked.length?game.picked.join(' → '):'';
  buttons('quizChoices',selecting?q.options:[],answer);
  if(selecting&&game.round===2) Array.from(el('quizChoices').children).forEach(button=>{button.disabled=game.picked.includes(button.textContent);});
 }
 draw();
}
function answer(index) {
 if(game.phase!=='answer')return;
 const q=game.question, value=q.options[index];
 let correct;
 if(game.round===2){
  if(game.picked.includes(value))return;
  game.picked.push(value);
  if(game.picked.length<q.answer.length){render();Array.from(el('quizChoices').children).find(button=>!button.disabled)?.focus();return;}
  correct=q.answer.every((name,i)=>name===game.picked[i]);
 }else correct=value===q.answer;
 game.scores[game.turn]+=Number(correct);
 game.phase='feedback';
 const solution=Array.isArray(q.answer)?q.answer.join(' → '):q.answer;
 el('quizFeedback').textContent=correct?'¡Correcto! Tu rama suma un punto.':'La respuesta era '+solution+'.';
 render();el('action').focus();
}
function next() {
 el('quizFeedback').textContent='';
 game.turn++;
 if(game.turn===game.teams.length){game.turn=0;game.round++;}
 if(game.round===disciplines.length){
  const highest=Math.max(...game.scores), winners=game.teams.filter((_,index)=>game.scores[index]===highest);
  if(game.teams.length===1&&highest>record){record=highest;ScoutGame.write('challenge-record',record);}
  el('results').textContent=game.teams.length===1?'Has conseguido '+highest+' de 4 puntos.':winners.length>1?'¡Empate en el gran juego!':'¡'+branches[winners[0]]+' gana el gran juego!';
  render();el('solo').focus();return;
 }
 game.question=chooseQuestion(game.round);game.phase='ready';game.picked=[];
 render();el('action').focus();
}
function draw() {
 const rect=painter(el('scene'));
 rect(0,0,320,128,'#bcdbbc');rect(0,63,320,65,'#728c54');
 for(let i=0;i<130;i++)rect((i*73)%320,65+(i*19)%63,4,1,i%2?'#8ba963':'#586f46');
 [18,45,73,276,302].forEach((x,i)=>tree(rect,x,72+(i%3)*8));
 rect(88,80,150,29,'#c89d6f');
 for(const y of [81,94,107])rect(88,y,150,2,'#edd3a4');
 colors.forEach((color,index)=>{
  const x=103+28*index;
  rect(x,29,2,31,'#64513b');
  for(let row=0;row<8;row++) rect(x+2,29+row,13-row,1,color);
  if(game?.teams[game.turn]===index)rect(x-2,73,21,3,'#ffde82');
  scout(rect,x,51,color);
 });
}
for(const [id,initial] of [['branchOne',2],['branchTwo',1]]){
 el(id).append(...branches.map((name,index)=>{
  const option=document.createElement('option');option.value=String(index);option.textContent=name;return option;
 }));
 el(id).value=String(initial);
}
function updateRival(){
 const first=el('branchOne').value;
 if(el('branchTwo').value===first) el('branchTwo').value=String((Number(first)+1)%branches.length);
 Array.from(el('branchTwo').options).forEach(option=>{option.disabled=option.value===first;});
}
el('branchOne').onchange=updateRival;
updateRival();
el('solo').onclick=()=>{el('quizFeedback').textContent='';start(1);el('action').focus();};
el('duo').onclick=()=>{el('quizFeedback').textContent='';start(2);el('action').focus();};
el('action').onclick=()=>{
 if(game.phase==='feedback'){next();return;}
 game.phase=game.phase==='ready'&&game.question.preview?'preview':'answer';
 render();
 if(game.phase==='answer')el('quizChoices').children[0]?.focus();
};
render();
