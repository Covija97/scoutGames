'use strict';
globalThis.FestivalCatalog=(()=>{
 const dirs=['up','left','down','right'];
 const keys={acorns:dirs,river:['left','right'],flags:dirs,meadow:dirs,puddles:['hit'],lantern:['hit']};
 const groups=[
  {id:'free',name:'Todos contra todos · 3 o 4 personas'},
  {id:'duel',name:'Duelo · 1 vs 1'},
  {id:'asym',name:'Desafío desigual · 1 vs 2 o 1 vs 3'},
  {id:'teams',name:'Equipos · 2 vs 2'}
 ];
 const data=[
  ['acorns','free','acorns','Atrapa las bellotas','Recoge tantas bellotas como puedas por el claro.','Catch You Letter','nut','#597f52',{}],
  ['river','free','river','Rápidos del arroyo','Cambia de carril y esquiva los troncos. Una bellota vale un punto extra.','Pushy Penguins','raft','#42788b',{}],
  ['flags','free','flags','Señales del banderín','Pulsa la dirección que aparece. Tienes un intento por señal.','Shy Guy Says','flag','#53687c',{}],
  ['meadow','free','meadow','Claros de colores','Llega a un claro con el símbolo anunciado antes de que acabe la cuenta.','Mushroom Mix-Up','flowers','#71965c',{}],
  ['puddles','free','puddles','Saltos en la senda','Salta poco antes de llegar al charco.','Hot Rope Jump','puddle','#a07f59',{}],
  ['lantern','duel','lantern','Enciende los faroles','Pulsa cuando la luz pase por la zona dorada. La zona cambia tras cada intento.','Dinger Derby','lantern','#624d72',{}],
  ['bridge','duel','river','Puente estrecho','Solo puntúan las bellotas. Tres carriles se cierran en cada pasada.','Motor Rooter','bridge','#5c727c',{obstacles:3,bonusOnly:true,waveTicks:15}],
  ['echo','duel','flags','Eco de la cueva','Responde con la flecha opuesta a la que ves.','Spin Doctor','cave','#615d78',{opposite:true,cueTicks:12}],
  ['sprint','duel','puddles','Vallas del pinar','Salta como mucho tres pulsos antes de cada valla. Las vallas llegan más rápido.','Ticktock Hop','fence','#8d744f',{waveTicks:15,jumpGrace:3,triggerMin:7,triggerRange:5}],
  ['ice','duel','meadow','Pasos sobre hielo','Cruza por el borde contrario del tablero si te conviene. Encadena aciertos para ganar puntos extra.','Mass Meteor','ice','#738fb1',{wrap:true,streak:true,waveTicks:15}],
  ['nets','asym','river','Redes del puerto','Esquiva las boyas. Cada choque te quita un punto y cada bellota suma tres.','Tube It or Lose It','net','#456e76',{penalty:1,bonus:3}],
  ['storm','asym','puddles','Ramas tras la tormenta','Las ramas llegan a ritmos distintos. Mantén una racha de saltos para sumar más.','Boulder Ball','branch','#6e7153',{streak:true,triggerMin:7,triggerRange:10}],
  ['lookout','asym','flags','Guardia nocturna','Las señales son rápidas. Una respuesta equivocada te quita un punto.','Spotlight Swim','moon','#535b89',{cueTicks:7,penalty:1}],
  ['crates','asym','acorns','Rescate de provisiones','Las cajas cambian de sitio cada tres segundos. Recógelas antes de que se las lleve la corriente.','Coconut Conk','box','#a87560',{shift:30}],
  ['tunnel','asym','meadow','Refugios del barranco','Acierta el refugio antes de que cambie el símbolo. Un fallo resta un punto.','Hide-and-Sneak','door','#786154',{penalty:1,waveTicks:15}],
  ['carts','teams','river','Carros del ferial','Guiad los carros por carriles seguros. Las bellotas valen tres y el camino cambia más despacio.','Handcar Havoc','cart','#9a7354',{bonus:3,waveTicks:15}],
  ['rope','teams','puddles','Pasarela de cuerda','Saltad las tablas en el último momento. Un tropiezo rompe la racha y resta un punto.','Dungeon Dash','rope','#95885a',{streak:true,penalty:1,jumpGrace:4}],
  ['relay','teams','flags','Relevo de señales','La señal cambia rápido. Cada tres aciertos consecutivos consigues un punto extra.','Picking Panic','relay','#a26a5b',{streak:true,cueTicks:8}],
  ['beacons','teams','lantern','Balizas sincronizadas','Encended cada baliza cuando la luz pase por el centro brillante. Solo vale el punto central.','Balloon Burst','beacon','#6871a0',{window:0,hitGap:5}],
  ['kits','teams','acorns','Kits para la travesía','Las cajas de material valen dos puntos si las recoges pronto. A mitad de cada tanda pasan a valer uno.','Cake Factory','kit','#9a6659',{shift:24,fastBonus:true}]
 ];
 const games=Object.fromEntries(data.map(([id,group,engine,title,hint,reference,art,color,config])=>[
  id,{id,group,engine,title,hint,reference,art,color,config,keys:keys[engine]}
 ]));
 return {groups,games};
})();
