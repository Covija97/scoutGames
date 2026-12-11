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
  ['honey','free','acorns','El panal dorado','Cada tercer panal vale tres puntos. Puedes cruzar un borde y salir por el otro.',null,'honey','#a38750',{goldEvery:3,wrap:true}],
  ['comet','free','lantern','Caza el cometa','La luz pasa al doble de velocidad. Pulsa en la franja dorada y encadena aciertos.',null,'comet','#5a598c',{meterSpeed:2,streak:true,hitGap:5}],
  ['reeds','free','river','Laberinto de juncos','Solo quedan dos carriles libres en cada oleada. La bellota puede aparecer en cualquiera de ellos.',null,'reeds','#4d856e',{obstacles:3,waveTicks:14,bonusRoams:true}],
  ['peak','free','puddles','Salto de cumbre','Supera las vallas y suma un punto extra si llegas a la altura máxima justo al cruzarlas.',null,'peak','#887352',{perfectJump:true,triggerRange:6}],
  ['compass','free','flags','Brújula desorientada','Gira la flecha un cuarto de vuelta hacia la derecha antes de responder. Por ejemplo, arriba se convierte en derecha.',null,'compass','#67798a',{turn:1,cueTicks:14}],
  ['lantern','duel','lantern','Enciende los faroles','Pulsa cuando la luz pase por la zona dorada. La zona cambia tras cada intento.','Dinger Derby','lantern','#624d72',{}],
  ['bridge','duel','river','Puente estrecho','Solo puntúan las bellotas. Tres carriles se cierran en cada pasada.','Motor Rooter','bridge','#5c727c',{obstacles:3,bonusOnly:true,waveTicks:15}],
  ['echo','duel','flags','Eco de la cueva','Responde con la flecha opuesta a la que ves.','Spin Doctor','cave','#615d78',{opposite:true,cueTicks:12}],
  ['sprint','duel','puddles','Vallas del pinar','Salta como mucho tres pulsos antes de cada valla. Las vallas llegan más rápido.','Ticktock Hop','fence','#8d744f',{waveTicks:15,jumpGrace:3,triggerMin:7,triggerRange:5}],
  ['ice','duel','meadow','Pasos sobre hielo','Cruza por el borde contrario del tablero si te conviene. Encadena aciertos para ganar puntos extra.','Mass Meteor','ice','#738fb1',{wrap:true,streak:true,waveTicks:15}],
  ['caches','duel','acorns','La búsqueda exprés','Las cajas cambian de sitio cada dos segundos. Valen doble durante el primer segundo. Puedes atravesar los bordes.',null,'caches','#8e7646',{shift:20,fastBonus:true,wrap:true}],
  ['sundial','duel','lantern','El reloj de sol','Detén la luz en la única casilla iluminada. Un fallo te resta un punto.',null,'sundial','#967254',{window:0,hitGap:4,penalty:1}],
  ['mosaic','duel','meadow','Mosaico del refugio','Pisa el símbolo señalado cuando acabe el tiempo. La casilla con marco dorado vale dos puntos.',null,'mosaic','#8a6c85',{bonusClearing:true,waveTicks:18}],
  ['wake','duel','river','La estela de la canoa','Solo hay un tronco por oleada. Cruza hacia la bellota: es lo único que puntúa y vale tres.',null,'wake','#3e8096',{obstacles:1,waveTicks:10,bonusRoams:true,bonusOnly:true,bonus:3}],
  ['hopping','duel','puddles','Saltos del corzo','Las vallas llegan muy seguidas. Cada tres saltos consecutivos consigues un punto extra.',null,'hopping','#8d845c',{waveTicks:14,triggerMin:7,triggerRange:6,jumpGrace:4,streak:true}],
  ['nets','asym','river','Redes del puerto','Esquiva las boyas. Cada choque te quita un punto y cada bellota suma tres.','Tube It or Lose It','net','#456e76',{penalty:1,bonus:3}],
  ['storm','asym','puddles','Ramas tras la tormenta','Las ramas llegan a ritmos distintos. Mantén una racha de saltos para sumar más.','Boulder Ball','branch','#6e7153',{streak:true,triggerMin:7,triggerRange:10}],
  ['lookout','asym','flags','Guardia nocturna','Las señales son rápidas. Una respuesta equivocada te quita un punto.','Spotlight Swim','moon','#535b89',{cueTicks:7,penalty:1}],
  ['crates','asym','acorns','Rescate de provisiones','Las cajas cambian de sitio cada tres segundos. Recógelas antes de que se las lleve la corriente.','Coconut Conk','box','#a87560',{shift:30}],
  ['tunnel','asym','meadow','Refugios del barranco','Acierta el refugio antes de que cambie el símbolo. Un fallo resta un punto.','Hide-and-Sneak','door','#786154',{penalty:1,waveTicks:15}],
  ['fireflies','asym','lantern','Coro de luciérnagas','Pulsa al entrar en la franja dorada, que es más ancha. Encadena tres aciertos para sumar un punto extra.',null,'fireflies','#61765c',{window:2,hitGap:8,streak:true}],
  ['bells','asym','flags','Campanas al revés','Gira la flecha un cuarto de vuelta hacia la izquierda. Por ejemplo, arriba se convierte en izquierda. Los aciertos seguidos dan puntos extra.',null,'bells','#776a51',{turn:-1,cueTicks:13,streak:true}],
  ['stones','asym','puddles','Pedregal en carrera','Los tropiezos restan un punto. Si pasas por encima de la valla en lo más alto del salto, ganas dos.',null,'stones','#7c7774',{perfectJump:true,penalty:1,waveTicks:18,triggerMin:8,triggerRange:8}],
  ['herbarium','asym','acorns','Herbario fugaz','Las plantas cambian de sitio cada dos segundos y medio. Cada segunda planta que recojas vale tres puntos.',null,'herbarium','#637954',{shift:25,goldEvery:2}],
  ['islands','asym','meadow','Islas de la laguna','Busca el símbolo correcto. La casilla con marco vale dos y quedar fuera te resta uno. El tablero conecta por los bordes.',null,'islands','#547e81',{bonusClearing:true,wrap:true,penalty:1,waveTicks:16}],
  ['carts','teams','river','Carros del ferial','Guiad los carros por carriles seguros. Las bellotas valen tres y el camino cambia más despacio.','Handcar Havoc','cart','#9a7354',{bonus:3,waveTicks:15}],
  ['rope','teams','puddles','Pasarela de cuerda','Saltad las tablas en el último momento. Un tropiezo rompe la racha y resta un punto.','Dungeon Dash','rope','#95885a',{streak:true,penalty:1,jumpGrace:4}],
  ['relay','teams','flags','Relevo de señales','La señal cambia rápido. Cada tres aciertos consecutivos consigues un punto extra.','Picking Panic','relay','#a26a5b',{streak:true,cueTicks:8}],
  ['beacons','teams','lantern','Balizas sincronizadas','Encended cada baliza cuando la luz pase por el centro brillante. Solo vale el punto central.','Balloon Burst','beacon','#6871a0',{window:0,hitGap:5}],
  ['kits','teams','acorns','Kits para la travesía','Las cajas de material valen dos puntos si las recoges pronto. A mitad de cada tanda pasan a valer uno.','Cake Factory','kit','#9a6659',{shift:24,fastBonus:true}],
  ['hearth','teams','lantern','Chispas de la hoguera','Acertad en la franja dorada. Tres aciertos seguidos dan un punto extra y cada fallo os resta uno.',null,'hearth','#925849',{window:1,hitGap:6,penalty:1,streak:true}],
  ['lighthouse','teams','flags','Faros de ida y vuelta','Si aparece «=», seguid la flecha. Si aparece «↔», pulsad la dirección opuesta. Cada error resta un punto.',null,'lighthouse','#556987',{alternating:true,penalty:1,cueTicks:13}],
  ['orchards','teams','acorns','Cosecha contrarreloj','Durante la primera mitad de cada tanda, los frutos valen doble. Cada cuarto fruto vale tres puntos.',null,'orchards','#a66c68',{goldEvery:4,shift:30,fastBonus:true}],
  ['crossings','teams','meadow','Cruces del mapa','Llegad al símbolo correcto antes de que cambie. La casilla con marco vale dos y cada tres aciertos hay un punto extra.',null,'crossings','#77875a',{bonusClearing:true,streak:true,waveTicks:13}],
  ['docks','teams','river','Tráfico en el embarcadero','Evitad los choques para mantener la racha. Si podéis, buscad la bellota: cambia de carril y vale doble.',null,'docks','#4f7587',{obstacles:2,waveTicks:11,bonusRoams:true,penalty:1,streak:true}],
 ];
 const games=Object.fromEntries(data.map(([id,group,engine,title,hint,reference,art,color,config])=>[
  id,{id,group,engine,title,hint,reference,art,color,config,keys:keys[engine]}
 ]));
 return {groups,games};
})();
