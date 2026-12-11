'use strict';
const {el,shuffle,buttons,painter,tree,scout} = ScoutGame;
const stops = [
 {title:'Cruce de los pinos', prompt:'El cuaderno dice que la baliza se ve desde arriba.', options:[['Subir al mirador','ves la baliza atada a la barandilla',1,2],['Seguir la pista llana','encuentras un banco para recuperar fuerzas',0,-2],['Entrar en el pinar','las ramas tapan la vista y te toca volver',0,1]]},
 {title:'Arroyo de las piedras', prompt:'La pista habla de una marca al otro lado del agua, junto al puente.', options:[['Cruzar por el puente','descubres una cinta bajo el poste',1,1],['Seguir por esta orilla','Gabi reconoce una zona tranquila para descansar',0,-1],['Rodear por el sendero de grava','regresas al cruce por un camino más largo',0,2]]},
 {title:'Pradera del molino', prompt:'Una flecha en el mapa señala una rueda vieja.', options:[['Explorar el molino','Luz encuentra una baliza escondida junto a la rueda',1,2],['Buscar sombra en la pradera','aprovechas para hacer una pausa',0,-2],['Seguir hacia el granero','solo hay un montón de sacos vacíos',0,1]]},
 {title:'Bosque de las cintas', prompt:'La nota dice que las cintas amarillas llevan a la baliza.', options:[['Seguir las cintas amarillas','la última cinta marca una baliza',1,2],['Tomar la senda de las cintas azules','encuentras una zona tranquila para merendar',0,-2],['Seguir a los demás grupos','ellos van hacia otra baliza y desandas el camino',0,1]]},
 {title:'Mirador de las nubes', prompt:'La pista señala el único banco desde el que se ve el refugio.', options:[['Buscar el banco del mirador','encuentras un banderín sujeto debajo',1,2],['Quedarte en el claro','descansas mientras se abren las nubes',0,-2],['Dar la vuelta al mirador','solo encuentras una mesa de piedra',0,1]]},
 {title:'Soto de los sauces', prompt:'En el dibujo, el banderín está junto al árbol de dos troncos.', options:[['Buscar el sauce doble','Gabi ve el banderín entre los dos troncos',1,2],['Volver al camino ancho','el paseo te da tiempo para recuperar el aliento',0,-1],['Revisar el sauce más alto','no hay marca y acabas volviendo al sendero',0,1]]},
 {title:'Claros de la ladera', prompt:'El mensaje menciona tres piedras blancas.', options:[['Subir hasta las piedras blancas','detrás de la tercera piedra aparece una baliza',1,2],['Seguir la ladera sin subir','Luz propone una pausa para mirar el mapa',0,-2],['Revisar las piedras grises','hay unas marcas antiguas, pero ninguna baliza',0,1]]},
 {title:'Rincón de los helechos', prompt:'La flecha apunta hacia un cartel con una bellota.', options:[['Pasar por el cartel de la bellota','al pie del cartel encuentras un banderín',1,1],['Parar en la mesa del cruce','recuperáis fuerzas compartiendo la merienda',0,-2],['Seguir el cartel de la piña','acabas en una senda circular',0,1]]}
];
const companions = [
 {name:'Luz', color:'#e4ae59', help:'Luz compara las marcas con el mapa y te señala la senda que coincide.'},
 {name:'Gabi', color:'#82bbd5', help:'Gabi reconoce el terreno y te indica por dónde se gasta menos energía.'}
];
let run;
const records=ScoutGame.read('route-records', {});
function start(long=false) {
 const count=long?8:6;
 const previous=run?.route[0].title;
 const route=shuffle(stops);
 if(route[0].title===previous) route.push(route.shift());
 run={route:route.slice(0,count).map(stop=>({...stop, options:shuffle(stop.options)})), step:0, energy:7, target:long?6:4, snacks:long?2:1, rested:false, flags:0, companion:0, helpUsed:false, log:[]};
 el('feedback').textContent='';
 render();
}
function pick(index) {
 const stop=run.route[run.step];
 if(!stop) return;
 const [label,outcome,flag,cost]=stop.options[index];
 if(cost>run.energy) return;
 run.energy=Math.min(7,run.energy-cost);
 run.flags+=flag;
 run.step++;
 run.rested=false;
 if(run.step===run.route.length&&run.flags>(records[run.route.length]||0)){
  records[run.route.length]=run.flags;
  ScoutGame.write('route-records',records);
 }
 const line=label+' · '+outcome+'.';
 run.log.unshift(line);
 render();
 el('feedback').textContent=line;
 el('routeTitle').focus();
}
function render() {
 const stop=run.route[run.step];
 el('routeTitle').textContent=stop?.title || (run.flags>=run.target?'¡De vuelta al refugio!':'Ruta terminada');
 el('routePrompt').textContent=stop?.prompt || 'Llegaste con '+run.flags+' de '+run.route.length+' banderines. '+(run.flags>=run.target?'La patrulla ha completado el reto.':'El objetivo era reunir '+run.target+'.');
 el('energy').textContent='Energía '+run.energy+'/7';
 el('flags').textContent='Banderines '+run.flags+'/'+run.route.length+' · Meta '+run.target;
 el('stage').textContent=stop?'Tramo '+(run.step+1)+'/'+run.route.length:'Ruta completa';
 el('routeRecord').textContent='Récord · Corta '+(records[6]||0)+'/6 · Gran ruta '+(records[8]||0)+'/8';
 el('snack').textContent='Compartir merienda · '+run.snacks;
 el('snack').disabled=!stop||!run.snacks||run.energy===7||run.rested;
 el('guide').textContent='Pedir ayuda a '+companions[run.companion].name;
 el('guide').disabled=run.helpUsed||!stop;
 el('companion').disabled=run.step>0||run.helpUsed;
 el('companion').textContent='Compañía · '+companions[run.companion].name;
 buttons('trail',stop?stop.options.map(([name,,,cost])=>name+' · '+(cost<0?'+'+(-cost):'−'+cost)+' energía'):[],pick);
 if(stop) Array.from(el('trail').children).forEach((button,index)=>{button.disabled=stop.options[index][3]>run.energy;});
 el('journal').replaceChildren(...run.log.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
 draw();
}
function draw() {
 const rect=painter(el('scene')), step=run.step;
 const palettes=[['#c4deb0','#678252'],['#b6d9db','#617f5d'],['#f5d2a0','#849853']];
 const [sky,ground]=palettes[step%3];
 rect(0,0,320,128,sky);rect(0,60,320,68,ground);rect(253,17,17,16,'#ffe9a8');
 for(let i=0;i<200;i++) rect((i*73)%320,61+(i*19)%67,2+i%4,1,i%2?'#84a66b':'#59774c');
 for(let y=59;y<128;y++) {
  const phase=y-59, x=136+Math.round(Math.sin(y/20+step)*25);
  rect(x-phase*.45,y,13+phase*.85,1,'#c8af78');
 }
 [16,44,74,222,266,299].forEach((x,i)=>tree(rect,x,71+(i*15+step*4)%54));
 if(step%3===1){
  for(let y=85;y<100;y++) rect(0,y,320,1,y%3?'#5c9ab4':'#99c9cf');
  rect(118,83,39,20,'#6e5143');
  for(let y=84;y<102;y+=3) rect(120,y,36,1,'#c59160');
 }
 rect(200,63,3,33,'#634931');
 for(let i=0;i<9;i++) rect(203,63+i,16-i,1,'#ffcc6d');
 scout(rect,145,98,'#9cc17d');scout(rect,165,94,companions[run.companion].color);
}
el('restart').onclick=()=>start();
el('expedition').onclick=()=>start(true);
el('snack').onclick=()=>{
 if(!run.route[run.step]||!run.snacks||run.energy===7||run.rested)return;
 run.snacks--;
 run.rested=true;
 run.energy=Math.min(7,run.energy+3);
 render();
 el('feedback').textContent='Compartís la merienda y recuperáis hasta 3 de energía sin saltaros el tramo.';
};
el('companion').onclick=()=>{run.companion=1-run.companion;render();};
el('guide').onclick=()=>{
 const stop=run.route[run.step];
 if(!stop||run.helpUsed) return;
 run.helpUsed=true;
 const companion=companions[run.companion];
 const option=run.companion===0?stop.options.find(item=>item[2]):stop.options.find(item=>item[3]<0);
 el('feedback').textContent=companion.help+' «'+option[0]+'».';
 render();
};
start();
