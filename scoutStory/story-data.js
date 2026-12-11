const traits={cuidado:'Cuidado',iniciativa:'Iniciativa',equipo:'Equipo'};
const moment=(title,prompt,symbol,meaning,choices)=>({title,prompt,symbol,meaning,choices});
const choice=(label,trait,outcome,symbol,meaning)=>({label,trait,outcome,symbol,meaning});
const definitivePromise=moment('La Promesa Scout',
 'Ya has hecho el compromiso de Pioneros. Si te sientes preparado, puedes hacer ahora la Promesa Scout definitiva ante la Avanzada.',
 null,null,[
  choice('Hacer la Promesa Scout y comprometerme a escuchar','cuidado','En mi Promesa conté que quería aprender a escuchar antes de actuar, sobre todo cuando no estuviéramos de acuerdo.','Promesa Scout','La Flor de Lis Mundial representa mi Promesa Scout definitiva.'),
  choice('Hacer la Promesa Scout y comprometerme a servir','equipo','En mi Promesa dije cómo quería seguir prestando servicio cuando se pasara la emoción de la ceremonia.','Promesa Scout','La Flor de Lis Mundial representa mi Promesa Scout definitiva.'),
  choice('Aún no quiero hacer la Promesa Scout','iniciativa','Decidí darme más tiempo. Cerré mi etapa de Pioneros con el compromiso que ya había hecho con mi Equipo.')
 ]);
const chapters=[
 {name:'Castores',shirt:'#f2a061',place:'El estanque de la Colonia',scene:'pond',moments:[
  moment('Un hueco en la madriguera','La Colonia está construyendo un dique de juguete junto al estanque. Ada te invita a unirte, pero aún no conoces a nadie.','Arat','Pertenencia a la Colonia.',[
   choice('Preguntar dónde hace falta ayuda','equipo','Coloqué las ramas con Ada. Cuando vimos a otra persona mirando, le hicimos sitio.'),
   choice('Proponer un canal para devolver el agua','iniciativa','Propuse abrir un canal y se acercaron quienes estaban mirando. Entre todos dejamos el dique con dos salidas.')]),
  moment('La promesa de Castores','La Colonia se reúne para tu promesa. Al comprometerte con los consejos de Glaux vuelves a recibir la pañoleta del grupo. ¿Por dónde quieres empezar?','Glaux y chapa naranja','Compromiso con la Colonia.',[
   choice('Hacer sitio a quien llegue nuevo','cuidado','Me comprometí a invitar a la próxima persona nueva a construir conmigo.'),
   choice('Ayudar a cuidar el material','equipo','Propuse revisar una caja de material con mi madriguera antes de volver a casa.')]),
  moment('Las primeras paletas','Tu madriguera quiere trabajar un consejo de Glaux. Puedes elegir cómo dar el primer paso.',null,null,[
   choice('Hacer un plano del estanque en equipo','iniciativa','Dibujé los refugios y los senderos con mi madriguera. Encontré rincones del estanque en los que nunca me había fijado.','Paleta amarilla','Inicio del desarrollo intelectual.'),
   choice('Preparar un rato para escuchar a los demás','cuidado','Propuse una ronda para contarnos qué nos había hecho ilusión. Me gustó escuchar lo que cada persona había vivido.','Paleta roja','Inicio del desarrollo emocional.')]),
  moment('Una mano antes de cruzar','En la actividad con la Manada, un castor pequeño se queda atrás cuando todos corren al otro lado.','Chapa morada de Glaux','Inicio del trabajo sobre la personalidad.',[
   choice('Volver a caminar con él','cuidado','Volví a buscarlo y llegamos juntos. Me llevo el consejo que nos dio la Manada.'),
   choice('Organizar parejas para cruzar','equipo','Organicé parejas para cruzar y me aseguré de que nadie se quedara atrás.')])
 ]},
 {name:'Lobatos',shirt:'#f4d45f',place:'El claro de la Manada',scene:'forest',moments:[
  moment('La primera Caza','Tu seisena busca señales para recuperar una historia que Akela ha repartido por el claro.','Cara de Lobo','Pertenencia a la Manada.',[
   choice('Seguir una pista con tu seisena','equipo','Junté mi pista con las de la seisena. Solo entonces entendí cómo encajaban las piezas.'),
   choice('Invitar a una persona que mira desde lejos','cuidado','Invité a participar a quien observaba desde lejos. Gracias a esa persona encontramos la última pista.')]),
  moment('La promesa de Lobatos','Ya eres lobato de la Manada. En esta reunión haces tu promesa de Lobatos y vuelves a recibir la pañoleta del grupo. Piensa en algo que puedas poner en práctica.','Compromiso de Lobatos','Mi promesa con la Manada.',[
   choice('Compartir el turno de guía','equipo','Acordé con mi seisena que nos turnaríamos para llevar el mapa.'),
   choice('Aprender a decir qué necesito','cuidado','Me comprometí a pedir ayuda antes de dejar un juego que se me haga difícil.')]),
  moment('Territorios de la Selva','Tienes la oportunidad de iniciar un Territorio. ¿Qué quieres explorar?',null,null,[
   choice('Observar huellas y comparar dibujos','iniciativa','Abrí una libreta y copié las primeras huellas. Empecé a fijarme en detalles que antes se me escapaban.','Huella de Hathi','Inicio del Territorio de desarrollo intelectual.'),
   choice('Cuidar el sendero de la Manada','equipo','Empecé mi Territorio preparando con mi seisena una salida para cuidar el sendero.','Huella de Bagheera','Inicio del Territorio de desarrollo físico.')]),
  moment('La última tarde en la Manada','Pronto conocerás a la Tropa. En la despedida tienes ocasión de dejarle algo de tu paso a la nueva seisena.',null,null,[
   choice('Dejar la libreta de pistas','iniciativa','Dejé mi libreta de pistas a la nueva seisena. Me prometieron que añadirían sus descubrimientos.'),
   choice('Enseñar el juego a quienes acaban de llegar','cuidado','Les acompañé en su primera vuelta. Por un momento me acordé de lo que sentí en mi primera Caza.')])
 ]},
 {name:'Rangers',official:'Exploradores',shirt:'#82bbec',place:'El collado de la Tropa',scene:'mountain',moments:[
  moment('La primera acampada de patrulla','Tu patrulla prepara una pequeña Aventura. Queda decidir cómo vais a conoceros y a orientaros en este lugar.','Rosa de los Vientos y Rumbo Sur','Integración en la Tropa y la Patrulla.',[
   choice('Levantar un croquis entre todos','equipo','Puse mi parte en el croquis. Al juntar lo que veíamos, pudimos explicar el camino entre todos.'),
   choice('Pedir que te enseñen la brújula','iniciativa','Practiqué con la brújula y propuse un punto de encuentro que toda la patrulla pudo reconocer.')]),
  moment('La Carta de Exploración','La Tropa habla de cómo quiere vivir la aventura. Al firmar la Carta haces tu compromiso con la Patrulla y vuelves a recibir la pañoleta del grupo.','Flor de Lis de la Rosa','Compromiso en Exploradores.',[
   choice('Avisar cuando el ritmo deje a alguien atrás','cuidado','Me comprometí a avisar cuando alguien se quedara atrás. Ahora revisamos el ritmo antes de cada tramo.'),
   choice('Hacerte cargo de una misión compartida','equipo','Pedí ayuda a mi patrulla para repartir la misión. Dejamos por escrito lo que podía aportar cada persona.')]),
  moment('Elige tu rumbo','La Aventura te deja margen para escoger un rumbo lateral. ¿En qué te gustaría crecer?',null,null,[
   choice('Diseñar un paseo accesible para otros grupos','cuidado','Anoté los caminos más fáciles de seguir y compartimos el paseo con dos patrullas.','Rumbo Este','Rumbo lateral relacionado con los demás.'),
   choice('Organizar una actividad con la gente del refugio','equipo','Escuché a la gente del refugio. Acordamos hacer juntos una actividad que podíamos sacar adelante.','Rumbo Oeste','Rumbo lateral relacionado con los demás.')]),
  moment('El mirador del norte','Te toca poner en práctica lo aprendido y mostrar el camino a la patrulla nueva.','Rumbo Norte','Etapa de orientación y preparación del paso a Pioneros.',[
   choice('Darles el mapa y acompañar desde atrás','cuidado','Les di el mapa y caminé detrás. Me gustó ver cómo decidían el camino y me pedían ayuda cuando la necesitaban.'),
   choice('Preparar un recorrido de orientación','iniciativa','Preparé un recorrido que acababa en el mismo mirador donde aprendí a usar la brújula.')])
 ]},
 {name:'Pioneros',shirt:'#ed8071',place:'El faro de la Avanzada',scene:'coast',moments:[
  moment('Una Descubierta junto al faro','Tu Equipo quiere hacer una Descubierta antes de elegir su próximo desafío. En el pueblo hay muchas historias que escuchar.','Faro','Adhesión al Equipo de Pioneros.',[
   choice('Entrevistar a quienes cuidan la costa','equipo','Escuché qué preocupaba a quienes viven en la costa. Mi Equipo y yo apuntamos por dónde podíamos empezar.'),
   choice('Recorrer el paseo y dibujar lo que observas','iniciativa','Dibujé lo que vi en el paseo. Con el croquis encontramos los lugares que necesitaban atención.')]),
  moment('El compromiso de Pioneros','El Equipo se reúne para recibirte. Expresa qué quieres aportar para hacer tu compromiso de rama y volver a recibir la pañoleta del grupo.','Compromiso de Pioneros','Mi compromiso con el Equipo.',[
   choice('Comprometerme a escuchar al Equipo','cuidado','Me comprometí a escuchar antes de decidir y a preguntar cuando algo quedara sin hablar.'),
   choice('Comprometerme a cumplir las tareas acordadas','equipo','Me comprometí a cumplir mi parte y a hablar con el Equipo cuando necesitara ayuda.')]),
  moment('Un nudo para empezar','La Avanzada va a iniciar un proyecto vocacional. Elige el ámbito que te gustaría explorar.',null,null,[
   choice('Recuperar un espacio común con el barrio','equipo','Hablé con la asociación vecinal y acordamos qué partes del proyecto haríamos juntos.','Nudo vuelta de escota','Inicio de un proyecto del ámbito de ciudadanía.'),
   choice('Aprender un oficio reparando bancos','iniciativa','Aprendí de una artesana a planificar el trabajo y a revisar lo que quedaba pendiente antes de volver a casa.','Nudo plano','Inicio de un proyecto del ámbito profesional.')]),
  moment('Un desafío que cambia','Una tormenta cancela vuestra jornada de cierre. Quien os esperaba pregunta si puede ayudar a encontrar otra forma de compartir el proyecto.',null,null,[
   choice('Hacer una muestra en el local','iniciativa','Llevé el material al local y lo convertimos en una exposición. Me alegró que la tormenta no se llevara todo lo que habíamos preparado.'),
   choice('Escuchar al barrio y acordar otra fecha','cuidado','Escuché a la gente del barrio. Acordamos una jornada más pequeña que podíamos preparar en común.')])
 ]},
 {name:'Rutas',shirt:'#83c487',place:'El valle de la encrucijada',scene:'valley',moments:[
  moment('La encrucijada','Llegas al Clan. Sus miembros te preguntan qué buscas en esta nueva etapa.','Encrucijada de Caminos','Adhesión al Clan.',[
   choice('Buscar un servicio que puedas mantener','equipo','Le conté al Clan que buscaba un servicio que pudiera mantener. Me pusieron en contacto con un proyecto del barrio.'),
   choice('Explorar qué quieres aprender fuera del grupo','iniciativa','Salí de la reunión con dos ideas. Una compañera se ofreció a ayudarme a elegir por dónde empezar.')]),
  moment('La Carta de Clan','Elige un compromiso que puedas revisar con el Clan. Al asumirlo vuelves a recibir la pañoleta del grupo.','Compromiso con el Clan','Acuerdo de Rutas que no se representa en el uniforme.',[
   choice('Compartir un seguimiento mensual','equipo','Acordé con el Clan contar cómo avanzaba cada mes y pedir ayuda cuando hiciera falta.'),
   choice('Reservar tiempo para revisar tu papel','cuidado','Dejé por escrito cuándo pedir ayuda y cómo sabré si puedo mantener mi compromiso.')]),
  moment('Tu Proyecto Personal de Vida','Piensa en un paso que tenga sentido para ti y pueda mejorar algo a tu alrededor.','Proyecto Personal de Vida','Proceso que se revisa durante la etapa de Rutas.',[
   choice('Acompañar una iniciativa de apoyo escolar','cuidado','Me comprometí a conocer a quienes llevan el apoyo escolar. Antes de ofrecer un horario quiero escuchar qué necesitan.'),
   choice('Impulsar un itinerario accesible por el valle','iniciativa','Preparé un primer recorrido con el Clan y pedí a quienes lo usarán que lo prueben conmigo.')]),
  moment('Lo que queda del camino','Antes de cerrar tu etapa, vuelves al estanque y te encuentras con una madriguera que está preparando su primer dique. ¿Qué quieres dejarles?',null,null,[
   choice('Compartir una historia de cuando empezaste','equipo','Les conté que yo tampoco conocía a nadie la primera vez. Nos reímos un rato y luego les pregunté por sus planes.'),
   choice('Preguntar qué necesitan y pasarles las ramas','cuidado','Les pasé las ramas. Al ver cómo empezaban a construir juntos, reconocí la forma de aprender que me llevo de todos estos años.')])
 ]}
];

const timeline=[0,'cargo1',1,'cargo2',2,'progress','cargo3',3,'transition'];
const years=[1,1,1,2,2,2,3,3,3,1,2,3,3,2,2,2,2,3,3];

const seasons=['Navidad','primavera','verano'];
const campYears=[[19,20,21],[22,23,24],[25,26,18]];
const campCalendar=new Map();
const campPair=(year,season)=>{
 const index=(year-1)*3+season;
 return [campYears[year-1][season],43+index,27+index];
};
campYears.forEach((row,index)=>row.forEach((day,season)=>{
 const year=index+1,[,ceremony,night]=campPair(year,season);
 campCalendar.set(day,{year,season:seasons[season],night:false});
 campCalendar.set(ceremony,{year,season:seasons[season],night:false,ceremony:true});
 campCalendar.set(night,{year,season:seasons[season],night:true});
}));

const branchMoments={
 36:{year:1,title:'Nuestro rincón de reunión',scene:'workshop',prompt:'Antes de la próxima salida hay que dejar preparado el sitio donde se reúne la rama.',choices:[
  choice('Organizar con otros el material común','equipo','Preparé con el grupo un sitio donde dejar lo que usamos todas las semanas.'),
  choice('Hacer un cartel para que se ubiquen quienes llegan','cuidado','Dibujé un cartel con el lugar de reunión y lo expliqué a quienes aún se perdían.')
 ]},
 37:{year:1,title:'Preparativos para el verano',scene:'forest',prompt:'Queda una reunión antes de acampar. Tu rama tiene tiempo para probar una actividad del programa.',choices:[
  choice('Ensayar una de las actividades al aire libre','iniciativa','Ensayé el juego antes del campamento y anoté un cambio para que funcionara con más personas.'),
  choice('Repartir el trabajo que falta','equipo','Acabé con la rama la lista de tareas y cada persona se llevó algo concreto que preparar.')
 ]},
 38:{year:2,title:'Lo que quiero mejorar este año',scene:'workshop',prompt:'La rama se reúne para empezar el año. Podéis usar una experiencia del curso anterior para preparar esta primera salida.',choices:[
  choice('Retomar algo que no salió bien el año pasado','iniciativa','Escogí una actividad que me costó y la probé de nuevo con un plan más sencillo.'),
  choice('Preguntar qué necesita quien se incorpora','cuidado','Hablé con quienes acababan de llegar y apunté qué les ayudaría en su primera salida.')
 ]},
 39:{year:2,title:'Una jornada para ponerlo en práctica',scene:'valley',prompt:'Se acerca el campamento de primavera. En la actividad de hoy podéis ensayar lo que habéis ido aprendiendo.',choices:[
  choice('Probar una idea nueva y tomar nota','iniciativa','Probé una idea que llevaba tiempo dándome vueltas y anoté qué cambiaría al repetirla.'),
  choice('Enseñar a alguien algo que ya practiqué','cuidado','Compartí una manera de hacerlo y me quedé cerca mientras la otra persona lo probaba.'),
  choice('Coordinar la prueba entre todos','equipo','Repartí con el grupo los turnos para que todas las personas pudieran probar.')
 ]},
 40:{year:2,title:'La lista antes de hacer la mochila',scene:'workshop',prompt:'Después de primavera hay una reunión para cerrar el programa y preparar la salida de verano.',choices:[
  choice('Revisar el programa con la rama','equipo','Revisé el programa con mi rama y repartimos las últimas tareas antes de hacer las mochilas.'),
  choice('Probar otra forma de explicar el recorrido','iniciativa','Dibujé el recorrido de otra forma para que se entendieran mejor los cruces.')
 ]},
 41:{year:3,title:'Preparar la visita de otra rama',scene:'village',prompt:'Entre Navidad y primavera vuestra rama se reúne con otra para preparar una actividad corta juntos.',choices:[
  choice('Acordar una actividad que podamos hacer juntos','equipo','Acordé con la otra rama una actividad que podíamos preparar entre todos.'),
  choice('Reservar un sitio para quien venga por primera vez','cuidado','Dejé un hueco en mi grupo para recibir a quien no conociera a nadie al llegar.')
 ]},
 42:{year:3,title:'Lo que me llevo al verano',scene:'valley',prompt:'Queda poco para el último campamento con tu rama. Es un buen momento para poner en práctica algo que quieras llevarte a la siguiente.',choices:[
  choice('Repetir una actividad que me costaba','iniciativa','Volví a probar algo que antes evitaba. Me di cuenta de cuánto había cambiado mi manera de prepararlo.'),
  choice('Preparar el último encuentro entre todos','equipo','Organicé con mi rama una última actividad antes del campamento y revisamos lo que faltaba.'),
  choice('Acompañar a quien tiene dudas sobre el paso','cuidado','Escuché a alguien que estaba pensando en su futuro paso de rama. Me acordé de mis propias dudas.')
 ]}
};

const friendshipTurns=[9,10,11,52,53,54,55,56,57];
const meetYear={52:1,53:1,54:2,55:2,56:3,57:3};
const isFriendMeeting=turn=>friendshipTurns.includes(turn);
const thirdYearProgress=[58,59,60,61,62,63];
const rutaReviewTurn=64;
const sceneSlots=rutaReviewTurn+1;
const yearAt=turn=>thirdYearProgress.includes(turn)||turn===rutaReviewTurn?3:campCalendar.get(turn)?.year??branchMoments[turn]?.year??meetYear[turn]??years[turn];
const campOrder=(year,season)=>{const [day,ceremony,night]=campPair(year,season);return [day,night,ceremony]};
const chapterTurns=[
 0,52,campPair(1,0)[0],2,...campOrder(1,0).slice(1),9,36,...campOrder(1,1),53,37,...campOrder(1,2),1,
 38,54,...campOrder(2,0),4,5,39,55,...campOrder(2,1),10,40,...campOrder(2,2),3,
 41,56,...campOrder(3,0),58,59,11,...campOrder(3,1),57,60,61,7,62,63,42,...campOrder(3,2),6,8
];
const responsibilityTurn=12;
const unitCeremonies=[
 {unit:'Colonia',place:'junto al dique',action:'Contar cómo ayudé en mi madriguera',memory:'Conté cómo ayudé en mi madriguera. La Colonia me hizo sitio cerca del dique para escucharme.'},
 {unit:'Manada',place:'en el círculo de roca',action:'Contar un recuerdo de la Caza',memory:'Le conté a mi seisena mi momento favorito de la Caza. Cuando volví a sentarme, me dieron un aullido.'},
 {unit:'Tropa',place:'junto al lugar de reunión de la Patrulla',action:'Contar qué aprendí en mi Aventura',memory:'Compartí con mi Patrulla qué aprendí durante la Aventura y de qué manera me ayudaron.'},
 {unit:'Avanzada',place:'en el rincón del Equipo',action:'Explicar cómo puse en práctica mi desafío',memory:'Conté qué cambió al poner en práctica mi desafío y qué quiero seguir trabajando con el Equipo.'},
 {unit:'Clan',place:'en el círculo del Clan',action:'Compartir un avance de mi Proyecto Personal de Vida',memory:'Compartí el paso que di en mi Proyecto Personal de Vida. El Clan me hizo preguntas que quiero seguir pensando.'}
];
const definitivePromiseTurn=17;
const branchPromiseTurn=timeline.indexOf(1);
const extraTurns=[13,14,15,16];
const progressTurn=timeline.indexOf(2);
const secondProgressTurn=timeline.indexOf('progress');
function isExtraProgress(turn){return extraTurns.includes(turn)||thirdYearProgress.includes(turn)}
function turnsFor(chapter){
 if(chapter===chapters.length-1){
  const turns=chapterTurns.filter(turn=>!thirdYearProgress.includes(turn));
  turns.splice(turns.indexOf(42),0,rutaReviewTurn);
  return [...turns,responsibilityTurn];
 }
 const count=chapters[chapter].moments[2].choices.length-2;
 const split=chapterTurns.indexOf(secondProgressTurn)+1;
 const turns=[...chapterTurns.slice(0,split),...extraTurns.slice(0,count),...chapterTurns.slice(split)];
 if(chapter===3)turns.splice(turns.indexOf(campPair(3,2)[2]),0,definitivePromiseTurn);
 return turns;
}

const groupNames=['madriguera','seisena','patrulla','equipo','clan'];
const legacyRoles=[
 [['Material de la madriguera','Bienvenida de la madriguera'],['Cuidado del estanque','Diario de la Colonia'],['Material del Dique','Acogida de nuevos castores']],
 [['Material de la seisena','Cronista de la seisena'],['Subseisenero','Material de la Manada'],['Seisenero','Subseisenero']],
 [['Reportero de patrulla','Intendente de patrulla'],['Subguía de patrulla','Secretario de patrulla'],['Guía de patrulla','Subguía de patrulla']],
 [['Material del equipo','Secretaría del equipo'],['Subguía del equipo','Tesorería del equipo'],['Guía del equipo','Subguía del equipo']],
 [['Diario del clan','Material del clan'],['Seguimiento del proyecto','Enlace con el barrio'],['Coordinación del servicio','Memoria del proyecto']]
];
const roleEncounters=[
 {title:'Repartir las responsabilidades',lead:'Antes de la próxima salida hay que repartir el trabajo.',scenes:['camp','workshop']},
 {title:'Un cambio de planes',lead:'El lugar está ocupado. En la reunión para preparar otra salida también quedan dos tareas por cubrir.',scenes:['village','camp']},
 {title:'Preparativos de última hora',lead:'Queda poco para empezar y dos personas se ofrecen a ayudarte con el cargo que elijas.',scenes:['workshop','night']}
];
const responsibleShirt='#a1d9f6';
const welcomeGroups=[
 {name:'La Manada de Lobatos',positions:[[211,103],[233,103]]},
 {name:'La Tropa de Rangers',positions:[[211,122],[231,141]]},
 {name:'El Equipo de Pioneros',positions:[[208,117],[229,133]]},
 {name:'El Clan de Rutas',positions:[[210,119],[225,144]]},
 {name:'El kraal de responsables',positions:[[217,122],[240,143]]}
];
const transitions=[
 ['De la Colonia a la Manada','Al otro lado de la pasarela, una seisena de la Manada espera con las camisas amarillas. La Colonia se despide antes de que cruces a conocer a los Lobatos.','Cruzar la pasarela junto a mi madriguera','Saludar a la seisena desde la orilla','damPass'],
 ['De la Manada a la Tropa','Al terminar vuestra última Caza, una patrulla de Rangers se reúne contigo junto a la Flor Roja para acompañarte a la Tropa.','Cruzar con la seisena y presentaros juntos','Llevar una pista para que la nueva patrulla la resuelva','packPass'],
 ['De la Tropa a la Avanzada','Tu patrulla te acompaña al mirador. Dos Pioneros os esperan allí para presentarte a su Equipo y enseñarte el camino a la Avanzada.','Compartir el mapa que habéis usado','Escuchar primero qué desafío prepara el Equipo','ridgePass'],
 ['De la Avanzada al Clan','Junto al faro, el Equipo se despide y el Clan de Rutas se acerca por el otro sendero para recibirte.','Llevar una idea de servicio al Clan','Preparar una conversación sobre lo que quieres aprender','lightPass'],
 ['La despedida del Clan','Al despedirte de tu Clan, el kraal te espera en la puerta del local. Antes de ir con ellos, eliges cómo quieres seguir revisando tu Proyecto Personal de Vida.','Acordar un encuentro para revisar el proyecto','Dejar una carta a tu yo del futuro','clanPass']
];
const scenesByMoment=[
 [['pond','camp','pond'],['pond','forest','camp'],['workshop','pond','forest','camp','night','village'],['forest','pond','camp']],
 [['forest','camp','forest'],['camp','forest','night'],['forest','forest','valley','camp','village','night','workshop'],['forest','workshop','camp']],
 [['mountain','camp','mountain'],['camp','mountain','workshop'],['mountain','valley','village','mountain','camp','night','forest'],['mountain','valley','camp']],
 [['coast','village','coast'],['night','camp','night'],['village','village','workshop','camp','night'],['coast','workshop','village']],
 [['valley','village','mountain'],['camp','workshop','night'],['workshop','village','valley'],['pond','night','pond']]
];
const campThemes=[
 {name:'Campamento del Estanque',palette:['#c9dfa8','#91aa8d','#638577','#799665','#5e988e'],
  activity:'Construir un puente de juguete junto al dique',memory:'Construí un puente con lobatos y rangers. Cada rama aportó una idea y al final probamos juntos si aguantaba.'},
 {name:'Campamento del Claro',palette:['#e4cb98','#a69b75','#597a65','#6b8958','#648f83'],
  activity:'Preparar un juego de pistas para las tres ramas',memory:'Preparé dos recorridos con Castores y Rangers. Usamos las mismas pistas y dejamos que cada grupo encontrara su propio camino.'},
 {name:'Campamento del Collado',palette:['#b8d5df','#8da4a6','#567586','#78896a','#61929d'],
  activity:'Marcar una ruta que pueda hacer todo el grupo',memory:'Busqué un camino con Lobatos y Pioneros. Marcamos los puntos de descanso para caminar al ritmo de todo el mundo.'},
 {name:'Campamento del Faro',palette:['#e7b08c','#b7827a','#6a6e76','#7c8c65','#598e9e'],
  activity:'Preparar un recorrido por la costa',memory:'Recorrí el paseo con Rangers y Rutas. Nos repartimos las paradas para explicar entre todos lo que habíamos observado.'},
 {name:'Campamento de la Encrucijada',palette:['#d4ca9e','#96a495','#5e8175','#789367','#588f86'],
  activity:'Montar un señalizador para los caminos del valle',memory:'Monté un señalizador con Rangers y Pioneros. Antes de irnos probamos las indicaciones con quienes no conocían el valle.'}
];
const sceneNames={pond:'Estanque de la Colonia',forest:'Claro de la Manada',mountain:'Sendero de montaña',coast:'Faro de la costa',valley:'Valle de los caminos',camp:'Campamento',night:'Velada bajo las estrellas',workshop:'Local scout',village:'Plaza del barrio',damPass:'La pasarela del estanque',packPass:'El claro de la Flor Roja',ridgePass:'El mirador de los rumbos',lightPass:'La encrucijada del faro',clanPass:'La puerta del local scout'};
const extraProgress=[
 [
  choice('Ordenar el equipo antes de salir','equipo','Ayudé a mi madriguera a ordenar el material. La próxima vez sabremos preparar la caja sin tanta ayuda.','Paleta verde','Inicio del desarrollo físico.'),
  choice('Cuidar la bienvenida de la Colonia','cuidado','Preparé con otra persona un juego para que quienes llegaban pudieran presentarse.','Paleta azul','Inicio del desarrollo social.'),
  choice('Preparar un momento de oración','cuidado','Busqué un sitio tranquilo y preparé una intención para mi Colonia.','Paleta blanca','Inicio del desarrollo espiritual.')
 ],[
  choice('Preparar una ronda para hablar de lo que sentimos','cuidado','Abrí una ronda con mi seisena para hablar de cómo nos sentíamos durante la Caza.','Huella de Raksha','Inicio del Territorio de desarrollo emocional.'),
  choice('Acordar las normas de un juego para toda la Manada','equipo','Probé las reglas con la Manada y cambiamos las que dejaban a alguien fuera.','Huella de Baloo','Inicio del Territorio de desarrollo social.'),
  choice('Preparar una reflexión para la Manada','cuidado','Escogí una historia sobre acompañar a alguien y la leí en la velada.','Huella de Hermano Gris','Inicio del Territorio de desarrollo espiritual.'),
  choice('Ayudar a la nueva seisena con su material','equipo','Me organicé con la nueva seisena para ayudarles a preparar el equipo por su cuenta.','Huella de Kaa','Inicio del Territorio de la personalidad.')
 ],[
  choice('Preparar tu propio recorrido de práctica','iniciativa','Elegí algo que me costaba y preparé un recorrido para practicarlo con mi patrulla.','Rumbo Sureste','Rumbo lateral relacionado con uno mismo.'),
  choice('Revisar tu preparación para una salida','iniciativa','Anoté lo que quería aprender y cómo sabré que he avanzado.','Rumbo Noroeste','Rumbo lateral relacionado con uno mismo.'),
  choice('Preparar una reflexión para la velada','cuidado','En la velada compartí algo que me inspira y dejé tiempo para escuchar a los demás.','Rumbo Nordeste','Rumbo lateral relacionado con Dios.'),
  choice('Hacer un rato de silencio en el bosque','cuidado','Caminé un rato en silencio por el bosque. Después apunté en mi cuaderno lo que quería recordar.','Rumbo Suroeste','Rumbo lateral relacionado con Dios.')
 ],[
  choice('Preparar una red de apoyo para el equipo','equipo','Acordé con mi Equipo cómo acompañar a quien tuviera dificultades para participar.','Nudo ocho','Inicio de un proyecto del ámbito de la comunidad.'),
  choice('Preparar una velada de reflexión y servicio','cuidado','Preparé una velada con mi Equipo. De lo que hablamos salió una idea de servicio que quiero llevar a la práctica.','Nudo pescador','Inicio de un proyecto del ámbito de la espiritualidad.')
 ],[]
];
extraProgress.forEach((options,index)=>chapters[index].moments[2].choices.push(...options));

const roleTasks={
 'Madera':'Coordinar la madriguera y trasladar lo que necesite al kraal.',
 'Submadera':'Apoyar a Madera y ayudar a coordinar la madriguera.',
 'Seisenero':'Coordinar la seisena y representarla en el Consejo de Seiseneros.',
 'Subseisenero':'Apoyar al seisenero y cubrir su ausencia.',
 'Reportero de patrulla':'Recoger fotos y relatos de la Aventura para compartirlos con la Tropa.',
 'Cocinero de patrulla':'Planificar el menú y organizar los turnos de cocina.',
 'Sanitario de patrulla':'Revisar el botiquín junto a la persona responsable.',
 'Intendente de patrulla':'Organizar las provisiones y el equipo común.',
 'Secretario de patrulla':'Anotar los acuerdos y repartir el acta.',
 'Tesorero de patrulla':'Llevar las cuentas de los proyectos con el acompañamiento del kraal.',
 'Guía de patrulla':'Coordinar la Patrulla y representar sus acuerdos.',
 'Subguía de patrulla':'Ayudar a Guía y coordinar la Patrulla cuando haga falta.',
 'Guía de equipo':'Coordinar al Equipo y llevar sus propuestas a la Avanzada.',
 'Subguía de equipo':'Apoyar a Guía y preparar el relevo de las tareas.',
 'Secretario de equipo':'Recoger los acuerdos y plazos de las Descubiertas.',
 'Tesorero de equipo':'Llevar el presupuesto y revisar gastos con el Equipo.',
 'Sanitario de equipo':'Coordinar el botiquín con el kraal y repasar las necesidades para las salidas.',
 'Responsable de material':'Revisar y organizar el material común del Equipo.',
 'Coordinación del clan':'Convocar reuniones y representar al Clan ante su entidad.'
};
const patrolRoles=[
 ['Reportero de patrulla','Cocinero de patrulla','Sanitario de patrulla'],
 ['Intendente de patrulla','Secretario de patrulla','Tesorero de patrulla'],
 ['Guía de patrulla','Subguía de patrulla','Intendente de patrulla']
];
const pioneerRoles=[
 ['Secretario de equipo','Responsable de material','Sanitario de equipo'],
 ['Tesorero de equipo','Secretario de equipo','Subguía de equipo'],
 ['Guía de equipo','Subguía de equipo','Tesorero de equipo']
];
function responsibilityChoice(label,outcome,role,detail=roleTasks[role]){
 return {...choice(label,'equipo',outcome),role,detail};
}
function roleMeeting(chapter,year,draw){
 const scene=roleEncounters[draw].scenes[0];
 const backdrops=[roleEncounters[draw].scenes[1],scene,scene];
 const makeMeeting=(title,prompt,choices)=>({title,prompt,scene,backdrops,choices});
 if(chapter===0){
  if(year<3)return makeMeeting('Preparar el Dique','Madera y Submadera son castores que ya conocen bien la rama. En vuestra madriguera los cargos los llevan castores de tercer año. ¿En qué te apetece ayudar hoy?',[
   responsibilityChoice('Ayudar a recoger el material','Madera me pidió que recogiera las ramas con otra persona. Las dejamos listas para el próximo Dique.',null,'Tarea de la actividad.'),
   responsibilityChoice('Acompañar a quien acaba de llegar','Submadera me enseñó dónde dejar los cuadernos. Después expliqué el juego a quien acababa de llegar.',null,'Tarea de la actividad.')
  ]);
  return makeMeeting('Madera y Submadera','Como ya conoces bien la Colonia, el kraal escucha a la madriguera antes de confirmar el reparto. ¿Qué estás dispuesto a asumir?',[
   responsibilityChoice('Ofrecerme como Madera','El kraal escuchó a mi madriguera y me confirmó como Madera. Voy a llevar nuestra primera propuesta al Consejo de Madrigueras.','Madera'),
   responsibilityChoice('Ofrecerme como Submadera','Mi madriguera propuso a Ada como Madera y el kraal confirmó que yo la apoyaría como Submadera.','Submadera'),
   responsibilityChoice('Ceder el turno a otros castores','Cedí el turno y el kraal confirmó el reparto con otras dos personas. Me quedé a ayudar con la próxima actividad.',null,'Participar en la madriguera sin cargo.')
  ]);
 }
 if(chapter===1){
  if(year===1)return makeMeeting('Mi primera tarea en la Caza','Tu seisena ya tiene seisenero y subseisenero, elegidos en su Consejo. Durante esta Caza os repartís tareas puntuales.',[
   responsibilityChoice('Preparar las pistas','Ayudé a reunir las pistas y comprobé que no hubiera ninguna escondida fuera del claro.',null,'Tarea puntual de la Caza.'),
   responsibilityChoice('Cuidar el material de la Caza','Pedí a la subseisenera que me enseñara la lista de material. La revisamos juntos al volver.',null,'Tarea puntual de la Caza.')
  ]);
  const other=year===2?'Ada':'Leo';
  const ballot=draw===0?['cuatro votos frente a dos',true]:draw===1?['cuatro votos frente a dos',false]:['tres votos para cada candidatura',false];
  const result=ballot[1]?
   responsibilityChoice('Presentarme a seisenero','Mi seisena me eligió seisenero por '+ballot[0]+'. En el Consejo de Seiseneros me tocará representar los acuerdos de todos.','Seisenero'):
   responsibilityChoice('Presentarme a seisenero',draw===2?'Con '+ballot[0]+', el Consejo vuelve a conversar y acuerda que '+other+' coordine la seisena. Después me propusieron como subseisenero y el grupo lo confirmó.':'La seisena elige a '+other+' por '+ballot[0]+'. En otra votación me eligieron subseisenero para ayudarle.','Subseisenero');
  return makeMeeting('Elección en el Consejo de Seisena','La seisena elige a quien la representa y después decide quién le apoya. '+other+' ya se ha presentado. Puedes presentar tu candidatura o votar sin optar al cargo.',[
   result,
   responsibilityChoice('Ofrecerme como subseisenero','La seisena elige a '+other+' como seisenero y luego votó a favor de que yo le apoyara.','Subseisenero'),
   responsibilityChoice('Votar a '+other,'El Consejo elige a '+other+' y luego cubrió el puesto de subseisenero. Yo propuse una pista para la próxima Caza.',null,'Participar en la elección sin presentarte.')
  ]);
 }
 if(chapter===2||chapter===3){
  const patrol=chapter===2,group=patrol?'Patrulla':'Equipo',available=patrol?patrolRoles:pioneerRoles;
  const previous=state.history.filter(r=>r.chapter===chapter&&yearAt(r.turn)<year&&isCargoTurn(r.turn))
   .map(record=>entry(record).selected.role);
  const candidates=available[year-1].filter(role=>!previous.includes(role));
  return makeMeeting('Acuerdo en el Consejo de '+group,patrol?
   'Cada año la Patrulla revisa sus cargos y te anima a asumir una responsabilidad nueva. Propón un cargo de los que quedan por cubrir para acordarlo juntos.':
   'El Equipo necesita guía, subguía, secretaría y tesorería, además de las tareas que pida cada Descubierta. Propón un cargo para acordar el reparto en Consejo.',
   candidates.map(role=>responsibilityChoice('Proponer '+role,'Presenté mi propuesta y el Consejo confirmó el reparto. Quien llevaba el cargo antes me explicó qué acuerdos quedaban pendientes.',role)));
 }
 return makeMeeting('Acuerdo al preparar la Carta de Clan','El Clan organiza su curso y decide quién asumirá la coordinación anual. El resto del trabajo se reparte según los proyectos que habéis acordado.',[
  responsibilityChoice('Ofrecerme para coordinar el clan','Me ofrecí para coordinar el Clan y aceptaron mi propuesta. Anoté con el animador cuándo volveremos a revisar el reparto.','Coordinación del clan'),
  responsibilityChoice('Apoyar el proyecto sin coordinar','Acordamos que Inés coordinara el Clan. Yo me comprometí a una tarea del proyecto y apuntamos cuándo la revisaríamos.',null,'Colaborar en un proyecto con una tarea acordada.')
 ]);
}

function endOfYearMeeting(chapter,year,draw,cargoBadges){
 const backgrounds=roleEncounters[draw].scenes;
 const meeting=(title,prompt,choices)=>({title,prompt,scene:backgrounds[0],backdrops:choices.map((_,i)=>backgrounds[i%backgrounds.length]),choices});
 if(year===3)return meeting('Cierre de la ronda solar','Tu etapa acaba después de esta reunión. ¿Cómo quieres ayudar al grupo a preparar el relevo?',[
  responsibilityChoice('Explicar a quien sigue las tareas del grupo','Compartí lo que me había funcionado y dejé apuntado lo que aún quedaba por hacer.',null),
  responsibilityChoice('Escuchar las propuestas de los compañeros','Escuché a quienes seguirán el próximo año y les pregunté qué ayuda querían para el relevo.',null)
 ]);
 const nextYear=year+1;
 if(chapter===1){
  const badges=cargoBadges??issuedAwards(chapter).size;
  const votes=Math.min(5,[4,2,3][draw]+Math.min(3,Math.floor(badges/2)));
  const other=year===1?'Ada':'Leo';
  const candidate=votes>=4?
   responsibilityChoice('Presentarme a seisenero','Mi seisena me eligió seisenero con '+votes+' votos a favor. El próximo año representaré los acuerdos del grupo.','Seisenero'):
   responsibilityChoice('Presentarme a seisenero',votes===3?
    'La votación quedó en empate. Después de hablarlo, la seisena eligió a '+other+' y me pidió apoyar como subseisenero.':
    'La seisena eligió a '+other+'. Después acordamos que el próximo año yo le ayudaría como subseisenero.','Subseisenero');
  return meeting('Elección de seiseneros · Fin de ronda','La seisena elige sus cargos para el año '+nextYear+'. Las insignias que has conseguido respaldan tu candidatura. ¿Cómo quieres participar?',[
   candidate,responsibilityChoice('Ofrecerme como subseisenero','La seisena acordó que el próximo año yo ayudaría al seisenero.','Subseisenero'),
   responsibilityChoice('Participar solo en la votación','Voté y me comprometí a ayudar en las actividades del próximo año.',null)
  ]);
 }
 if(chapter===0){
  if(nextYear===2)return meeting('Reparto de tareas · Fin de ronda','El kraal prepara el reparto del próximo año con quienes ya conocen la Colonia. ¿Qué te apetece aportar a tu madriguera?',[
   responsibilityChoice('Aprender de Madera en la siguiente ronda','Me ofrecí a ayudar con el material y a fijarme en cómo se coordinaba mi madriguera.',null),
   responsibilityChoice('Ayudar a recibir a los castores nuevos','Me ofrecí para acompañar a quienes llegaran al comienzo de la próxima ronda.',null)
  ]);
  return meeting('Madera y Submadera · Fin de ronda','El kraal escucha a la madriguera antes de confirmar quién ayudará a coordinarla en tercer año. ¿Cuál sería tu propuesta?',[
   responsibilityChoice('Ofrecerme como Madera','El kraal confirmó que el próximo año seré Madera y que llevaré las propuestas de mi madriguera.','Madera'),
   responsibilityChoice('Ofrecerme como Submadera','Mi madriguera propuso que el próximo año ayudara a Madera. El kraal confirmó el reparto.','Submadera')
  ]);
 }
 if(chapter===2||chapter===3){
  const patrol=chapter===2,group=patrol?'Patrulla':'Equipo',table=patrol?patrolRoles:pioneerRoles;
  const held=state.history.filter(r=>r.chapter===chapter&&yearAt(r.turn)<year&&isCargoTurn(r.turn)).map(r=>entry(r).selected.role);
  const candidates=table[nextYear-1].filter(role=>!held.includes(role));
  return meeting('Consejo de '+group+' · Fin de ronda',(patrol?'La Patrulla':'El Equipo')+' reparte sus cargos para el año '+nextYear+'. ¿Con qué responsabilidad quieres contribuir?',candidates.map(role=>
   responsibilityChoice('Proponer '+role,'El Consejo aprobó mi propuesta para la próxima ronda. Antes de empezar, revisaré las tareas pendientes con quien lleva el cargo ahora.',role)));
 }
 return meeting('Reparto del Clan · Fin de ronda','El Clan acuerda quién asumirá la coordinación del próximo año. ¿Qué papel prefieres?',[
  responsibilityChoice('Ofrecerme para coordinar el Clan','El Clan acordó que el próximo año llevaré la coordinación y que revisaremos el reparto con el animador.','Coordinación del clan'),
  responsibilityChoice('Apoyar un proyecto del Clan','El Clan eligió a otra persona para la coordinación. Yo anoté la tarea en la que me comprometí a colaborar.',null)
 ]);
}
function isCargoTurn(turn){return typeof timeline[turn]==='string'&&timeline[turn].startsWith('cargo')}
