const sceneSituations={
 reunion:[
  ['El local os queda pequeño para la actividad.','Proponer una versión al aire libre','iniciativa','Adapté el juego al espacio abierto. Sobró sitio para que se sumara otra patrulla.','village'],
  ['Una persona nueva se queda observando desde lejos.','Invitarla a probar en pareja','cuidado','Le ofrecí probar conmigo. Al segundo turno ya quiso intentarlo por su cuenta.','forest'],
  ['Hay menos material del que esperabais.','Repartir el equipo por turnos','equipo','Acordamos los turnos y apunté dónde quedaba cada cosa para la siguiente persona.','workshop'],
  ['Vuestra primera idea no funciona al probarla.','Ensayar otra solución con lo que hay','iniciativa','Probé una versión más sencilla. Me costó soltar la idea anterior, pero la segunda funcionó.','valley'],
  ['Dos personas quieren encargarse de la misma tarea.','Ayudar a repartir qué hace cada una','equipo','Senté a las dos personas juntas y repartimos las dos partes del trabajo.','camp'],
  ['Alguien necesita un descanso antes de seguir.','Acompañar a quien pide parar','cuidado','Me quedé durante el descanso y volví con esa persona cuando se sintió preparada.','pond'],
  ['Se acerca una racha de viento y hay que cambiar la organización.','Revisar el material y reorganizar el espacio','equipo','Revisé el material con el grupo y movimos el juego a una zona más resguardada.','mountain'],
  ['Encontráis una parte del recorrido que nunca habéis usado.','Dibujar una alternativa en el mapa','iniciativa','Dibujé la alternativa y la probamos por turnos antes de compartirla.','mountain']
 ],
 camp:[
  ['Al llegar, varias piquetas están dobladas.','Hacer un inventario con las otras ramas','equipo','Revisé el equipo con las ramas vecinas y repartimos las piquetas que quedaban.'],
  ['La lluvia deja un tramo del camino impracticable.','Preparar un recorrido alternativo','iniciativa','Busqué un recorrido alternativo por el terreno firme y lo expliqué con un croquis.'],
  ['Una rama llega con retraso y no conoce la zona.','Recibir al grupo y acompañarlo a su parcela','cuidado','Fui al encuentro de quienes llegaban y les acompañé hasta su sitio.'],
  ['El agua para limpiar no alcanza para todos los turnos.','Acordar turnos y aprovechar mejor el agua','equipo','Acordé turnos con las otras ramas para que todas pudieran recoger.'],
  ['El viento obliga a cambiar el lugar de los juegos.','Probar una actividad resguardada','iniciativa','Probé una actividad más corta detrás del refugio y la ajusté al espacio.'],
  ['Una persona se ha quedado sin equipo para el juego.','Buscar una forma de incluirla','cuidado','Adapté la actividad para que esa persona pudiera participar con el material disponible.']
 ],
 velada:[
  ['A una rama le da vergüenza empezar el turno.','Acompañar a quien abre la velada','cuidado','Me senté junto a quien abría la velada para que pudiera empezar con calma.'],
  ['Se ha perdido el orden de las actuaciones.','Rehacer el programa con las ramas','equipo','Rehicimos el orden entre todos y avisamos a cada grupo de su turno.'],
  ['Falla el altavoz justo antes de empezar.','Improvisar una velada sin sonido','iniciativa','Propuse pasar los juegos a voz y palmas. Se nos ocurrieron varias formas de seguir.'],
  ['El grupo que llega último apenas habrá tenido tiempo de ensayar.','Dejar sitio para una participación breve','cuidado','Les ofrecí un espacio corto para participar sin tener que improvisar delante de todos.'],
  ['Varias ramas han preparado el mismo juego.','Juntar las ideas en un único juego','equipo','Unimos las versiones y cada rama aportó una regla distinta.'],
  ['El viento obliga a trasladar la velada.','Diseñar una versión para el porche','iniciativa','Adapté el espacio para hacer la velada en círculo bajo el porche.']
 ],
 amistad:[
  'Os quedan unos minutos antes de que recoja el grupo.','Alguien propone aprovechar el paseo para charlar.',
  'La actividad principal ha terminado antes de lo previsto.','Tenéis un rato libre mientras preparan la merienda.',
  'Dos compañeros quieren compartir contigo lo que han aprendido.','El grupo va por parejas en este tramo.',
  'El tiempo cambia y os quedáis un rato bajo techo.'
 ],
 cargos:[
  'El Consejo repasa los acuerdos del curso anterior.','Antes del reparto, cada persona cuenta cuánto tiempo puede aportar.',
  'Hay que apuntar quién dará el relevo a los cargos salientes.','El grupo revisa qué tareas quedaron sin cubrir en la última salida.',
  'Una persona propone revisar el reparto dentro de un mes.','El kraal pregunta con qué apoyos puede contar cada cargo.'
 ],
 progreso:[
  'Antes de empezar, el grupo se da un momento para pensar en lo que más le cuesta.',
  'Puedes elegir un objetivo que luego practiques en las actividades del año.',
  'Tu responsable te invita a recordar alguna actividad en la que tuviste que pedir ayuda.',
  'El grupo comparte ejemplos de cómo llevar sus objetivos a la práctica.',
  'Tienes ocasión de escoger algo que te anime a probar un papel distinto.',
  'Puedes volver sobre lo aprendido y decidir qué quieres practicar más.'
 ],
 ceremonia:[
  'Antes de la ceremonia, el grupo deja un momento para hablar de lo que significa el paso.',
  'Os reúnen en círculo para escuchar a cada persona.','Alguien recuerda cómo fue vuestra primera reunión.',
  'Antes de hacer el paso os preguntan qué queréis llevaros de la rama.',
  'El grupo espera a que lleguéis todos antes de empezar.','Queda un rato tranquilo para preparar lo que quieres decir.'
 ]
};
function makeSceneSeeds(){
 return chapters.map(()=>shuffle(Array.from({length:sceneSlots},(_,index)=>index)));
}
function legacyVariedEvent(event,chapter,turn){
 const training=isTraining(chapter,turn);
 const type=training?'progreso':event.social?'amistad':isCargoTurn(turn)?'cargos':
  event.camp?(event.camp.night?'velada':'camp'):
  [0,branchPromiseTurn,8,responsibilityTurn,definitivePromiseTurn].includes(turn)?'ceremonia':'reunion';
 const variants=sceneSituations[type],variation=variants[state.sceneSeeds[chapter][turn]%variants.length];
 const result={...event,training,prompt:event.prompt+' '+(Array.isArray(variation)?variation[0]:variation)};
 if(!Array.isArray(variation))return result;
 const [,label,trait,outcome,background]=variation;
 return {...result,choices:[...event.choices,choice(label,trait,outcome)],backdrops:[...event.backdrops,background||event.scene]};
}

const contextualScenes={
 local:[
  ['Dos grupos necesitan la misma mesa.',['Abrir sitio para quien llegó después','Hice sitio en nuestra mesa para que el otro grupo pudiera empezar.'],['Acordar turnos para compartir la mesa','Acordamos turnos y apunté cuándo cambiaríamos de grupo.'],['Montar una segunda mesa con lo que hay','Encontré un tablero libre y monté otro espacio de trabajo.']],
  ['Una caja de materiales está abierta y hay piezas mezcladas.',['Ayudar a quien anda buscando una pieza','Encontré con esa persona la pieza que le faltaba.'],['Clasificar las piezas con la rama','Clasificamos las piezas por uso y escribimos una etiqueta para cada caja.'],['Probar una forma más clara de guardarlas','Dibujé el contenido en las tapas para que pudiéramos volver a ordenarlo.']],
  ['Una persona nueva llega cuando ya estáis trabajando.',['Explicarle qué estamos preparando','Me aparté un momento para explicarle qué hacíamos y dónde podía sumarse.'],['Buscarle una pareja para empezar','Pedí a mi grupo que buscáramos una tarea que pudiera hacer en pareja.'],['Hacer una muestra breve de la actividad','Preparé una prueba corta para que pudiera empezar sin conocer todas las reglas.']]
 ],
 preparacion:[
  ['La prueba del recorrido termina antes de lo esperado.',['Dejar tiempo para descansar juntos','Guardé el tiempo que sobraba para descansar y escuchar cómo había ido.'],['Repetir el tramo con otro reparto de tareas','Cambiamos quién guiaba y repasamos el tramo desde otra posición.'],['Añadir una parada que tenga sentido','Busqué un lugar para añadir una parada sin alargar demasiado el recorrido.']],
  ['Faltan dos personas y el plan contaba con ellas.',['Preguntar cómo se siente quien debe cubrirlas','Hablé con quien iba a cubrir la tarea para ver qué parte podía asumir.'],['Redistribuir las tareas que quedan','Repartimos el trabajo pendiente y dejamos apuntado qué contaríamos al resto.'],['Preparar una versión que necesite menos gente','Probé una versión con menos puestos y la dejamos lista como alternativa.']],
  ['El ensayo muestra que una instrucción puede entenderse de dos formas.',['Escuchar qué entendieron quienes la probaron','Pregunté cómo la habían entendido y apunté qué parte les confundió.'],['Escribir una instrucción entre todos','Juntamos los ejemplos y acordamos una instrucción más concreta.'],['Cambiar la explicación por una demostración','Hice primero la actividad y después pedí que la probaran sin leer la instrucción.']]
 ],
 practica:[
  ['Una parte de la actividad resulta más difícil de lo previsto.',['Ofrecer compañía a quien se haya quedado atrás','Me quedé con quien quería intentarlo otra vez, a su ritmo.'],['Dividir la actividad en tareas más pequeñas','Separamos la actividad en pasos y cada persona practicó uno distinto.'],['Probar una alternativa y comparar el resultado','Ensayé otra forma de hacerlo y anoté cuál nos funcionaba mejor.']],
  ['La primera prueba sale bien, pero aún no la ha probado todo el grupo.',['Invitar a probar a quien seguía mirando','Invité a quien aún no se había animado y me quedé cerca por si pedía ayuda.'],['Cambiar de parejas para compartir lo aprendido','Me junté con alguien distinto para enseñarle lo que habíamos practicado.'],['Diseñar una prueba un poco diferente','Preparé otra prueba para ver qué habíamos aprendido de verdad.']],
  ['Queda un rato para revisar algún aprendizaje antes de recoger.',['Escuchar qué le gustaría repetir a otra persona','Escuché qué quería repetir otra persona y le ofrecí practicarlo la próxima vez.'],['Hacer una ronda breve para poner en común lo aprendido','Hicimos una ronda corta y escribí las ideas que queríamos recordar.'],['Dejar una guía para volver a practicar','Preparé una guía de dos pasos para quien quiera repetir el ejercicio.']]
 ],
 visita:[
  ['La rama invitada trae una actividad distinta de la vuestra.',['Preguntarles en qué consiste su propuesta','Escuché cómo jugaban ellos y les pregunté qué necesitaban para enseñárnosla.'],['Combinar una parte de cada actividad','Entre ambas ramas escogimos una parte de cada propuesta y la jugamos juntos.'],['Probar primero las dos y escoger después','Ensayé las dos versiones para poder proponer una sin descartar la otra a ciegas.']],
  ['Quienes llegan solo conocen a dos personas de vuestra rama.',['Acompañar a una de las personas nuevas','Me senté junto a alguien que no conocía y le presenté a mi grupo.'],['Mezclar las parejas de las dos ramas','Acordamos formar parejas con una persona de cada rama.'],['Inventar una presentación que funcione en poco tiempo','Preparé un juego corto para decir nuestros nombres y enseñar algo propio.']],
  ['La rama invitada tiene que marcharse antes de lo previsto.',['Dedicar el tiempo a escuchar cómo lo han vivido','Antes de despedirnos les pregunté qué parte les había gustado y cuándo podían volver.'],['Elegir juntos qué parte hacer hoy','Acordamos qué hacer ahora y dejamos el resto para el próximo encuentro.'],['Recortar la actividad sin perder el final','Preparé un recorrido más corto que aún nos permitió acabar juntos.']]
 ],
 Navidad:[
  ['El viento enfría el lugar donde ibais a empezar los juegos.',['Acompañar al refugio a quien tiene frío','Fui con quien necesitaba entrar en calor y esperamos antes de retomar el juego.'],['Trasladar la actividad juntos al porche','Movimos el material entre las ramas y nos repartimos el espacio cubierto.'],['Adaptar el juego a un espacio más pequeño','Cambié el recorrido para que pudiera hacerse bajo techo con el mismo material.']],
  ['Empieza a llover mientras unas ramas aún montan sus tiendas.',['Ayudar a la rama que acaba de llegar','Me acerqué a quienes aún estaban montando y les ayudé a proteger su material.'],['Repartir los toldos entre las ramas','Contamos los toldos y los repartimos según qué zona estaba más expuesta.'],['Buscar una zona seca para guardar el equipo','Encontré un rincón cubierto y llevé allí el equipo que necesitábamos después.']],
  ['La merienda caliente todavía no está lista y se os acaban las ideas.',['Preguntar quién necesita descansar mientras espera','Acompañé al refugio a quienes tenían más frío para que esperaran allí.'],['Ayudar a repartir tazas y turnos','Repartimos las tazas y organizamos los turnos para que todas las ramas pudieran merendar.'],['Inventar un juego de pistas mientras esperamos','Preparé cinco pistas cortas para pasar el rato hasta que estuvo lista la merienda.']]
 ],
 primavera:[
  ['La lluvia de ayer ha dejado barro en medio del recorrido.',['Acompañar a quien necesita un paso más firme','Busqué un tramo firme con quien no se sentía cómodo en el barro.'],['Marcar entre las ramas un desvío común','Acordamos un desvío y avisamos en los cruces a quienes venían detrás.'],['Preparar un recorrido de observación cerca del campamento','Dibujé otro itinerario con puntos de observación que no pasaban por el barro.']],
  ['En el sendero encontráis plantas que empiezan a brotar.',['Acompañar a los más pequeños a mirarlas sin pisarlas','Les mostré un sitio donde podían agacharse y observar sin dañar los brotes.'],['Hacer una lista de lo que encuentra cada rama','Juntamos los dibujos de todas las ramas y comparamos qué habían visto.'],['Dibujar una pequeña guía con las pistas del paseo','Dibujé las hojas y añadí una pista para encontrarlas desde el sendero.']],
  ['El patio está lleno de charcos justo donde empezaba el juego.',['Ofrecer un papel alternativo a quien no quiere mojarse','Busqué una tarea importante que pudiera hacerse desde suelo seco.'],['Montar nuevas estaciones entre las ramas','Repartimos el espacio seco y recolocamos las estaciones.'],['Convertir los charcos en referencias del mapa','Redibujé el mapa con los charcos como puntos que había que rodear.']]
 ],
 verano:[
  ['El calor aprieta antes de la actividad conjunta.',['Acompañar a la sombra a quien necesite una pausa','Busqué sombra con quien ya tenía calor y esperamos a que pudiera volver.'],['Acordar descansos y turnos de agua','Organizamos turnos y pusimos el punto de agua donde todas las ramas pudieran encontrarlo.'],['Cambiar el recorrido para que pase por sombra','Preparé un recorrido más corto entre árboles y volví a probarlo.']],
  ['Después de comer sopla demasiado viento en la zona de juegos.',['Ayudar a quien se ha quedado recogiendo su equipo','Volví a buscar a quien aún estaba recogiendo para que no tuviera que hacerlo solo.'],['Mover el juego entre las ramas','Hicimos una cadena para llevar el material a un claro resguardado.'],['Adaptar el juego para que no necesite objetos ligeros','Cambié las piezas de papel por señales que el viento no pudiera llevarse.']],
  ['Las cinco ramas proponen rutas de distinta duración.',['Proponer que haya un paseo corto para quien lo necesite','Preparé una alternativa corta para poder volver al campamento sin prisas.'],['Acordar un punto de encuentro para las distintas rutas','Elegimos juntos el lugar y la hora para reunirnos al final del paseo.'],['Preparar un mapa con recorridos de distinta distancia','Marqué dos recorridos con el mismo final para que cada rama pudiera elegir.']]
 ],
 velada:[
  ['El altavoz deja de funcionar antes de la primera actuación.',['Acompañar a quien iba a cantar primero','Me acerqué a quien iba a cantar para decidir si quería esperar o empezar con compañía.'],['Pedir a las ramas que marquen el ritmo con palmas','Pusimos un ritmo entre todos y así pudimos seguir sin el altavoz.'],['Cambiar la actuación a una versión acústica','Probé cómo sonaba sin amplificación y recolocamos el círculo para oírnos.']],
  ['Dos ramas han preparado la misma canción sin saberlo.',['Preguntar si prefieren cantarla juntas','Fui a hablar con ambas para que decidieran si les apetecía compartir el turno.'],['Enseñar el estribillo al resto y cantarla todos','Las dos ramas enseñaron el estribillo y acabamos cantando juntos.'],['Combinar estrofas distintas en una sola versión','Probé una versión en la que cada rama aportó una estrofa.']],
  ['Quienes cierran la velada se han quedado sin su decorado.',['Tranquilizar al grupo antes de que salga','Les pregunté qué parte podían contar sin decorado y les acompañé hasta su turno.'],['Pedir prestado material al resto de ramas','Recogimos materiales que ya habían usado las otras ramas y se los ofrecimos.'],['Improvisar el decorado con sombras','Probé a usar una luz y un trozo de tela para dibujar el escenario con sombras.']]
 ]
};
function previousVariedEvent(event,chapter,turn){
 const training=isTraining(chapter,turn),seed=state.sceneSeeds[chapter][turn];
 let family;
 if(branchMoments[turn])family=({36:'local',37:'preparacion',38:'preparacion',39:'practica',40:'preparacion',41:'visita',42:'practica'})[turn];
 else if(event.camp&&!event.camp.ceremony&&!event.camp.promise)family=event.camp.night?'velada':event.camp.season;
 if(family){
  const pool=contextualScenes[family],[situation,...answers]=pool[seed%pool.length];
  const types=['cuidado','equipo','iniciativa'];
  return {...event,prompt:event.prompt+' '+situation,training,
   choices:answers.map(([label,memory],i)=>choice(label,types[i],memory)),
   backdrops:answers.map(()=>event.scene)};
 }
 const type=training?'progreso':event.social?'amistad':isCargoTurn(turn)?'cargos':
  event.camp?.ceremony||event.camp?.promise||[0,8,responsibilityTurn].includes(turn)?'ceremonia':null;
 const details=type?sceneSituations[type]:null;
 const addition=details?' '+details[seed%details.length]:'';
 return {...event,training,prompt:event.prompt+addition};
}

const scenarioQuestions={
 local:['¿Cómo compartirías el espacio de trabajo?','¿Cómo recuperarías y ordenarías el material?','¿Cómo incluirías a quien acaba de llegar?'],
 preparacion:['¿Qué harías con el tiempo que sobra del ensayo?','¿Cómo adaptarías el ensayo sin las dos personas que faltan?','¿Cómo aclararías la instrucción antes de la salida?'],
 practica:['¿Cómo ayudarías al grupo a superar este paso?','¿Cómo harías que más personas pudieran probarlo?','¿Cómo aprovecharías ese rato para consolidar lo aprendido?'],
 visita:['¿Cómo incluirías la propuesta de la rama invitada?','¿Cómo ayudarías a que ambas ramas se conozcan?','¿Cómo adaptarías el encuentro al tiempo que os queda?'],
 Navidad:['¿Cómo reorganizarías los juegos con tanto frío?','¿Qué harías para seguir montando con la lluvia?','¿Cómo aprovecharías la espera de la merienda?'],
 primavera:['¿Cómo ajustarías el recorrido con el barro?','¿Cómo observarías los brotes sin dañarlos?','¿Cómo reorganizarías un juego con el patio lleno de charcos?'],
 verano:['¿Cómo cambiarías la actividad para cuidar al grupo con el calor?','¿Qué cambiarías en la zona de juegos con ese viento?','¿Cómo prepararías un plan que admita ritmos distintos?']
};
const performances=[
 ['En la velada hay sitio para una pequeña obra.','¿Qué papel quieres asumir en el teatro?',[
  ['Ensayar con quien tiene nervios antes de salir','Ensayé tras el escenario con quien necesitaba más confianza.'],
  ['Representar una escena en grupo','Repartimos los papeles y representamos juntos una historia breve.'],
  ['Inventar un final para la obra','Escribí un final sencillo y lo ensayamos antes de salir.']]],
 ['Las ramas han traído linternas y una tela.','¿Cómo prepararías el teatro de sombras?',[
  ['Acompañar a quien prueba la luz por primera vez','Me quedé con quien llevaba la linterna hasta que la sombra se vio bien.'],
  ['Turnarte para mover las figuras','Nos repartimos la luz, las figuras y las voces para contar una escena juntos.'],
  ['Crear un animal con las manos y una linterna','Inventé un animal con las manos y preparé una historia alrededor de su sombra.']]],
 ['Para la siguiente actuación solo tenéis voces y palmas.','¿Cómo participarías en el número musical?',[
  ['Enseñar el estribillo a quien aún no se lo sabe','Repasé el estribillo con quien acababa de llegar al círculo.'],
  ['Marcar un ritmo que puedan seguir las cinco ramas','Empecé con unas palmas suaves y las cinco ramas se fueron sumando.'],
  ['Improvisar una estrofa sobre el campamento','Preparé una estrofa con lo que habíamos vivido esa tarde y la canté en la velada.']]],
 ['Alguien propone una actuación sin palabras.','¿Cómo harías para que se entienda la mímica?',[
  ['Ensayar los gestos en pareja','Ensayé con otra persona y ajustamos los gestos que no se entendían.'],
  ['Contar una historia en tres escenas en grupo','Nos pusimos de acuerdo sobre las escenas y las mostramos en el orden acordado.'],
  ['Inventar un personaje con tres gestos','Inventé un personaje y probé qué gestos lo hacían reconocible.']]],
 ['Hay una caja de títeres lista para la velada.','¿Qué parte de la función quieres preparar?',[
  ['Ayudar a quien va a usar un títere por primera vez','Le mostré cómo mover el títere y reservamos un rato para que lo practicara.'],
  ['Coordinar las voces y las entradas de cada títere','Acordamos una señal para que entrara cada personaje en el momento justo.'],
  ['Construir un personaje nuevo con los materiales sobrantes','Hice un títere con los retales y le inventé una voz para la escena.']]],
 ['Quedan unos minutos para una ronda de cuentos.','¿Qué aportarías a la ronda?',[
  ['Animar a quien no se atreve a contar su historia','Me ofrecí a escuchar el comienzo antes de que lo compartiera con el círculo.'],
  ['Construir un cuento entre todas las ramas','Cada rama añadió una parte y entre todos encontramos un final.'],
  ['Contar un cuento inspirado en el lugar del campamento','Conté una historia corta sobre el sitio donde habíamos acampado.']]]
];
const extraChoices={
 local:['iniciativa','Probar una estación de trabajo para cada grupo','Preparé una estación de trabajo y la probamos antes de reorganizar el local entero.'],
 preparacion:['equipo','Hacer una prueba con dos equipos y comparar los acuerdos','Organicé dos pruebas y juntamos los acuerdos que habían funcionado mejor.'],
 practica:['cuidado','Acompañar una segunda prueba adaptada a cada ritmo','Preparé una segunda prueba para quienes necesitaban más tiempo y les acompañé.'],
 visita:['equipo','Elegir un enlace de cada rama para ajustar el plan sobre la marcha','Pedí un enlace de cada rama. Cambiamos lo necesario sin dejar a nadie fuera.'],
 Navidad:['equipo','Abrir dos zonas resguardadas y coordinar los turnos','Abrimos dos zonas resguardadas y coordinamos los turnos de entrada entre las ramas.'],
 primavera:['iniciativa','Diseñar un recorrido corto y otro largo según cómo esté el sendero','Preparé dos recorridos con el mismo punto final, según el terreno que encontrara cada rama.'],
 verano:['cuidado','Preguntar qué necesita cada rama y adaptar el ritmo antes de empezar','Pregunté qué necesitaba cada rama y adaptamos el ritmo para que todas pudieran participar.'],
 velada:['iniciativa','Hacer un ensayo breve y adaptar mi actuación antes de presentarla','Ensayé con una persona de otra rama y corregí la parte de la actuación que menos se entendía.']
};
const traitKeys=['cuidado','equipo','iniciativa'];
const statLimitsByBranch=[30,60,90,120,150];
function playerStats(){
 const scores={cuidado:0,equipo:0,iniciativa:0};
 for(const {chapter,evidence} of state.history){
  if(evidence)scores[evidence]=Math.min(statLimitsByBranch[chapter],scores[evidence]+1);
 }
 return scores;
}
function questionFor(event,turn,training){
 if(training)return '¿Qué objetivo quieres trabajar en las próximas actividades?';
 if(event.social)return '¿Con quién quieres compartir este rato?';
 if(event.camp?.ceremony)return '¿Cómo quieres participar en la entrega?';
 if(turn===branchPromiseTurn)return '¿Qué compromiso quieres expresar ante tu rama?';
 if(turn===definitivePromiseTurn)return '¿Quieres hacer tu Promesa Scout en esta velada de verano?';
 if(turn===responsibilityTurn)return '¿Con qué equipo de responsables quieres empezar?';
 if(turn===8)return '¿Cómo quieres despedirte y dar el siguiente paso?';
 if(turn===0)return '¿Cómo quieres participar en tu primer encuentro con el grupo?';
 if(turn===7)return '¿Cómo quieres aprovechar esta última actividad con tu rama?';
 return '¿Qué paso quieres dar ahora con tu grupo?';
}

const ageEventPools=[
 {
  local:[
   ['Mi madriguera quiere guardar los dibujos del estanque. ¿Qué hago?', ['Ayudar a recoger los dibujos sueltos','Ayudé a juntar los dibujos que se habían caído.'],['Hacer una carpeta entre todos','Juntamos los dibujos en una carpeta para poder verlos otro día.'],['Dibujar una portada','Hice una portada con un castor y un estanque.']],
   ['Llegó alguien que aún no se sabe nuestros nombres. ¿Cómo le doy la bienvenida?', ['Sentarme a su lado','Me senté a su lado y le dije mi nombre.'],['Hacer una ronda de nombres','Hicimos una ronda y acompañamos cada nombre con un gesto.'],['Dibujar tarjetas con nuestros nombres','Hice tarjetas para que pudiéramos saludarnos por el nombre.']]
  ],
  preparacion:[
   ['Vamos a jugar a cruzar un río imaginario con papeles en el suelo. ¿Cómo preparo mi parte?', ['Dejar un paso fácil para quien lo pida','Dejé un paso con los papeles juntitos para que fuera más fácil cruzar.'],['Poner los papeles con mi madriguera','Nos turnamos para colocar las piedras de papel.'],['Probar un camino que dé la vuelta','Hice una curva con los papeles y probé si se podía cruzar por allí.']],
   ['La madriguera quiere llevar un cuento a la próxima reunión. ¿Cómo ayudo?', ['Escuchar la idea de otra persona','Escuché un cuento que alguien quería compartir.'],['Escoger un cuento por turnos','Cada persona contó su idea y escogimos una entre todos.'],['Inventar un final para el cuento','Inventé un final con un castor que encontraba el camino a casa.']],
   ['Tenemos que recordar qué llevar a la próxima actividad. ¿Qué hago con mi madriguera?', ['Recordarle a un compañero lo que falta','Ayudé a un compañero a mirar su dibujo antes de recoger.'],['Hacer juntos una lista con dibujos','Hicimos dibujos de las cosas que queríamos llevar.'],['Dibujar una mochila con todo dentro','Mi dibujo de la mochila me sirvió para acordarme de lo que faltaba.']]
  ],
  practica:[
   ['En el juego del dique hay que llevar una pelota sin que se caiga. ¿Qué pruebo?', ['Ir al paso de quien va más despacio','Fuimos al mismo ritmo y llegamos juntos.'],['Pasarnos la pelota entre todos','Pasé la pelota a otra persona y cada una tuvo su turno.'],['Probar a llevarla sobre un cartón','Probé con un cartón y la pelota tardó más en rodar.']],
   ['No consigo atar la cinta de mi dibujo. ¿Cómo sigo?', ['Pedirle ayuda a alguien de mi madriguera','Pedí ayuda y pude acabar mi dibujo.'],['Practicar el lazo con otra persona','Probamos varias veces hasta que a los dos nos salió.'],['Probar con una cinta más larga','Probé otra cinta y por fin conseguí hacer un lazo.']]
  ],
  visita:[
   ['Unos Lobatos vienen a aprender nuestro juego. ¿Cómo les recibo?', ['Invitar a jugar a quien está mirando','Invité a jugar a quien no se había animado.'],['Hacer parejas de Castores y Lobatos','Hicimos parejas para explicar el juego entre las dos ramas.'],['Enseñar primero una vuelta cortita','Hice una vuelta corta para que vieran cómo llegar al final.']],
   ['Una seisena nos trae un cuento. ¿Cómo lo compartimos?', ['Preguntar qué parte les gusta más','Pregunté qué personaje les gustaba y escuché su parte favorita.'],['Representar el cuento con la seisena','Hicimos los sonidos del cuento juntos.'],['Dibujar una escena del cuento','Dibujé la escena que me hizo más gracia.']]
  ],
  Navidad:[
   ['Llueve y la Colonia va a jugar bajo el porche. ¿Qué hacemos?', ['Hacerle sitio a alguien que llegó tarde','Le hice sitio a quien acababa de llegar.'],['Preparar un corro con canciones','Hicimos un corro y cantamos por turnos.'],['Inventar un juego de palmadas','Me inventé un juego que podíamos hacer sin salir a la lluvia.']],
   ['Junto a las luces del campamento estamos haciendo estrellas de papel. ¿Cómo participo?', ['Ayudar a otra persona con su estrella','Sostuve el papel mientras la otra persona doblaba su estrella.'],['Juntar las estrellas de mi madriguera','Pusimos nuestras estrellas juntas para decorar el porche.'],['Hacer una estrella con otro doblez','Probé otro doblez y me salió una estrella con puntas distintas.']]
  ],
  primavera:[
   ['El kraal nos lleva a ver los brotes del estanque. ¿Qué observo?', ['Mostrarle un brote a quien no lo ve','Le señalé un brote pequeño a mi compañero.'],['Buscar brotes en parejas','Buscamos brotes juntos y fuimos despacio por el camino.'],['Dibujar una hoja nueva','Dibujé una hoja sin arrancarla de la planta.']],
   ['En la orilla hay huellas en el barro. ¿Qué hago con la madriguera?', ['Ayudar a alguien a ver la huella desde suelo seco','Le enseñé desde dónde podía mirar sin meterse en el barro.'],['Comparar nuestras huellas de barro','Miramos las huellas juntos y vimos que unas eran más grandes.'],['Dibujar la huella más rara','Dibujé una huella con tres puntas.']]
  ],
  verano:[
   ['Hace sol y el kraal nos lleva a jugar a la sombra. ¿Qué hago?', ['Invitar al corro a quien estaba descansando','Invité a un compañero a jugar cuando terminó su descanso.'],['Hacer un juego de memoria en corro','Cada persona añadió una palabra y las recordamos entre todos.'],['Inventar un gesto para cada animal','Hice un gesto de castor y otro de búho para nuestro juego.']],
   ['La Manada visita nuestro campamento y quiere ver el dique. ¿Cómo se lo enseño?', ['Ir despacio con quien no conoce el sitio','Acompañé a un lobato por el camino hasta el dique.'],['Enseñar el dique en parejas','Formamos parejas para enseñar cómo lo habíamos hecho.'],['Hacer un dique pequeño de muestra','Usé unas ramitas para enseñar una versión muy pequeña.']]
  ],
  velada:[
   ['Nos toca hacer los sonidos del estanque en la velada. ¿Cómo participo?', ['Ayudar a alguien a ensayar su sonido','Hicimos el sonido juntos hasta que perdió la vergüenza.'],['Hacer un coro de animales','Sonamos por turnos como ranas, pájaros y castores.'],['Inventar el sonido de un animal nuevo','Inventé un animal que hacía un ruido muy raro y nos reímos.']],
   ['El kraal saca títeres para contar una historia cortita. ¿Qué hago?', ['Compartir un títere con quien no tenía','Le dejé mi títere un rato y luego hicimos la escena juntos.'],['Hacer hablar a dos títeres en pareja','Mi títere se encontró con el de otra persona y contamos el principio.'],['Inventar una frase divertida para el títere','Hice que mi títere preguntara si las estrellas también se bañan.']]
  ]
 },
 {
  local:[
   ['La seisena quiere un dibujo para su Cuaderno de Caza. ¿Qué propongo?', ['Hacer sitio en la página a quien aún no dibujó','Guardé un espacio y le pregunté qué quería dibujar.'],['Juntar dibujos en una página de la seisena','Pusimos un dibujo de cada persona en la misma página.'],['Diseñar una señal nueva para nuestra seisena','Dibujé una señal que podíamos recordar durante la Caza.']],
   ['En la Manada hay dos versiones del mismo aullido. ¿Cómo decidimos?', ['Escuchar la versión de quien no se atreve a cantarla','La cantamos en voz baja entre dos antes de enseñarla.'],['Probar las dos versiones con la seisena','Probamos ambas antes de decidir qué nos gustaba de cada una.'],['Unir una parte de cada versión','Inventé un aullido con el inicio de una y el final de la otra.']]
  ],
  preparacion:[
   ['Falta una pista para terminar el juego de la seisena. ¿Cómo ayudo?', ['Hacer una pista que puedan entender los nuevos','Preparé una pista corta usando un símbolo conocido.'],['Repartir las pistas que tenemos que preparar','Cada persona escogió una pista y las ordenamos.'],['Inventar una pista con un dibujo','Dibujé tres huellas para que el grupo descubriera dónde seguir.']],
   ['El Consejo de Seisena quiere preparar una bienvenida. ¿Qué propones?', ['Acompañar a quien llegue primero','Me ofrecí a ir con quien no conociera la Manada.'],['Preparar un corro para presentarnos','Organizamos una ronda de nombres para cuando llegaran.'],['Inventar un pequeño reto para presentarnos','Preparé un reto con dibujos de cosas que nos gustan.']],
   ['En el ensayo no todos pueden escuchar el silbato. ¿Qué hacemos?', ['Ponerme donde pueda ayudar a quien no lo oye','Me puse cerca y le avisé cuando empezaban los turnos.'],['Acordar una señal que se vea desde todo el claro','Acordamos levantar un pañuelo para indicar el cambio.'],['Probar dos señales y elegir la más clara','Probé un gesto alto y una señal con color para ver cuál se veía mejor.']]
  ],
  practica:[
   ['Durante la Caza, una pista os hace dudar. ¿Qué hago?', ['Escuchar la idea de quien aún no ha hablado','Le pregunté qué había visto y su idea nos ayudó.'],['Comparar lo que ha visto cada pareja','Juntamos los detalles de cada pareja y resolvimos la pista.'],['Dibujar dónde apareció la pista','Hice un pequeño mapa para comprobar qué camino seguía.']],
   ['La Manada practica un juego en el que nadie debería quedarse fuera. ¿Qué cambio?', ['Meter en mi pareja a quien se quedó esperando','Invité a jugar a quien aún no tenía pareja.'],['Proponer turnos que incluyan a toda la seisena','Acordamos repetir el juego hasta pasar por todos los papeles.'],['Probar una regla que haga el juego más fácil','Cambié la regla más difícil y todos pudimos empezar.']]
  ],
  visita:[
   ['Castores vienen a conocer cómo juega la Manada. ¿Qué hacemos?', ['Acompañar a un castor en su primera vuelta','Fui con un castor hasta que entendió dónde seguir.'],['Preparar pistas con una pareja de la otra rama','Las parejas dibujamos pistas sencillas para el recorrido.'],['Adaptar una pista de nuestra Caza','Quité las palabras más difíciles y dejé dos dibujos claros.']],
   ['La Tropa viene a contarnos cómo usa el mapa. ¿Cómo participo?', ['Preguntar qué hacen si alguien se pierde en el dibujo','Escuché su consejo para retomar una pista si me confundo.'],['Practicar una señal en parejas','Probé la señal con otra persona hasta entenderla bien.'],['Hacer un mapa del claro con tres referencias','Dibujé el claro con el árbol, la piedra y el camino.']]
  ],
  Navidad:[
   ['La lluvia obliga a hacer la Caza de invierno bajo techo. ¿Qué cambio?', ['Hacer sitio a las seisenas más pequeñas','Coloqué las sillas para que todos pudieran moverse.'],['Crear una estación de pistas por seisena','Repartimos el local y cada seisena preparó una pista.'],['Cambiar una pista de sendero por una de papel','Dibujé el sendero en una hoja e hice la pista dentro del local.']],
   ['La Manada prepara una merienda compartida en Navidad. ¿Cómo ayudo?', ['Guardar un sitio a quien acaba de llegar','Me senté junto a quien había llegado con frío.'],['Repartir tazas y platos con mi seisena','Repartimos las tazas por mesas antes de servir.'],['Hacer etiquetas con dibujos para las mesas','Dibujé símbolos distintos para que cada seisena reconociera su mesa.']]
  ],
  primavera:[
   ['Hay huellas nuevas junto al sendero de la Caza. ¿Qué hacemos?', ['Mirarlas con quien no las ha encontrado','Señalé las huellas sin que tuviéramos que salir del sendero.'],['Comparar dibujos de huellas entre seisenas','Reunimos los dibujos para ver qué detalles coincidían.'],['Preparar una ficha con la forma de la huella','Apunté cuántos dedos se veían y dibujé el contorno.']],
   ['Tras la lluvia, el kraal marca un desvío para la Caza. ¿Cómo lo seguimos?', ['Ir con quien se siente inseguro en el barro','Me quedé con quien necesitaba caminar más despacio.'],['Repetir la señal del desvío a toda la seisena','Avisé del desvío a mi pareja y lo repetimos al resto.'],['Dibujar el desvío en el Cuaderno de Caza','Dibujé el camino que nos enseñó el kraal y marqué por dónde no pasar.']]
  ],
  verano:[
   ['El calor aprieta durante el juego de verano. ¿Cómo seguimos a la sombra?', ['Invitar a descansar a quien tiene calor','Fui con un lobato a la sombra y volvimos cuando se sintió mejor.'],['Hacer relevos cortos con pausas','Acordamos relevos cortos para que todas las seisenas pudieran descansar.'],['Preparar una pista que pueda resolverse sentados','Dibujé una pista que jugamos bajo los árboles.']],
   ['La última Caza se comparte con Castores y Rangers. ¿Qué aporto?', ['Acompañar a un castor en el primer tramo','Hice el primer tramo a su lado y luego pudo seguir la pista.'],['Preparar un turno para cada rama','Probamos una parte del juego por turno y aprendimos cómo juega cada rama.'],['Diseñar pistas fáciles y otras con más reto','Preparé dos pistas para que cada grupo pudiera elegir por dónde empezar.']]
  ],
  velada:[
   ['La Manada va a representar una escena de la selva. ¿Qué papel elijo?', ['Ensayar con quien está nervioso','Ensayé a su lado antes de salir al círculo.'],['Hacer una escena con mi seisena','Nos repartimos los personajes y contamos la escena juntos.'],['Inventar un personaje que dé una pista','Preparé una lechuza que decía dónde seguir la Caza.']],
   ['Nos toca enseñar un aullido en la velada. ¿Cómo lo hacemos?', ['Repasarlo con quien no lo conoce','Practiqué el aullido con quien no lo sabía hasta que le salió.'],['Marcar cada parte con mi seisena','Mi seisena enseñó un trozo y el público repitió.'],['Añadir un gesto para que se recuerde','Inventé un gesto para el final del aullido y todos lo probaron.']]
  ]
 }
];

ageEventPools.push(
 {
  local:[
   ['El mapa de la Patrulla tiene notas de varias salidas que ya no coinciden. ¿Cómo lo revisas?', ['Explicar las señales a quien acaba de incorporarse','Repasé la leyenda con quien aún no conocía nuestros símbolos.'],['Comparar entre todos las notas de campo','Pusimos las notas en común y dejamos señalados los puntos en los que coincidíamos.'],['Crear una versión limpia del mapa','Dibujé una versión con una leyenda única y un espacio para las dudas.']],
   ['La Patrulla tiene un cuaderno a medio llenar y falta la crónica de la Aventura. ¿Qué aportas?', ['Recoger la versión de quien no escribió','Pregunté a quien no había escrito qué quería que constara en la crónica.'],['Juntar las entradas en orden','Ordenamos las notas por jornada y añadimos quién había hecho cada tarea.'],['Proponer una plantilla para el cuaderno','Preparé una plantilla para registrar lo que hicimos y qué cambiaríamos.']]
  ],
  preparacion:[
   ['Durante la preparación os dais cuenta de que el itinerario tiene pocas pausas. ¿Cómo lo ajustas?', ['Consultar qué descansos necesita la Patrulla','Pregunté a cada persona qué tramo le preocupaba y marqué los descansos que necesitábamos.'],['Ajustar entre todos tiempos y paradas','Recalculamos el tiempo y acordamos paradas que todos pudieran usar.'],['Comparar un trazado largo con uno más corto','Medí ambas rutas en el mapa y presenté sus diferencias al Consejo.']],
   ['Hay dos propuestas para la próxima Aventura y ambas tienen apoyo. ¿Qué sugieres?', ['Escuchar qué preocupa a quienes dudan','Pregunté qué dificultaba cada propuesta antes de pedir una votación.'],['Hacer una prueba de cada propuesta','Acordamos ensayar una parte de cada idea antes de elegir.'],['Diseñar una variante que aproveche ambas ideas','Dibujé un plan que combinaba las dos propuestas y lo compartí con mi Patrulla.']]
  ],
  practica:[
   ['En un ejercicio de orientación, dos parejas marcan rumbos diferentes. ¿Cómo lo comprobáis?', ['Explicar la brújula a quien no está seguro','Revisé el mapa con quien tenía dudas y le dejé repetir la medición.'],['Medir de nuevo desde una referencia común','Acordamos el mismo punto de inicio y comparamos las lecturas.'],['Contrastar el rumbo con dos puntos visibles','Usé dos referencias del paisaje para comprobar cuál de los rumbos cuadraba.']]
  ],
  visita:[
   ['Otra Patrulla quiere repetir vuestra Aventura. ¿Qué compartirías con ellos?', ['Averiguar qué parte tendrían que adaptar','Pregunté qué dificultades tendría esa Patrulla antes de enseñar el plan.'],['Organizar una reunión para intercambiar recorridos','Juntamos los mapas y anotamos lo que podíamos aprender unos de otros.'],['Preparar una ficha con los errores que corregimos','Escribí qué falló en el primer intento y cómo lo resolvimos.']]
  ],
  Navidad:[
   ['Con la lluvia, el kraal cambia la orientación a un espacio cubierto. ¿Cómo adaptáis la actividad?', ['Acompañar a quien nunca usó una brújula','Le enseñé a leer la dirección desde el porche y le di tiempo para probar.'],['Repartir estaciones de orientación bajo techo','Acordamos con otras ramas dónde poner las estaciones sin cruzarnos.'],['Convertir parte del recorrido en un mapa de mesa','Dibujé un mapa de mesa para practicar el rumbo sin salir a la lluvia.']]
  ],
  primavera:[
   ['Una señal del recorrido está tapada por ramas caídas. ¿Cómo retomáis la salida?', ['Comprobar que todas las parejas siguen juntas','Avisé del cambio y esperé a que se reagrupara la Patrulla.'],['Contrastar el desvío con el kraal y repartir avisos','Consultamos el mapa con el kraal y avisamos a las ramas que seguían detrás.'],['Usar dos referencias para volver al sendero','Identifiqué dos referencias y comprobé con mi Patrulla por dónde retomar el recorrido.']]
  ],
  verano:[
   ['Una patrulla tarda más de lo previsto en llegar al collado. ¿Qué hacéis al reuniros?', ['Dar tiempo para descansar a quienes lo necesitan','Esperé con quienes necesitaban parar antes de hablar del tramo siguiente.'],['Reajustar el programa con la Tropa','Reorganizamos lo que quedaba de la mañana sin dejar a ninguna patrulla atrás.'],['Comparar el tiempo previsto con el del recorrido','Anoté dónde tardamos más para preparar una estimación mejor la próxima vez.']]
  ],
  velada:[
   ['Dos patrullas quieren representar momentos distintos de la Aventura. ¿Cómo preparas tu parte?', ['Ayudar a ensayar a quien habla más bajo','Ensayé con quien quería probar su voz antes de entrar al círculo.'],['Unir las escenas con una narración breve','Coordinamos las entradas y contamos por qué las escenas formaban parte de la misma Aventura.'],['Mostrar los cambios de ruta con sombras','Preparé figuras para que se viera en la tela cómo cambió nuestro camino.']]
  ]
 },
 {
  local:[
   ['El Equipo tiene apuntes de una Descubierta y toca decidir qué investigar. ¿Cómo ordenarías lo que tenéis?', ['Revisar si hemos escuchado a toda la gente implicada','Detecté a quién no habíamos escuchado y lo apunté para la siguiente reunión.'],['Agrupar las preguntas entre todos','Juntamos las preguntas parecidas y acordamos quién podía aclarar cada una.'],['Preparar una prueba pequeña antes de decidir','Diseñé una prueba corta para saber si merecía la pena dedicarle más tiempo.']]
  ],
  preparacion:[
   ['Dos propuestas de la Avanzada requieren los mismos materiales. ¿Cómo preparáis ambas?', ['Preguntar qué parte del plan le preocupa a cada equipo','Escuché dónde estaba el problema antes de pedir que cambiara alguien su propuesta.'],['Acordar qué material usa cada equipo y cuándo','Organizamos un turno y anotamos quién recogería el equipo al terminar.'],['Sustituir un material por algo que ya tengamos','Probé otro material y enseñé al Equipo cómo podíamos utilizarlo.']],
   ['Una asociación propone colaborar, pero sus horarios no coinciden con los vuestros. ¿Qué harías?', ['Escuchar cuál es su margen real','Pregunté qué parte de sus horarios era fija y qué podíamos acordar.'],['Repartir las reuniones entre integrantes del Equipo','Acordamos un reparto para mantener el contacto sin sobrecargar a nadie.'],['Proponer una primera actividad que encaje en ambos horarios','Preparé una actividad piloto que se podía hacer en el tiempo común.']]
  ],
  practica:[
   ['La prueba de vuestro proyecto funciona en pequeño, pero falla al enseñarla a otro equipo. ¿Qué revisas?', ['Preguntar en qué momento se quedaron sin saber qué hacer','Escuché a quienes hicieron la prueba y anoté dónde apareció la primera dificultad.'],['Repetir la prueba con funciones repartidas','Nos repartimos la explicación y la observación para ver qué fallaba.'],['Cambiar una sola parte de la prueba y comparar','Modifiqué el paso que daba problemas y anoté qué cambió en el resultado.']]
  ],
  visita:[
   ['El barrio os pide explicar por qué hacéis vuestro proyecto. ¿Cómo preparas el encuentro?', ['Preguntar qué información necesitan para opinar','Escuché qué querían saber y lo incluí en la conversación.'],['Preparar el encuentro con quienes se verán afectados','Acordamos con el barrio cómo repartir la palabra y recoger propuestas.'],['Llevar un esquema para debatir sobre un caso concreto','Dibujé un ejemplo para que pudiéramos hablar de una situación real.']]
  ],
  Navidad:[
   ['La Descubierta del campamento debe hacerse dentro del refugio. ¿Qué organizáis?', ['Buscar una tarea útil para quienes no pueden moverse mucho','Escuché a quienes preferían quedarse dentro y acordamos cómo podían participar.'],['Repartir espacio y tiempos con otras ramas','Pusimos en común lo que necesitaba cada rama y acordamos turnos.'],['Transformar la salida en una recogida de testimonios','Preparé preguntas y buscamos gente del campamento que pudiera responder.']]
  ],
  primavera:[
   ['En primavera, una asociación os invita a observar cómo usa la gente un camino. ¿Cómo participas?', ['Preguntar a quienes encuentran más obstáculos','Escuché lo que contaron varias personas antes de sacar conclusiones.'],['Repartir tramos de observación con el Equipo','Nos repartimos los tramos y combinamos las observaciones al volver.'],['Comparar dos trayectos con un mismo criterio','Diseñé una ficha para comparar el estado de dos trayectos del mismo modo.']]
  ],
  verano:[
   ['Vuestro Equipo quiere mostrar un proyecto en el campamento de verano. ¿Cómo lo comparte con las ramas?', ['Preparar una versión que también puedan seguir las ramas pequeñas','Ensayé una explicación breve con personas que no conocían el tema.'],['Distribuir entre el Equipo demostración, preguntas y recogida','Cada persona se encargó de una parte y así pudimos atender al grupo.'],['Construir un prototipo que se pueda probar allí mismo','Preparé una muestra que otras ramas pudieron probar y comentar.']]
  ],
  velada:[
   ['La Avanzada quiere contar una Descubierta en la velada sin hacer una charla larga. ¿Qué actuación propones?', ['Preparar un relato breve que incluya distintas voces','Escuché cómo quería contarlo cada persona y dejé espacio a sus palabras.'],['Representar una escena con el Equipo','Hicimos una escena corta sobre la decisión más difícil de la Descubierta.'],['Crear una secuencia de sombras con tres momentos','Preparé tres figuras para contar el comienzo, el problema y la decisión final.']]
  ]
 },
 {
  local:[
   ['Tienes una primera versión de un proyecto del Clan y comentarios que no coinciden. ¿Cómo los ordenas?', ['Volver a preguntar a quienes usarán el proyecto','Escuché sus prioridades antes de decidir qué feedback aplicar.'],['Contrastar con el Clan cómo tomar la decisión','Pusimos los comentarios en común y acordamos qué valorar primero.'],['Preparar una revisión comparando dos alternativas','Construí dos alternativas y anoté qué podría comprobar con cada una.']]
  ],
  preparacion:[
   ['El Clan quiere revisar si una actividad de servicio es sostenible con su tiempo. ¿Cómo lo valoras?', ['Preguntar a las personas implicadas qué apoyo necesitan de verdad','Escuché qué era necesario y qué podía esperar antes de asumir un compromiso.'],['Repartir entre el Clan una carga de trabajo realista','Calculamos cuánto podía aportar cada persona y concretamos un reparto.'],['Proponer una fase corta con fecha de revisión','Diseñé una primera fase para comprobar si podíamos mantener el proyecto.']],
   ['Parte de vuestro Proyecto Personal de Vida depende de una entidad que va a cambiar su plan. ¿Qué haces?', ['Aclarar qué necesitan antes de modificar mi parte','Escuché cómo les afectaba el cambio y qué compromiso podían sostener.'],['Acordar con el Clan qué apoyos serán útiles','Revisamos quién podía acompañar cada gestión sin sustituir el trabajo de nadie.'],['Diseñar un paso alternativo para seguir aprendiendo','Preparé una alternativa que conservaba el objetivo aunque cambiara el calendario.']]
  ],
  practica:[
   ['El seguimiento de un proyecto promete mucho, pero llega poca información de quienes participan. ¿Cómo lo revisas?', ['Abrir un espacio para escuchar sus experiencias','Busqué un momento en que pudieran contar qué les estaba resultando útil.'],['Poner en común con la entidad cómo recoger opiniones','Acordamos quién preguntaría y cómo compartiríamos lo que aprendiéramos.'],['Probar una pregunta de seguimiento más concreta','Probé una pregunta sobre la última actividad y recogí respuestas más precisas.']]
  ],
  visita:[
   ['Una asociación del valle quiere conocer vuestro proyecto antes de sumarse. ¿Qué le llevas?', ['Escuchar qué les preocupa sobre la colaboración','Pregunté qué condiciones necesitaban para implicarse y anoté sus dudas.'],['Preparar un acuerdo de tareas con la entidad','Repartimos qué aportaría cada parte y cuándo revisaríamos el acuerdo.'],['Mostrar una prueba corta en lugar de prometer resultados','Presenté una prueba pequeña para que pudieran opinar sobre algo que ya habían visto.']]
  ],
  Navidad:[
   ['Varias ramas piden ayuda para preparar una actividad bajo techo. ¿Cómo acompaña el Clan?', ['Preguntar qué apoyo sería útil sin quitarles su iniciativa','Escuché qué querían probar y les acompañé solo en lo que nos pidieron.'],['Compartir el espacio y el material con un reparto claro','Acordamos qué espacio usaría cada rama y cuándo cambiaríamos los turnos.'],['Ofrecer una herramienta sencilla para ajustar su plan','Preparé una ficha que les ayudó a ajustar el juego al espacio cubierto.']]
  ],
  primavera:[
   ['Durante el campamento de primavera una entidad local os pide ideas para un recorrido accesible. ¿Cómo aportas?', ['Probar el recorrido con las personas que lo usarán','Recorrí el camino con ellas y escuché dónde necesitaban otra opción.'],['Acordar con la entidad qué mejoras probar primero','Comparamos propuestas y repartimos las primeras tareas.'],['Dibujar dos itinerarios y plantear cómo evaluarlos','Propuse dos itinerarios y apunté cómo sabríamos si eran más accesibles.']]
  ],
  verano:[
   ['En el último campamento, el Clan revisa qué quiere llevarse al próximo proyecto. ¿Cómo participas?', ['Escuchar qué fue útil para quienes recibieron el servicio','Volví a preguntarles qué mantendrían y qué les habría servido mejor.'],['Dejar por escrito acuerdos que el siguiente Clan pueda retomar','Revisamos qué acuerdos debían continuar y a quién se los transmitiríamos.'],['Definir y fechar mi siguiente paso personal','Escribí qué quiero poner en práctica y cuándo revisaré si lo he hecho.']]
  ],
  velada:[
   ['La velada propone que cada rama cuente una decisión que la haya hecho crecer. ¿Qué actuación prepara el Clan?', ['Dar la palabra a alguien que no ha podido contar su historia','Me organicé para que quien no había hablado tuviera su momento en el círculo.'],['Preparar un relato con voces de varias ramas','Repartimos el relato entre las ramas y cada una contó qué había aprendido.'],['Montar una escena breve sobre una decisión difícil','Preparé una escena sin explicar el final y dejé que las ramas comentaran qué habrían hecho.']]
  ]
 }
);
const youthExtras={
 local:['equipo','Preparar las cosas con alguien de mi grupo','Preparé las cosas con un compañero antes de que empezara la reunión.'],
 preparacion:['equipo','Ensayar mi parte con alguien más','Ensayé mi parte con otra persona y después lo probamos con el grupo.'],
 practica:['cuidado','Practicar otra vez con quien quiera compañía','Volví a practicar con quien prefería hacerlo acompañado.'],
 visita:['equipo','Preparar una demostración con la rama invitada','Mostramos lo que habíamos preparado entre las dos ramas.'],
 Navidad:['cuidado','Ayudar a preparar el rincón para entrar en calor','Ayudé a dejar un sitio para quienes venían de fuera con frío.'],
 primavera:['iniciativa','Dibujar una pista para contar lo que vi','Hice un dibujo de lo que vi y se lo enseñé a mi grupo.'],
 verano:['cuidado','Invitar a jugar a quien acaba de volver del descanso','Guardé un turno para quien había parado a descansar.'],
 velada:['iniciativa','Ensayar una idea cortita con otra persona','Probé una idea con otra persona antes de enseñársela al corro.']
};
const momentFamilies={36:'local',37:'preparacion',38:'preparacion',39:'practica',40:'preparacion',41:'visita',42:'practica'};
function ageScenario(chapter,turn,family,camp){
 const tailored=ageEventPools[chapter][family].map(([prompt,...answers])=>({prompt,answers}));
 const shared=chapter<2?[]:family==='velada'?
  performances.map(([situation,question,answers])=>({prompt:situation+' '+question,answers})):
  contextualScenes[family].map(([situation,...answers],index)=>({prompt:situation+' '+scenarioQuestions[family][index],answers}));
 const pool=[...tailored,...shared];
 const offset=camp?family==='velada'?(camp.year-1)*3+seasons.indexOf(camp.season):camp.year-1:
  Object.entries(momentFamilies).filter(([id,type])=>Number(id)<turn&&type===family).length;
 const start=chapter<2?state.sceneSeeds[chapter][camp?campYears[0][Math.max(0,seasons.indexOf(camp.season))]:36]%tailored.length:0;
 return pool[(start+offset)%pool.length];
}
function sharedVariedEvent(event,chapter,turn){
 const training=isTraining(chapter,turn),seed=state.sceneSeeds[chapter][turn];
 let family;
 if(branchMoments[turn])family=({36:'local',37:'preparacion',38:'preparacion',39:'practica',40:'preparacion',41:'visita',42:'practica'})[turn];
 else if(event.camp&&!event.camp.ceremony&&!event.camp.promise)family=event.camp.night?'velada':event.camp.season;
 if(family){
  let situation,question,answers;
  if(family==='velada'){
   [situation,question,answers]=performances[seed%performances.length];
  }else{
   const pool=contextualScenes[family],variant=seed%pool.length;
   [situation,...answers]=pool[variant];question=scenarioQuestions[family][variant];
  }
  const [trait,label,outcome]=extraChoices[family];
  const options=answers.map(([answer,memory],i)=>choice(answer,traitKeys[i],memory));
  options.push({...choice(label,trait,outcome),requires:{trait,min:4}});
  const helper=availableHelper(chapter,turn);
  if(helper!==null){
   const friend=friendName(helper);
   const [action,memory]=family==='velada'?['Preparar mi parte de la actuación con '+friend,'Me ayudó a ensayar mi parte antes de entrar al círculo. Me tranquilizó poder salir con alguien que conocía bien.']:
    ['Pedirle a '+friend+' que me ayude a resolverlo','Nos fijamos en qué estaba fallando, repartimos el trabajo y pudimos acabar juntos.'];
   options.push({...choice(action,trait,'Me apoyé en '+friend+'. '+memory),helper});
  }
  return {...event,prompt:situation+' '+question,training,choices:options,backdrops:options.map(()=>event.scene)};
 }
 const type=training?'progreso':event.social?'amistad':isCargoTurn(turn)?'cargos':
  event.camp?.ceremony||event.camp?.promise||[0,8,responsibilityTurn].includes(turn)?'ceremonia':null;
 const details=type?sceneSituations[type]:null;
 const addition=details?' '+details[seed%details.length]:'';
 const question=event.prompt.includes('?')?'':' '+questionFor(event,turn,training);
 return {...event,training,prompt:event.prompt+addition+question};
}
function variedEvent(event,chapter,turn){
 const training=isTraining(chapter,turn),seed=state.sceneSeeds[chapter][turn];
 let family;
 if(branchMoments[turn])family=momentFamilies[turn];
 else if(event.camp&&!event.camp.ceremony&&!event.camp.promise)family=event.camp.night?'velada':event.camp.season;
 if(family){
  const {prompt,answers}=ageScenario(chapter,turn,family,event.camp);
  const [trait,label,outcome]=(chapter<2?youthExtras:extraChoices)[family];
  const options=answers.map(([answer,memory],i)=>choice(answer,traitKeys[i],memory));
  options.push({...choice(label,trait,outcome),requires:{trait,min:4}});
  const helper=availableHelper(chapter,turn);
  if(helper!==null){
   const friend=friendName(helper);
   const [action,memory]=family==='velada'?['Preparar mi parte de la actuación con '+friend,'Me ayudó a ensayar mi parte antes de entrar al círculo. Me tranquilizó poder salir con alguien que conocía bien.']:
    chapter<2?['Pedirle a '+friend+' que haga esto conmigo','Hicimos una parte cada uno y pudimos terminar juntos.']:['Pedirle a '+friend+' que me ayude a resolverlo','Nos fijamos en qué estaba fallando, repartimos el trabajo y pudimos acabar juntos.'];
   options.push({...choice(action,trait,'Me apoyé en '+friend+'. '+memory),helper});
  }
  return {...event,prompt,training,choices:options,backdrops:options.map(()=>event.scene)};
 }
 const type=training?'progreso':event.social?'amistad':isCargoTurn(turn)?'cargos':
  event.camp?.ceremony||event.camp?.promise||[0,8,responsibilityTurn].includes(turn)?'ceremonia':null;
 const details=type?sceneSituations[type]:null;
 const addition=details?' '+details[seed%details.length]:'';
 const question=event.prompt.includes('?')?'':' '+questionFor(event,turn,training);
 return {...event,training,prompt:event.prompt+addition+question};
}
function getEvent(chapter,turn,legacyCargo=false,legacyPeers=false,legacyPromise=false,legacyScene=false,legacyVariation=false,legacyTerm=false,cargoBadges,legacyQuestions=false,legacyAge=false){
 const original=legacyPromise?{...definitivePromise,scene:'night',backdrops:['camp','night','workshop']}:storyEvent(chapter,turn,legacyCargo,legacyTerm,cargoBadges);
 const event=legacyScene?{...original,training:isTraining(chapter,turn)}:legacyVariation?legacyVariedEvent(original,chapter,turn):legacyQuestions?previousVariedEvent(original,chapter,turn):legacyAge?sharedVariedEvent(original,chapter,turn):variedEvent(original,chapter,turn);
 const active=event.social||legacyPeers||turn===responsibilityTurn?null:activeFriends(chapter,turn);
 const cast=[[0,2,3],[1,4],[5]];
 const rename=text=>text.replace(/\b(Ada|Leo|Inés|Nora|Hugo|Sam)\b/g,name=>{
  const id=originalFriendNames.indexOf(name);
  if(!active||active.includes(id))return friendName(id);
  const sameGroup=cast.find(group=>group.includes(id));
  return friendName(active.find(peer=>sameGroup.includes(peer))??active[0]);
 });
 return {...event,title:rename(event.title),prompt:rename(event.prompt),
  choices:event.choices.map(option=>({...option,label:rename(option.label),outcome:rename(option.outcome)}))};
}
function storyEvent(chapter,turn,legacyCargo,legacyTerm,cargoBadges){
 if(turn===rutaReviewTurn)return {
  title:'Revisar mi proyecto antes de dejar el Clan',scene:'valley',backdrops:['village','workshop','valley'],
  prompt:'Estás en el tercer año de Rutas y pronto acaba tu etapa con el Clan. ¿Qué quieres revisar de tu Proyecto Personal de Vida antes del campamento de verano?',choices:[
   choice('Preguntar a quienes participaron en mi proyecto','cuidado','Volví a escuchar a quienes participaron. Apunté qué ellos querían que continuara.'),
   choice('Revisar el compromiso con mi Clan','equipo','Revisé el compromiso con mi Clan y hablamos de cómo seguir acompañando el proyecto.'),
   choice('Elegir un siguiente paso que pueda comprobar','iniciativa','Puse fecha a un siguiente paso concreto y anoté cómo sabré si lo he cumplido.')
  ]
 };
 const moment=branchMoments[turn];
 if(moment)return {...moment,backdrops:moment.choices.map(()=>moment.scene)};
 const scheduled=campCalendar.get(turn);
 if(scheduled){
  const theme=campThemes[chapter],{season,year,night,ceremony}=scheduled;
  if(ceremony){
   const {unit,place,action,memory}=unitCeremonies[chapter];
   return {title:'Entrega de insignias · '+unit+' · '+season,scene:'camp',backdrops:['camp','camp'],camp:scheduled,
    prompt:(chapter===4?'Tu Clan':'Tu '+unit)+' se reúne '+place+' para su propia entrega de insignias. ¿Cómo quieres participar?',choices:[
     choice(action,'equipo',memory),
     choice('Celebrar con alguien de mi rama','cuidado','Acompañé a alguien de mi rama y escuché lo que había hecho para llegar hasta aquí.')
    ]};
  }
  if(night)return {
   title:'Velada de '+season,scene:'night',backdrops:['night','night'],camp:scheduled,
   prompt:'Las cinco ramas se reúnen al caer la noche. ¿Qué quieres aportar a la velada?',
   choices:[
    choice('Compartir una canción con las cinco ramas','equipo','Empecé una canción y se fueron sumando Castores, Lobatos, Rangers, Pioneros y Rutas.'),
    choice('Escuchar y compartir un recuerdo del campamento','cuidado','Escuché historias de las otras ramas y conté el momento del campamento que más ganas tengo de recordar.')
   ]
  };
  const activitiesBySeason={
   Navidad:['Preparar un refugio y una merienda para todas las ramas','Preparé un rincón resguardado con gente de las otras ramas. Al volver del frío, compartimos la merienda.'],
   primavera:['Recorrer el entorno buscando señales de la primavera','Observé los cambios de la primavera con las otras ramas. Dibujamos algunas pistas para el paseo de la tarde.'],
   verano:[theme.activity,theme.memory]
  };
  const [activity,memory]=activitiesBySeason[season];
  return {title:'Campamento de '+season+' · Año '+year,
   prompt:'Castores, Lobatos, Rangers, Pioneros y Rutas han montado juntos el campamento. Compartiréis actividades de día y una velada por la noche.',
   scene:'camp',backdrops:['camp','camp','camp'],camp:scheduled,choices:[
    choice(activity,'equipo',memory),
    choice('Preparar el lugar donde nos reuniremos en la velada','cuidado','Me organicé con las otras ramas para preparar la velada. Dejamos un sitio donde pudiéramos sentarnos todos.'),
    choice('Probar una actividad nueva y ajustar el plan','iniciativa','Ensayé una actividad con un grupo pequeño. Cambié el planteamiento antes de proponérsela al resto del campamento.')
   ]
  };
 }
 if(turn===definitivePromiseTurn)return {...definitivePromise,scene:'night',backdrops:['night','night','night'],camp:{year:3,season:'verano',night:true,promise:true}};
 if(turn===responsibilityTurn){
  return {title:'Mi primer día como responsable',prompt:'Al despedirte de Rutas, el kraal te invita a acompañar una rama. Irás con el equipo de responsables y con la formación que necesites. ¿Dónde quieres dar el primer paso?',scene:'clanPass',backdrops:['pond','forest'],choices:[
   {...choice('Acompañar a Castores','cuidado','Volví al estanque con el kraal. Me senté junto a alguien que acababa de llegar y le pregunté si quería construir el dique conmigo.'),role:'Responsable de Castores'},
   {...choice('Acompañar a Lobatos','equipo','En mi primera reunión con el kraal preparé una Caza para la Manada. Guardé una pista fácil para quien acababa de llegar.'),role:'Responsable de Lobatos'}
  ]};
 }
 if(isFriendMeeting(turn)){
  const window=turn<=11?turn-9:(turn-52)%2;
  const [title,prompt]=turn<=11?friendshipMoments[window]:window===0?
   ['Queda un rato antes de la reunión','Al llegar tienes tiempo para conocer a alguien o saludar a una amistad.']:
   ['Un plan después de la actividad','Hay tiempo para compartir un rato con alguien antes de recoger.'];
  return {title,prompt,scene:chapters[chapter].scene,backdrops:friends.map(friend=>friend.choices[chapter][1]),social:true,choices:friends.map((friend,index)=>{
   const [firstLabel,,firstMemory]=friend.choices[chapter];
   const [label,memory]=window===0?[firstLabel,firstMemory]:friendshipFollowups[index][window-1];
   return {...choice(label,'equipo',memory),friend:index};
  })};
 }
 const slot=isExtraProgress(turn)?'progress':timeline[turn];
 if(Number.isInteger(slot)){
  const event=chapters[chapter].moments[slot];
  const [scene,...backdrops]=scenesByMoment[chapter][slot];
  if(chapter===1&&slot===0)return {...event,scene,backdrops,bonus:'Pelaje Marrón'};
  if(turn===branchPromiseTurn)return {...event,scene:'camp',backdrops:['camp','camp'],camp:{year:1,season:'Navidad',night:false,promise:true}};
  return {...event,scene,backdrops};
 }
 if(slot==='progress'){
  if(chapter===4)return {title:'Revisar el Proyecto Personal de Vida',prompt:'El Clan te ayuda a pensar cómo sabrás si tu proyecto está funcionando.',scene:'workshop',backdrops:['village','valley'],choices:[
   choice('Preguntar a quienes participan','cuidado','Reservé tiempo para escuchar a quienes participan en el proyecto. Quiero saber qué está funcionando desde su punto de vista.'),
   choice('Fijar un objetivo para el próximo mes','iniciativa','Anoté qué quiero conseguir este mes y cuándo volveré a revisar mi proyecto.')
  ]};
  const progress=storyEvent(chapter,timeline.indexOf(2));
  return {...progress,title:['Otro consejo de Glaux','Otro Territorio','Un nuevo rumbo lateral','Otro proyecto vocacional'][chapter],
   prompt:thirdYearProgress.includes(turn)?'Aún puedes empezar un progreso este tercer año. ¿Cuál quieres practicar antes de la próxima entrega de insignias?':'Puedes iniciar otro paso de tu progreso. Elige uno distinto al que ya has comenzado.'};
 }
 if(slot==='transition'){
  const [title,prompt,first,second,scene]=transitions[chapter];
  return {title,prompt,scene,backdrops:[scene,scene],choices:[
   choice(first,'equipo',chapter===0?'Crucé con mi madriguera hasta el otro lado. La seisena nos esperaba para presentarse.':'En la despedida hablé de lo que compartí con mi grupo y de las ganas que tengo de empezar la siguiente etapa.'),
   choice(second,'cuidado',chapter===0?'Saludé a la seisena desde la orilla. Antes de cruzar, me despedí de mi madriguera.':'Me llevé un compromiso concreto para la próxima etapa y lo apunté para no olvidarlo.')
  ]};
 }
 const year=yearAt(turn),draw=state.encounters[chapter][year-1];
 if(!legacyCargo)return legacyTerm?roleMeeting(chapter,year,draw):endOfYearMeeting(chapter,year,draw,cargoBadges);
 const encounter=roleEncounters[draw];
 return {title:encounter.title,prompt:encounter.lead+' Elige tu cargo '+(chapter>=3?'en el ':'en la ')+groupNames[chapter]+'.',scene:encounter.scenes[0],
  backdrops:[encounter.scenes[1],encounter.scenes[0]],choices:legacyRoles[chapter][year-1].map((role,i)=>({
   ...choice(role,i?'cuidado':'equipo',i?'Acordé quién me ayudaría y guardé una nota para revisar lo hablado al final del año.':'Repartí las primeras tareas con mi grupo y acordamos cuándo revisarlas.'),role
  }))};
}
