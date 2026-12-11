'use strict';

const places = [
 {name:'Porche', person:'Alma', branch:'Castores', color:'#df904e', description:'La nieve cubre los escalones. Junto al tablón queda el gancho vacío.'},
 {name:'Cocina', person:'Nico', branch:'Lobatos', color:'#edcf6c', description:'Huele a chocolate caliente. Hay un banco largo junto a la ventana.'},
 {name:'Sala de veladas', person:'Vera', branch:'Rangers', color:'#80b9df', description:'Alguien está ensayando detrás del telón. Las sillas ya están en círculo.'},
 {name:'Almacén', person:'Iris', branch:'Pioneros', color:'#d8776b', description:'Entre cajas de material hay un arcón, un tendedero y un montón de mantas.'}
];
const hidingPlaces = ['Cocina', 'Sala de veladas', 'Almacén'];
const motives = ['Ponerlo a secar', 'Preparar una sorpresa', 'Reparar una costura', 'Protegerlo del viento'];
const cases = [
 {who:1, where:2, why:0, reveal:'Nico vio que la punta goteaba y lo tendió en el almacén. ¡Todavía llega seco a la velada!',
  objects:['Del gancho al felpudo hay unas gotas. La punta del banderín debía de estar empapada.','Junto al banco hay una taza y el dibujo de un sol firmado por Nico.','El telón está doblado. Dentro solo hay dos marionetas de cartón.','En el tendedero hay una pinza con un hilo del mismo color que el banderín.'],
  witnesses:['Vi a Nico salir con un paño enrollado. Algo goteaba por debajo.','Cuando algo se moja, lo llevo donde podamos tenderlo. En la cocina siempre hay vapor.','Desde la puerta vi a Nico entrar en el almacén con las manos ocupadas.','Dejé libre un trozo de cuerda. Oí a alguien decir: «Aquí se seca antes».']},
 {who:2, where:1, why:1, reveal:'Vera lo escondió detrás del telón para levantarlo en mitad de la actuación. El secreto ha durado casi hasta el estreno.',
  objects:['Hay una estrella de papel prendida en el gancho del banderín.','Sobre el banco queda una lista: chocolate, vasos y servilletas.','En el guion, firmado por Vera, pone: «Al tercer aplauso, sube el telón». Queda un hueco triangular detrás.','El arcón solo guarda ropa de abrigo. El tendedero está vacío.'],
  witnesses:['Vi a Vera colocar una estrella en el banderín antes de descolgarlo.','Vera nos pidió que nadie mirara detrás del telón hasta el tercer aplauso.','Quiero que la última escena sea una sorpresa para todas las ramas.','Yo le di a Vera las estrellas de papel. Las pidió para el número de la velada.']},
 {who:3, where:0, why:2, reveal:'Iris se llevó el banderín a la cocina para coser la punta con buena luz. Lo dejó sobre el banco mientras buscaba otra aguja.',
  objects:['En el gancho ha quedado un hilo grueso que coincide con la costura del borde.','Sobre el banco hay un costurero abierto y una punta triangular que asoma debajo de un paño.','En la sala hay rollos de cinta adhesiva. Ninguno tiene hilos pegados.','Junto a las mantas hay un carrete del color del borde, con una etiqueta que dice «Iris».'],
  witnesses:['Iris me preguntó si había visto descosida la punta del banderín.','Iris me pidió el banco de la ventana porque aquí entra más luz. Traía una aguja.','Vi a Iris llevarse el costurero y salir hacia la cocina.','La aguja se me quedó pequeña. Estoy buscando otra para terminar el borde.']},
 {who:0, where:2, why:3, reveal:'Alma vio que el viento casi arrancaba el banderín y lo guardó en el arcón del almacén. Puso una piña encima para acordarse.',
  objects:['El gancho está torcido y el viento hace golpear el cartel contra la pared.','Desde la ventana se ve el sendero al almacén y unas pisadas pequeñas.','El plano de la velada tiene un sitio para colocar el banderín cuando lo traigan.','Sobre el arcón hay una piña y un papel con una letra A y un dibujo del porche.'],
  witnesses:['El cartel casi sale volando. Busqué un sitio con tapa para que no pasara lo mismo con otra cosa.','Vi a Alma cruzar hacia el almacén. Sujetaba muy fuerte algo enrollado.','Alma preguntó si podía dejar algo a cubierto hasta que parase el viento.','Cuando entré, Alma acababa de cerrar el arcón. Dijo que la piña era para acordarse.']}
,
 {who:1, where:1, why:2, reveal:'Nico encontró rota la presilla y la cosió en la sala de veladas. Necesitaba una silla alta para sujetar la tela.',
  objects:['Del gancho cuelga un trozo de cordón con el extremo deshilachado.','En el banco hay un carrete prestado. El papel que lo envuelve dice «Para Nico».','En la primera silla hay una aguja enhebrada y una tela triangular doblada.','Falta un carrete del cajón de costura. Todavía está el cartel de préstamo.'],
  witnesses:['Nico dijo que el gancho aún servía, pero que la presilla se había partido.','Buscaba una silla alta para mantener estirada la tela mientras cosía.','Nico vino con algo doblado y pidió que no moviera la primera silla.','Le presté un carrete a Nico. Lo vi salir hacia la sala de veladas.']},
 {who:3, where:0, why:0, reveal:'Iris encontró el banderín cubierto de nieve. Lo dejó extendido sobre el banco de la cocina para secarlo.',
  objects:['En el alféizar queda el dibujo de un triángulo en la nieve húmeda.','Sobre el banco hay una toalla extendida y un extremo de tela húmeda que sobresale.','El programa de la velada indica que usarán marionetas. No aparece el banderín.','Entre las mantas hay un hueco con una etiqueta que dice «Toallas limpias».'],
  witnesses:['Vi a Iris sacudir un montón de nieve de un trozo de tela triangular.','Iris me preguntó si podía extender algo sobre el banco para que se secara.','Vi a Iris pasar de largo hacia la cocina con una toalla.','Necesitaba una toalla porque la nieve había empapado la tela.']}
];
const el = id => document.getElementById(id);
const key = 'scoutgames-refugio-v1';
function newCase(previous) {
 const all=cases.map((_,index)=>index);
 const solved=previous?.solvedCases??[];
 const unseen=all.filter(index=>!solved.includes(index));
 const choices=unseen.length?unseen:all.filter(index=>index!==previous?.caseId);
 return {caseId:choices[Math.floor(Math.random()*choices.length)],place:0,notes:[],hints:0,solved:false,solvedCases:solved,attempts:0};
}
function load() {
 try {
  const saved = JSON.parse(localStorage.getItem(key));
  if(saved&&cases[saved.caseId]&&places[saved.place]&&Array.isArray(saved.notes)){
   return {solvedCases:saved.solved?[saved.caseId]:[],attempts:0,...saved};
  }
 } catch {}
 return newCase();
}
let state = load();
function save() {
 try { localStorage.setItem(key, JSON.stringify(state)); } catch {}
}
function evidence(id) {
 const mystery = cases[state.caseId];
 return id % 2 ? mystery.witnesses[Math.floor(id / 2)] : mystery.objects[id / 2];
}
function collect(type) {
 const id = state.place * 2 + type;
 if (!state.notes.includes(id)) {
  state.notes.push(id);
  save();
  renderNotes();
 }
 el('clue').textContent = evidence(id);
}
function renderNotes() {
 el('count').textContent = state.notes.length + ' de ' + places.length * 2 + ' pistas encontradas';
 el('notes').replaceChildren(...state.notes.map(id => {
  const item = document.createElement('li');
  const label = document.createElement('strong');
  const place = places[Math.floor(id / 2)];
  label.textContent = id % 2 ? place.person + ' · ' + place.branch : place.name;
  item.append(label, evidence(id));
  return item;
 }));
 el('caseProgress').textContent='Archivo · '+state.solvedCases.length+' de '+cases.length+' casos resueltos';
 el('deduce').textContent = state.solved ? 'Ver solución' : 'Resolver el misterio';
 el('hint').disabled = state.solved;
}
const nav = places.map((place, index) => {
 const button = document.createElement('button');
 button.textContent = place.name;
 button.onclick = () => { state.place = index; save(); renderScene(); };
 el('places').append(button);
 return button;
});
function renderScene() {
 const place = places[state.place];
 nav.forEach((button, index) => index === state.place ? button.setAttribute('aria-current', 'location') : button.removeAttribute('aria-current'));
 el('sceneTitle').textContent = place.name;
 el('sceneText').textContent = place.description;
 el('talk').textContent = 'Hablar con ' + place.person;
 el('clue').textContent = '';
 draw(state.place);
}
function renderHint() {
 const hints = ['Las huellas y los hilos cuentan cosas distintas. Empieza por examinar el porche.', 'Busca a alguien que haya visto a otra persona con algo en las manos. Luego examina el lugar que menciona.', 'Relee lo que cada persona dijo que quería hacer y busca un objeto que confirme su historia.'];
 el('hintText').textContent = state.hints ? hints[(state.hints - 1) % hints.length] : '';
}
function fillSelect(id, labels) {
 el(id).append(...['Elige una opción', ...labels].map((label, index) => {
  const option = document.createElement('option');
  option.textContent = label;
  option.value = index ? String(index - 1) : '';
  return option;
 }));
}
fillSelect('who', places.map(place => place.person + ' · ' + place.branch));
fillSelect('where', hidingPlaces);
fillSelect('why', motives);
el('inspect').onclick = () => collect(0);
el('talk').onclick = () => collect(1);
el('hint').onclick = () => { state.hints++; save(); renderHint(); };
el('deduce').onclick = () => {
 renderAnswer();
 el('answer').showModal();
};
el('close').onclick = () => el('answer').close();
el('restart').onclick = () => {
 state = newCase(state);
 save();
 el('guess').reset();
 el('answer').close();
 renderScene();
 renderNotes();
 renderHint();
 nav[0].focus();
};
function renderAnswer() {
 el('guess').hidden = state.solved;
 el('restart').hidden = !state.solved;
 el('feedback').textContent = state.solved ? cases[state.caseId].reveal+(state.attempts?' Resuelto en '+state.attempts+(state.attempts===1?' intento.':' intentos.'):'') : '';
}
function matchGuess(who, where, why) {
 const mystery = cases[state.caseId];
 return Number(who === mystery.who) + Number(where === mystery.where) + Number(why === mystery.why);
}
el('guess').onsubmit = event => {
 event.preventDefault();
 state.attempts++;
 save();
 const correct = matchGuess(Number(el('who').value), Number(el('where').value), Number(el('why').value));
 if (correct !== 3) {
  el('feedback').textContent = 'Coinciden ' + correct + ' de 3 respuestas. Puedes revisar tu cuaderno y volver a intentarlo.';
  return;
 }
 state.solved = true;
 if(!state.solvedCases.includes(state.caseId))state.solvedCases.push(state.caseId);
 save();
 renderNotes();
 renderAnswer();
 el('restart').focus();
};

function draw(index) {
 const ctx = el('scene').getContext('2d');
 if (!ctx) return;
 const rect = (x,y,w,h,color) => { ctx.fillStyle = color; ctx.fillRect(x,y,w,h); };
 const window = (x,y) => {
  rect(x-3,y-3,60,48,'#292a30');rect(x,y,54,42,'#405673');
  rect(x+35,y+6,10,9,'#ffdea6');rect(x,y+30,54,12,'#bfd3e5');
  for (let i=0;i<8;i++) rect(x+(i*17)%51,y+(i*9)%33,2,2,'#d7e8ec');
  rect(x+25,y,4,42,'#8f634e');rect(x,y+19,54,3,'#8f634e');
 };
 const tree = (x,y) => {
  rect(x-2,y-10,4,10,'#4e4b54');
  for (let i=1;i<=5;i++) {
   rect(x-i*3,y-40+i*6,i*6,7,'#2d4b53');
   rect(x-i*3,y-40+i*6,i*4,2,'#cbdbe3');
  }
 };
 if (!index) {
  rect(0,0,320,144,'#344861');rect(0,94,320,50,'#c1d5e0');
  rect(46,19,16,14,'#ffe7b5');
  for (let i=0;i<46;i++) rect((i*71)%320,(i*31)%144,2,1,'#e1eef2');
  [14,35,78,101,289,309].forEach((x,i)=>tree(x,100+i%3*8));
  rect(106,45,177,71,'#61463b');rect(99,38,191,9,'#372e32');rect(100,36,190,4,'#e2edf0');
  for (let y=51;y<110;y+=7) rect(107,y,175,2,'#8f614a');
  rect(188,63,38,53,'#392d2b');window(116,56);
  rect(104,113,184,6,'#805f54');rect(98,119,197,6,'#a97b62');
  rect(243,55,26,17,'#e0b07a');rect(248,60,16,2,'#513a32');rect(255,77,5,4,'#ecc291');
 } else {
  rect(0,0,320,144,'#855c48');rect(0,0,320,20,'#513b36');rect(0,100,320,44,'#4f3d37');
  for (let y=23;y<98;y+=9) rect(0,y,320,2,'#684a40');
  for (let y=104;y<144;y+=8) rect(0,y,320,2,'#785646');
  window(27,37);
  if (index===1) {
   rect(105,73,170,9,'#cd995d');rect(109,82,160,29,'#533a32');
   for (let x=116;x<260;x+=35) {rect(x,85,29,21,'#aa7756');rect(x+5,91,5,3,'#ffe1ad');}
   rect(166,60,14,13,'#734354');rect(180,63,4,6,'#eeb6a1');rect(198,69,34,4,'#e9bd7a');
  }
  if (index===2) {
   rect(99,26,181,70,'#3f2a40');rect(96,26,28,69,'#a45168');rect(253,26,28,69,'#a45168');
   for(let x=129;x<250;x+=9) rect(x,29,3,65,'#53405a');
   rect(94,23,190,6,'#e9ae69');rect(93,96,193,10,'#b77954');
   [133,169,215].forEach(x=>{rect(x,112,19,7,'#aa7557');rect(x+1,119,3,10,'#342b30');rect(x+15,119,3,10,'#342b30');});
  }
  if (index===3) {
   rect(103,46,177,6,'#e0a46d');rect(103,76,177,6,'#e0a46d');
   [115,157,200,234].forEach((x,i)=>{rect(x,30+i%2*4,24,16-i%2*4,'#b68a62');rect(x+8,35,8,4,'#f1cb8d');});
   rect(175,89,80,10,'#c79557');rect(175,99,80,23,'#916545');rect(210,98,10,7,'#f0bb70');
   rect(120,58,140,2,'#ded1a6');
  }
 }
 const x = index ? 81 : 170, y = 93;
 rect(x-6,y+25,28,4,'#272e37');rect(x,y,14,12,'#3a292c');rect(x+2,y+4,11,8,'#e5af7e');
 rect(x+9,y+6,2,2,'#3a292c');rect(x-2,y+12,18,11,places[index].color);
 rect(x+2,y+12,10,2,'#7b4151');rect(x+4,y+14,6,2,'#7b4151');rect(x+6,y+16,2,2,'#ffe083');
 rect(x,y+23,4,5,'#342d31');rect(x+10,y+23,4,5,'#342d31');
}
save();
renderScene();
renderNotes();
renderHint();
