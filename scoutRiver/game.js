'use strict';
const {el,painter,scout,buttons} = ScoutGame;
const levels = [
 {name:'El puente de cuerda', map:[
  '#########',
  '#..S~...#',
  '#A.CB.G.#',
  '#VL.~...#',
  '#...~...#',
  '#########'
 ]},
 {name:'La vuelta del meandro', map:[
  '##########',
  '#A..~.#..#',
  '#V.CB....#',
  '#...~.#G.#',
  '#L.S~....#',
  '#...~....#',
  '##########'
 ]},
 {name:'El último recodo', map:[
  '###########',
  '#A..~.....#',
  '#..S~....G#',
  '#..#~..#..#',
  '#LCVB.....#',
  '#...~.#...#',
  '###########'
 ]}
];
const originals=[...levels];
levels.push(...originals.map(level=>({
 name:level.name+' · A contracorriente',
 map:level.map.map(row=>[...row].reverse().join(''))
})));
const records=ScoutGame.read('river-records', {});
const crew = [
 {id:'A',name:'Alma',color:'#e69253',skill:'cruza las piedras del río'},
 {id:'L',name:'Leo',color:'#e6cb66',skill:'abre el puente desde la polea'},
 {id:'V',name:'Vera',color:'#81b9dd',skill:'empuja la caja'}
];
const directions=[[0,-1],[-1,0],[0,1],[1,0]];
const keys=['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'];
let levelIndex=0, board, state, selected=0, history=[];
function setup(map) {
 const ground=map.map(row=>[...row]);
 const units=[];
 let crate, goal;
 ground.forEach((row,y)=>row.forEach((cell,x)=>{
  const unit=crew.findIndex(person=>person.id===cell);
  if(unit>=0) units[unit]=[x,y];
  if(cell==='C') crate=[x,y];
  if(cell==='G') goal=[x,y];
  if(unit>=0||cell==='C') row[x]='.';
 }));
 const shore=ground.find(row=>row.includes('B')).indexOf('B');
 return {ground,goal,shore,initial:{units,crate,bridge:false}};
}
function same([x,y],[a,b]) { return x===a&&y===b; }
function movement(board,state,unit,dir) {
 const [x,y]=state.units[unit], [dx,dy]=directions[dir], next=[x+dx,y+dy];
 const tile=([a,b])=>board.ground[b]?.[a]??'#';
 const pass=position=>{
  const type=tile(position);
  return type!=='#'&&(type!=='B'||state.bridge)&&(type!=='~'||unit===0);
 };
 const occupied=position=>state.units.some(other=>same(other,position));
 if(!pass(next)||occupied(next)) return null;
 let crate=state.crate;
 if(same(next,crate)){
  const destination=[next[0]+dx,next[1]+dy];
  if(unit!==2||!pass(destination)||occupied(destination)) return null;
  crate=destination;
 }
 const units=state.units.map((position,index)=>index===unit?next:position);
 return {units,crate,bridge:state.bridge||(unit===1&&tile(next)==='S')};
}
function won(board,state) {
 return same(state.crate,board.goal)&&state.units.every(([x])=>Math.sign(x-board.shore)===Math.sign(board.goal[0]-board.shore));
}
function start() {
 board=setup(levels[levelIndex].map);state=board.initial;selected=0;history=[];
 el('message').textContent='';
 render();
}
function move(dir) {
 if(won(board,state)) return;
 const next=movement(board,state,selected,dir);
 if(!next){el('message').textContent='Por ahí no puede pasar '+crew[selected].name+'. Prueba otra casilla o cambia de scout.';return;}
 const opened=next.bridge&&!state.bridge;
 history.push(state);state=next;
 if(won(board,state)&&(!records[levelIndex]||history.length<records[levelIndex])){
  records[levelIndex]=history.length;
  ScoutGame.write('river-records',records);
 }
 render();
 el('message').textContent=won(board,state)?'¡La caja está en su sitio y toda la patrulla ha cruzado!':opened?'Leo ha abierto el puente.':'';
}
function render() {
 const complete=won(board,state);
 el('levelTitle').textContent=levels[levelIndex].name;
 el('riverRecord').textContent=records[levelIndex]?'Mejor partida en este tablero · '+records[levelIndex]+' movimientos':'Completa el tablero para guardar tu mejor partida.';
 Array.from(el('levels').children).forEach((button,index)=>button.setAttribute('aria-pressed',String(index===levelIndex)));
 el('levelCount').textContent='Tablero '+(levelIndex+1)+'/'+levels.length;
 el('turns').textContent='Movimientos '+history.length;
 el('bridge').textContent=state.bridge?'Puente abierto':'Puente cerrado';
 el('undo').disabled=!history.length;
 el('next').hidden=!complete;
 el('next').textContent=levelIndex===levels.length-1?'Volver al primer tablero':'Siguiente tablero';
 el('selected').textContent=crew[selected].name+' '+crew[selected].skill+'.';
 Array.from(el('crew').children).forEach((button,index)=>button.setAttribute('aria-pressed',String(index===selected)));
 draw();
}
function draw() {
 const canvas=el('scene'), size=28;
 canvas.width=board.ground[0].length*size;canvas.height=board.ground.length*size;
 const rect=painter(canvas);
 board.ground.forEach((row,y)=>row.forEach((type,x)=>{
  const a=x*size,b=y*size;
  const water=type==='~'||type==='B'&&!state.bridge;
  rect(a,b,size,size,type==='#'?'#345346':water?'#477e99':(x+y)%2?'#809653':'#758c50');
  if(type==='#'){rect(a+3,b+6,21,17,'#526759');rect(a+6,b+6,15,3,'#6d8070');}
  if(water){
   rect(a+2,b+6,14,2,'#83b4c3');rect(a+11,b+20,15,2,'#6a9fb5');
   if(type==='~'){rect(a+8,b+10,13,9,'#a8b7b2');rect(a+10,b+10,9,2,'#d7ded6');}
  }
  if(type==='B'&&state.bridge) for(let j=2;j<27;j+=6) rect(a,b+j,28,5,'#c39663');
  if(type==='S'){rect(a+5,b+8,18,14,'#63523e');rect(a+12,b+3,4,14,'#ffce70');}
  if(type==='G'){rect(a+3,b+3,22,22,'#f3c971');rect(a+7,b+7,14,14,'#b67e50');}
 }));
 const [cx,cy]=state.crate.map(value=>value*size);
 rect(cx+5,cy+5,18,18,'#694633');rect(cx+7,cy+7,14,14,'#bb8051');rect(cx+7,cy+12,14,3,'#e1aa6c');
 state.units.forEach(([x,y],index)=>{
  if(index===selected) rect(x*size+1,y*size+1,26,26,'#d5bb68');
  scout(rect,x*size+8,y*size+2,crew[index].color);
 });
}
buttons('levels',levels.map((_,index)=>'Tablero '+(index+1)),index=>{levelIndex=index;start();});
buttons('crew',crew.map(person=>person.name),index=>{selected=index;render();el('message').textContent='';});
Array.from(el('directions').children).forEach((button,index)=>{button.onclick=()=>move(index);});
el('keyboard').onkeydown=event=>{
 const dir=keys.indexOf(event.key);
 if(dir<0)return;
 event.preventDefault();move(dir);
};
el('undo').onclick=()=>{if(history.length){state=history.pop();el('message').textContent='Movimiento deshecho.';render();}};
el('restart').onclick=start;
el('next').onclick=()=>{if(won(board,state)){levelIndex=(levelIndex+1)%levels.length;start();el('levelTitle').focus();}};
start();
