const friends=[
 {name:'Ada',color:'#e4b080',hair:'#75513e',skin:'#e0a474',
  choices:[
   ['Construir con Ada','pond','Al agacharnos a recoger ramas, Ada me contó cuál fue su primera actividad scout.'],
   ['Buscar pistas con Ada','forest','Ada me enseñó cómo reconocer sus marcas en el sendero. También inventamos una marca entre las dos personas.'],
   ['Compartir el mapa con Ada','mountain','Ada me dejó el mapa en el cruce y se quedó a mi lado hasta que encontré el rumbo.'],
   ['Visitar el barrio con Ada','village','Ada se acordó del primer dique y me preguntó si aún me gustaba dibujar mapas.'],
   ['Revisar nuestro servicio con Ada','valley','Al terminar el paseo, Ada me preguntó qué me gustaría enseñar a la próxima generación.']
  ]},
 {name:'Leo',color:'#91bde2',hair:'#483a31',skin:'#a97854',
  choices:[
   ['Invitar a Leo a la madriguera','camp','Leo se sentó a mi lado. Al final me pidió que guardara sitio para la próxima reunión.'],
   ['Escuchar a Leo tras la Caza','forest','Leo me contó que le daba vergüenza pedir ayuda. Acordamos hacer juntos la siguiente pista.'],
   ['Montar la tienda con Leo','camp','Se nos cayó la lona dos veces. A la tercera, Leo y yo ya nos entendíamos con una mirada.'],
   ['Preparar la velada con Leo','night','Mientras ordenábamos la velada, Leo me habló de los nervios que sentía antes de cada salida.'],
   ['Sentarme con Leo al final de la ruta','night','Recordamos la tienda que no paraba de caerse. Me alegró que aún podamos reírnos de aquello.']
  ]},
 {name:'Inés',color:'#a7c996',hair:'#4b392f',skin:'#cb965f',
  choices:[
   ['Hacer un dibujo con Inés','workshop','Inés dejó la mitad de la hoja vacía para que yo dibujara lo que había visto en el estanque.'],
   ['Ir a buscar hojas con Inés','valley','Inés encontró una hoja enorme y me la dio para pegarla en mi cuaderno.'],
   ['Preparar una señal con Inés','workshop','Me prestó su lápiz y acabamos dibujando una señal que podía leer toda la patrulla.'],
   ['Arreglar un banco con Inés','village','Nos turnamos con las herramientas. Inés me recordó que también puedo decir cuándo necesito una pausa.'],
   ['Acompañar a Inés a la reunión de barrio','village','Antes de entrar nos prometimos que, aunque cambie la rama, seguiremos sacando tiempo para vernos.']
  ]},
 {name:'Nora',color:'#e4a6ad',hair:'#443938',skin:'#e6b28a',choices:[
  ['Escuchar a Nora junto al estanque','pond','Nora me enseñó a quedarme en silencio hasta oír a los pájaros entre los juncos.'],
  ['Inventar un aullido con Nora','forest','Probé un aullido nuevo con Nora. Nos salió tan raro que toda la seisena quiso ensayarlo.'],
  ['Marcar un punto de descanso con Nora','mountain','Nora encontró un lugar donde parar y juntos lo marcamos en el mapa.'],
  ['Preparar la exposición con Nora','workshop','Nora me ayudó a elegir qué piezas contaban mejor la historia del proyecto.'],
  ['Escuchar los planes de Nora para el año que viene','valley','Nora me contó en qué quería seguir trabajando. Le prometí preguntar cómo le iba cuando volviéramos al valle.']
 ]},
 {name:'Hugo',color:'#dfbd76',hair:'#79513b',skin:'#ad7758',choices:[
  ['Buscar hojas con Hugo','forest','Hugo me enseñó una hoja que parecía una mano. Empezamos a buscar otras formas.'],
  ['Preparar la merienda con Hugo','camp','Repartí la merienda con Hugo y guardamos dos raciones para quienes venían al final.'],
  ['Probar una brújula con Hugo','mountain','Hugo y yo tardamos en ponernos de acuerdo sobre el norte. Lo celebramos cuando las dos agujas señalaron lo mismo.'],
  ['Recorrer el paseo con Hugo','coast','Me quedé con Hugo al pie del faro hasta que se encendió la luz.'],
  ['Volver al refugio con Hugo','mountain','Volví con Hugo al primer refugio que conocimos y encontré nuestra marca en el registro.']
 ]},
 {name:'Sam',color:'#baa8da',hair:'#47372b',skin:'#8e6049',choices:[
  ['Inventar una canción con Sam','camp','Sam inventó el estribillo y yo añadí los gestos. Lo repetimos hasta que se sumó la madriguera.'],
  ['Hacer un dibujo de la Caza con Sam','workshop','Sam me guardó un lápiz azul para dibujar el momento en que encontramos la última pista.'],
  ['Escribir la crónica de la Aventura con Sam','night','Cuando releímos la crónica, Sam me señaló tres cosas que yo había olvidado.'],
  ['Hablar con el barrio junto a Sam','village','Sam me animó a hacer la primera pregunta y luego me ayudó a ordenar las respuestas.'],
  ['Preparar la despedida con Sam','night','Sam y yo repartimos el tiempo de la velada para que cada persona pudiera contar un recuerdo.']
 ]}
];
const friendNameOptions=[
 ['Ada','Alba','Ane','Clara','Lara','Vera'],
 ['Leo','Bruno','Gael','Iker','Nico','Teo'],
 ['Inés','Irene','Laia','Luna','Mara','Vega'],
 ['Nora','Aitana','Celia','Elia','Maia','Nerea'],
 ['Hugo','Dani','Enzo','Mateo','Pablo','Saúl'],
 ['Sam','Alexis','Ari','Cris','Noa','Sol']
];
const originalFriendNames=friends.map(friend=>friend.name);
const friendshipFollowups=[
 [['Invitar a Ada a preparar la siguiente actividad','Ada me preguntó si podíamos traer nuestras ideas por separado y elegir una entre los dos.'],['Despedirme de Ada después de la reunión','Ada me dio una hoja doblada con un dibujo del lugar y la fecha.']],
 [['Volver a hablar con Leo','Le conté algo que me costaba. Leo se quedó conmigo hasta que pude terminar la frase.'],['Quedar con Leo para el próximo año','Antes de despedirnos, Leo y yo pusimos por escrito un plan para cuando volviéramos al grupo.']],
 [['Pedirle a Inés que me enseñe lo que está haciendo','Inés me dejó probar y, cuando se equivocó, me pidió que buscáramos una solución entre los dos.'],['Dejarle una nota a Inés','Le escribí lo que me había ayudado durante el año. Inés me respondió con una nota para mi cuaderno.']],
 [['Preparar una salida con Nora','Nora me pidió que eligiera la mitad del trayecto. Quedamos en enseñarnos uno de nuestros lugares favoritos.'],['Compartir un recuerdo con Nora','Le conté un momento que me había dado vergüenza. Nora me confió que había pasado por algo parecido.']],
 [['Ayudar a Hugo con su tarea','Hugo se había quedado sin tiempo. Me senté con él y completamos la tarea antes de recoger.'],['Guardar un momento tranquilo con Hugo','Antes de despedirnos, Hugo y yo dimos una vuelta para hablar de cómo había ido el año.']],
 [['Quedar con Sam para preparar una reunión','Sam trajo una libreta llena de ideas. Escogimos una que podíamos hacer entre los dos.'],['Preguntarle a Sam si quiere volver a hacer una salida','Sam apuntó una fecha y me pidió que esta vez eligiera yo el lugar.']]
];
const friendshipMoments=[
 ['Un rato para conocernos','Acaba tu primer año en la rama. Antes de ir a casa puedes compartir un rato con alguien del grupo.'],
 ['Algo que hacer juntos','Hay un descanso en la actividad. Puedes aprovecharlo para conocer mejor a alguien o retomar una amistad.'],
 ['Un recuerdo para el próximo año','La rama está recogiendo sus cosas. Todavía tienes tiempo para hacer un último plan con alguien.']
];
function friendshipLevel(points){
 return points>=7?'De toda la vida':points>=4?'De confianza':points>=2?'Amistad':points===1?'Primer encuentro':'Por conocer';
}
function scoutPosition(chapter,turn){return turn===responsibilityTurn?15:chapter*3+yearAt(turn)-1}
const branchAges=[[6,8],[9,11],[12,14],[15,17],[18,20]];
function friendStage(index,position){
 const age=branchAges[0][0]+position+state.friendAges[index];
 const branch=branchAges.findIndex(([first,last])=>age>=first&&age<=last);
 const chapter=branch>=0?branch:age<branchAges[0][0]?-1:branchAges.length;
 return {age,chapter,year:branch>=0?age-branchAges[branch][0]+1:0};
}
function activeFriends(chapter,turn){
 const position=scoutPosition(chapter,turn);
 return friends.map((_,index)=>index).filter(index=>friendStage(index,position).chapter===chapter);
}
function friendsAtEncounter(chapter,turn){
 const active=activeFriends(chapter,turn);
 const ranked=state.friendDraws[chapter][friendshipTurns.indexOf(turn)].filter(id=>active.includes(id));
 const points=friendshipPoints();
 const familiar=ranked.find(id=>points[id]>0&&points[id]===Math.max(...ranked.map(peer=>points[peer])));
 const newcomers=ranked.filter(id=>points[id]===0);
 return [...new Set([...(familiar===undefined?[]:[familiar]),...newcomers,...ranked])].slice(0,3);
}
function bestFriend(history=state.history){
 const points=friendshipPoints(history),most=Math.max(...points);
 if(most<5)return null;
 const first=history.find(record=>isFriendMeeting(record.turn)&&points[record.index]===most);
 return first?.index??points.indexOf(most);
}
function availableHelper(chapter,turn){
 const previous=state.history.findIndex(record=>record.chapter===chapter&&record.turn===turn);
 const helper=bestFriend(previous<0?state.history:state.history.slice(0,previous));
 return helper!==null&&activeFriends(chapter,turn).includes(helper)?helper:null;
}
function friendshipPoints(history=state.history){
 const points=friends.map(()=>0);
 for(const record of history){
  if(isFriendMeeting(record.turn)&&friends[record.index])points[record.index]++;
  if(record.assistedBy!==undefined)points[record.assistedBy]++;
 }
 return points;
}
