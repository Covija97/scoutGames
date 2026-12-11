let viewedChapter=-1;
function renderStats(color){
 const stats=playerStats(),values=traitKeys.map(key=>stats[key]);
 const statLimit=statLimitsByBranch[state.chapter];
 el('statValues').replaceChildren(...traitKeys.map(key=>{
  const row=make('li',traits[key]);row.append(make('strong',stats[key]+' / '+statLimit));return row;
 }));
 const canvas=el('statsChart'),chart=canvas.getContext('2d');
 canvas.setAttribute('aria-label',traitKeys.map(key=>traits[key]+': '+stats[key]+' de '+statLimit).join(', ')+'. Las estadísticas pueden abrir opciones en las actividades.');
 if(!chart)return;
 chart.clearRect(0,0,canvas.width,canvas.height);
 const center=[77,58],tips=[[77,8],[130,96],[24,96]];
 const at=(tip,ratio)=>[center[0]+(tip[0]-center[0])*ratio,center[1]+(tip[1]-center[1])*ratio];
 const trace=points=>{
  chart.beginPath();points.forEach(([x,y],i)=>i?chart.lineTo(x,y):chart.moveTo(x,y));chart.closePath();
 };
 chart.strokeStyle='#4a6651';chart.lineWidth=1;
 for(const ratio of [.33,.67,1]){trace(tips.map(tip=>at(tip,ratio)));chart.stroke()}
 for(const tip of tips){chart.beginPath();chart.moveTo(...center);chart.lineTo(...at(tip,1));chart.stroke()}
 const polygon=tips.map((tip,i)=>at(tip,Math.min(1,values[i]/statLimit)));
 trace(polygon);chart.globalAlpha=.35;chart.fillStyle=color;chart.fill();chart.globalAlpha=1;
 chart.lineWidth=2;chart.strokeStyle=color;chart.stroke();
 const marks=['#e598a1','#9dcc96','#f0c27b'];
 polygon.forEach(([x,y],i)=>{chart.fillStyle=marks[i];chart.fillRect(Math.round(x)-2,Math.round(y)-2,4,4)});
}
function renderAchievements(){
 const unlocked=chapters.map((_,index)=>issuedAwards(index));
 const ledgers=chapters.map((_,index)=>progressLedger(index));
 const pending=chapters.map((_,index)=>new Set(pendingAwards(index)));
 const panel=el('tokens');
 const previousOpen=new Map(Array.from(panel.children,group=>[group.dataset.branch,group.open]));
 panel.replaceChildren(...chapters.map((branch,index)=>{
  const group=make('details','','achievement-group');
  group.dataset.branch=branch.name;
  group.style.setProperty('--branch-color',branch.shirt);
  group.open=index===state.chapter&&viewedChapter!==state.chapter?true:previousOpen.get(branch.name)??false;
  const symbols=branch.moments.flatMap(event=>[event.symbol,...event.choices.map(option=>option.symbol)]).filter(Boolean);
  if(index===1)symbols.push('Pelaje Marrón','Colmillo de Akela','Pelaje Gris');
  if(index===3)symbols.push('Promesa Scout');
  const achieved=unlocked[index];
  const summary=make('summary',branch.name+' ');
  summary.append(make('span',achieved.size+' / '+symbols.length));
  const list=make('ul','','tokens');
  for(const name of symbols){
   const earned=achieved.has(name),item=make('li','',earned?'':'locked');
   const label=make('span',name,'achievement-name');
   if(!earned){
    const {goals,totals}=ledgers[index],goal=goals.get(name);
    const earlierGoal=goal&&index===state.chapter&&goal.year<yearAt(state.turn);
    label.append(make('small',pending[index].has(name)?'Lista para la próxima entrega':earlierGoal?'Puedes retomarlo este año':goal?(totals[goal.trait]<2?traits[goal.trait]+' · '+totals[goal.trait]+'/2 acciones':'Falta una acción de '+traits[goal.trait].toLowerCase()):'Por conseguir'));
   }
   item.style.setProperty('--token',branch.shirt);
   item.append(badgeArt(name,branch.shirt),label);list.append(item);
  }
  group.append(summary,list);return group;
 }));
 viewedChapter=state.chapter;
}
function renderCampCalendar(chapter,year,turn){
 const calendar=el('campCalendar');
 calendar.hidden=turn===responsibilityTurn;
 if(calendar.hidden)return;
 const visited=new Set(state.history.filter(record=>record.chapter===chapter).map(record=>record.turn));
 calendar.replaceChildren(...seasons.map((name,index)=>{
  const [day,ceremony,night]=campPair(year,index);
  const active=turn===day||turn===night||turn===ceremony||
   (index===0&&turn===branchPromiseTurn)||(index===2&&(turn===definitivePromiseTurn||turn===8));
  const phase=visited.has(ceremony)?'Completado':active||visited.has(day)?'En marcha':'Pendiente';
  const item=make('li','');
  if(active)item.setAttribute('aria-current','true');
  item.append(make('strong',name[0].toUpperCase()+name.slice(1)),make('small',phase));return item;
 }));
}
function renderCurrentProgress(chapter,year,isResponsible){
 const panel=el('currentProgress');
 panel.hidden=isResponsible;
 if(panel.hidden)return;
 const {totals,goals}=progressLedger(chapter);
 const active=[...goals].filter(([,goal])=>goal.earnedAt===null&&goal.year===year);
 const ready=pendingAwards(chapter);
 panel.hidden=active.length===0&&ready.length===0;
 if(panel.hidden)return;
 const pieces=[];
 if(active.length)pieces.push(active.length+(active.length===1?' activo':' activos'));
 if(ready.length)pieces.push(ready.length+' por entregar');
 el('progressSummary').textContent='Progresos de la rama · '+pieces.join(' · ');
 el('progressTasks').replaceChildren(...active.map(([label,goal])=>{
  const missing=Math.max(1,2-totals[goal.trait]);
  return make('li',label+' · '+missing+(missing===1?' acción de ':' acciones de ')+traits[goal.trait].toLowerCase());
 }),...ready.map(label=>make('li',label+' · Listo para la próxima entrega')));
}
function render(focus=false){
 if(state.phase==='choose'&&isExtraProgress(state.turn)&&!trainingPlan(state.chapter,yearAt(state.turn)).available.length){
  state.turn=nextTurn();state.order=[];
 }
 const branch=chapters[state.chapter],year=yearAt(state.turn);
 const isTransfer=timeline[state.turn]==='transition';
 const welcome=isTransfer?welcomeGroups[state.chapter]:null;
 const welcomeColor=chapters[state.chapter+1]?.shirt||responsibleShirt;
 const isResponsible=state.turn===responsibilityTurn;
 const points=friendshipPoints();
 const recent=state.phase==='result'?entry(state.history.at(-1)):null;
 const event=recent?.event||getEvent(state.chapter,state.turn);
 const finalChoice=isResponsible&&state.phase==='end'?state.history.at(-1):null;
 const scene=recent||finalChoice?event.backdrops[(recent||finalChoice).index]||event.scene:event.scene;
 const camp=event.camp||isTransfer||scene==='camp'||scene==='night'&&(event.scene==='camp'||event.backdrops.includes('camp'))?
  {...campThemes[state.chapter],season:isTransfer?'verano':event.camp?.season,ceremony:isTransfer,privateCeremony:Boolean(event.camp?.ceremony||event.camp?.promise),
   guests:chapters.map((_,index)=>index).filter(index=>index!==state.chapter)}:null;
 const sceneName=isTransfer?'Campamento de verano · '+sceneNames[scene]:
  event.camp?'Campamento de '+camp.season+(event.camp.ceremony?' · Entrega':event.camp.promise?' · Compromiso':scene==='night'?' · Velada':''):
  camp?'Zona de acampada'+(scene==='night'?' · Velada':''):sceneNames[scene];
 const position=scoutPosition(state.chapter,state.turn);
 const available=activeFriends(state.chapter,state.turn);
 const roleRecord=state.history.findLast(record=>record.chapter===state.chapter&&isCargoTurn(record.turn)&&yearAt(record.turn)+(record.legacyTerm?0:1)===year);
 const role=roleRecord?entry(roleRecord):null;
 const pennantRoles=['Madera','Seisenero','Guía de patrulla','Guía de equipo','Coordinación del clan'];
 const showPennant=!isResponsible&&!isTransfer&&role?.selected.role===pennantRoles[state.chapter];
 const companionPennant=!isResponsible&&!isTransfer&&!showPennant;
 if(state.phase==='choose'&&(!state.order.length||event.social&&state.order.some(id=>!available.includes(id)))){
  const stats=playerStats();
  state.order=event.social?friendsAtEncounter(state.chapter,state.turn):event.training?shuffle(trainingPlan(state.chapter,year).available):
   shuffle(event.choices.flatMap((option,i)=>option.requires&&stats[option.requires.trait]<option.requires.min?[]:[i]));
  save();
 }
 document.documentElement.style.setProperty('--accent',branch.shirt);
 el('route').replaceChildren(...chapters.map((item,index)=>{
  const li=make('li',item.name);li.style.setProperty('--shirt',item.shirt);
  if(index===state.chapter)li.setAttribute('aria-current','step');
  li.append(make('small',index<state.chapter||isResponsible?'3 / 3 años':index===state.chapter?'Año '+year+' / 3':'3 años'));
  return li;
 }));
 el('place').textContent=sceneName;
 const welcomeLabel=el('welcome');welcomeLabel.hidden=!welcome;
 if(welcome){
  const swatch=make('span','','welcome-color');swatch.style.setProperty('--welcome-color',welcomeColor);swatch.setAttribute('aria-hidden','true');
  welcomeLabel.replaceChildren(swatch,make('span',welcome.name+' te recibe'));
 }else welcomeLabel.replaceChildren();
 const visitors=el('campVisitors');visitors.hidden=!camp;
 if(camp)visitors.textContent=camp.privateCeremony?'Ceremonia de '+unitCeremonies[state.chapter].unit:'Participan las cinco ramas';
 else visitors.textContent='';
 el('art').setAttribute('aria-label',sceneName+(camp?(camp.privateCeremony?' durante la ceremonia de '+unitCeremonies[state.chapter].unit:' con las cinco ramas scout'):'')+' en pixel art. Un triángulo dorado señala a tu personaje. '+(isResponsible?'durante tu primer día en el kraal':'con tu scout vestido de '+(welcome?(chapters[state.chapter+1]?.name||'responsable'):branch.name)+(showPennant?' junto al banderín triangular de la rama':companionPennant?', con un compañero que lleva el banderín':'')+(welcome?', con '+welcome.name.toLowerCase()+' esperando para recibirle'+(state.chapter===chapters.length-1?' sin banderín':' con los banderines de las dos ramas'):'')));
 el('chapter').textContent=isResponsible?'PASO A RESPONSABLE':branch.name.toUpperCase()+' · '+(isTransfer?'PASO DE RAMA':'AÑO '+year+' DE 3');
 el('yearMeter').replaceChildren(...[1,2,3].map(value=>make('span','',value<=year?'filled':'')));
 renderCampCalendar(state.chapter,year,state.turn);
 renderCurrentProgress(state.chapter,year,isResponsible);
 el('role').textContent=isResponsible?(recent?.selected.role||(finalChoice?entry(finalChoice).selected.role:'En transición al kraal')):role?role.selected.role||'Sin cargo':'Por acordar';
 el('age').textContent=(isResponsible?21:5+state.chapter*3+year)+' años';
 el('player').textContent=state.profile.name;
 el('heading').textContent=event.title;
 const ready=event.camp?.ceremony&&state.phase==='choose'?pendingAwards(state.chapter):[];
 const plan=event.training&&state.phase==='choose'?trainingPlan(state.chapter,year):null;
 el('prompt').textContent=event.prompt+(ready.length?' Tienes '+ready.length+(ready.length===1?' insignia lista para recibir.':' insignias listas para recibir.'):'')+(plan?' Progresos de este año: '+plan.started+' de '+plan.limit+'.':'');
 const options=el('options');options.replaceChildren();
 if(state.phase==='choose'){
  state.order.forEach(index=>{
   const option=event.choices[index];
   const control=button(branchWording(option.label,state.chapter),'choice',()=>decide(index));
   control.append(make('small',event.training?'Objetivo de '+traits[option.trait].toLowerCase()+' · 2 acciones':option.detail||(event.social?friendStage(option.friend,position).age+' años · '+friendshipLevel(points[option.friend]):traits[option.trait])));
   if(option.requires)control.append(make('small','Disponible por '+traits[option.requires.trait].toLowerCase()+'.'));
   if(option.helper!==undefined)control.append(make('small','Ayuda de tu mejor amistad. Cuenta como dos acciones para tu objetivo.'));
   options.append(control);
  });
  if(isExtraProgress(state.turn)){
   options.append(button('Seguir sin empezar otro progreso','secondary',()=>{
    state.turn=nextTurn(true);state.order=[];render(true);
   }));
  }
 }else if(recent){
  const symbol=symbolFor(event,recent.selected);
  const box=make('div','','result');box.append(make('p',memoryVoice(state.chapter,state.turn,recent.selected)));
  const {goals}=progressLedger(state.chapter);
  if(event.training)box.append(make('p','Empecé el objetivo '+recent.selected.symbol+'. Lo completaré al practicar '+traits[recent.selected.trait].toLowerCase()+' en mis próximas actividades.'));
  const record=state.history.at(-1),awards=record.awards||[];
  const newProgress=[...goals.values()].some(goal=>goal.earnedAt===state.turn);
  if(!awards.length&&(record.queued?.length||newProgress)&&!record.legacyGrant)
   box.append(make('p','Tengo un progreso listo para la próxima entrega de insignias.'));
  if(isCargoTurn(state.turn)&&recent.selected.role)box.append(make('strong',recent.selected.role));
  const awarded=record.legacyGrant?[symbol,event.bonus].filter(Boolean):awards;
  for(const name of awarded){
   const badge=make('div','','result-badge');badge.append(badgeArt(name,branch.shirt),make('strong',name));
   box.append(badge);
  }
  const meaning=recent.selected.meaning||event.meaning;
  if(symbol&&awarded.includes(symbol)&&meaning)box.append(make('p',meaning));
  if(recent.selected.friend!==undefined){
   const friend=recent.selected.friend;
   box.append(make('p',friendName(friend)+' · '+friendshipLevel(points[friend]),'friend-update'));
   const milestone={1:'Ahora ya os conocéis.',2:'Acordáis volver a buscaros en la próxima actividad.',4:'Sabéis que podéis contar el uno con el otro.',7:'Decidís mantener el contacto aunque cambiéis de rama.'}[points[friend]];
   if(milestone)box.append(make('p',milestone));
  }
  const following=nextTurn();
  let label='Continuar';
  if(following===responsibilityTurn)label='Dar el paso a responsable';
  else if(following===definitivePromiseTurn)label='Ir a la Promesa Scout';
  else if(following===branchPromiseTurn)label='Ir al compromiso de la rama';
  else if(campCalendar.has(following)){
   const nextCamp=campCalendar.get(following);
   label=nextCamp.night?'Ir a la velada':nextCamp.ceremony?'Ir a la entrega de insignias':'Ir al campamento de '+nextCamp.season;
  }
  else if(following===undefined)label=isResponsible?'Terminar mi historia':'Entrar en '+chapters[state.chapter+1].name;
  else if(timeline[following]==='transition')label='Ir al paso de rama';
  else if(yearAt(following)>year)label='Empezar el año '+(year+1);
  else if(isExtraProgress(following))label='Explorar otro progreso';
  const actions=make('div','','story-actions');
  actions.append(button(label,'primary',advance),button('Leer mi diario','secondary',openJournal));
  options.append(box,actions);
 }else{
  renderEnding(options,entry(finalChoice).selected,points);
 }
 renderAchievements();
 renderStats(branch.shirt);
 const closestFriend=bestFriend();
 const met=friends.map((friend,index)=>({friend,index})).filter(({index})=>points[index]>0).sort((a,b)=>points[b.index]-points[a.index]);
 const changes=[];
 if([0,3,6].includes(state.turn)&&position>0){
  const joined=met.filter(({index})=>available.includes(index)&&friendStage(index,position-1).chapter!==state.chapter);
  const left=met.filter(({index})=>friendStage(index,position).chapter>state.chapter&&friendStage(index,position-1).chapter===state.chapter);
  if(joined.length)changes.push('Entran en tu rama: '+joined.map(({index})=>friendName(index)).join(', ')+'.');
  if(left.length)changes.push('Pasan de rama: '+left.map(({index})=>friendName(index)).join(', ')+'.');
 }
 const changeNotice=el('friendChanges');changeNotice.hidden=changes.length===0;changeNotice.textContent=changes.join(' ');
 el('friends').replaceChildren(...met.map(({friend:{color},index})=>{
  const name=friendName(index),stage=friendStage(index,position),sameBranch=!isResponsible&&stage.chapter===state.chapter;
  const branch=chapters[stage.chapter];
  const where=sameBranch?(stage.year===1?'Entra en tu rama este año':stage.year===3?'Último año en tu rama':'En tu rama'):
   branch?branch.name+' · Año '+stage.year:stage.chapter<0?'Aún no ha entrado al grupo':'Terminó Rutas';
  const card=make('div','',sameBranch?'friend':'friend is-away');card.style.setProperty('--friend',color);
  const meter=document.createElement('meter');meter.max=7;meter.value=Math.min(points[index],7);meter.setAttribute('aria-label','Progreso de amistad con '+name);
  card.append(make('strong',name),make('small',stage.age+' años · '+where,'friend-age'),make('small',index===closestFriend?'Mi mejor amistad':friendshipLevel(points[index])),meter);return card;
 }));
 if(!met.length)el('friends').append(make('p','Aquí aparecerán las personas que conozcas en las actividades.'));

 const byExperience=available.slice().sort((a,b)=>friendStage(b,position).year-friendStage(a,position).year||a-b);
 const leader=byExperience[0],newcomer=byExperience.at(-1);
 const preferred=event.social?(recent?[recent.selected.friend]:state.order).filter(id=>available.includes(id)):available.slice().sort((a,b)=>points[b]-points[a]);
 const companions=isResponsible?[{id:0,scarf:true},{id:1,scarf:false},{id:2,scarf:false}]:
  [...new Set([leader,newcomer,...preferred])].slice(0,3).map(id=>({
   id,scarf:state.chapter===0?id!==newcomer&&friendStage(id,position).year>1:id===leader||id!==newcomer&&friendStage(id,position).year>1
  }));
 draw(branch,scene,year,isResponsible,showPennant,companions,isTransfer&&recent?recent.index:null,welcome,welcomeColor,camp,companionPennant);
 if(focus)el('heading').focus();
}

const voiceWords=[
 [['recorrido alternativo','otro camino'],['material común','cosas de todos'],['la próxima ronda','el próximo año'],
  ['organizar los turnos','repartir los turnos'],['organizar','ordenar'],['coordinar','organizar'],['reservar','guardar'],
  ['espacio resguardado','lugar donde no entra el viento'],['distribuir','repartir'],['material','equipo'],
  ['actividades','juegos'],['itinerario','camino'],['observé','miré'],['propuesta','idea']],
 [['reorganizar','ordenar de nuevo'],['itinerario','camino'],['distribuir','repartir'],['registrar','apuntar'],['propuesta','idea']],
 [['itinerario','ruta'],['registré','anoté'],['posteriormente','después']],
 [['arreglarlo todo','repartir el trabajo']],
 []
];
const diaryVoices=[
 {cuidado:['¡Me hizo ilusión ayudar!','Me gustó hacerlo con alguien al lado.','¡Qué bien que pudiéramos jugar juntos!'],
  equipo:['¡Nos salió entre todos!','¡Me dieron ganas de repetir!','Lo mejor fue hacerlo con los demás.'],
  iniciativa:['¡Me atreví a probarlo!','¡Quiero enseñárselo a mi madriguera!','¡Ya sé qué probar la próxima vez!']},
 {cuidado:['Me quedé con ganas de volver a ayudar.','Me gustó que todos pudieran participar.','Me alegró ver a la Manada unida.'],
  equipo:['¡La seisena se puso manos a la obra!','Me llevé un buen recuerdo del grupo.','¡Qué bien salió cuando nos juntamos!'],
  iniciativa:['Me sorprendió lo que descubrí.','La próxima Caza quiero probar otra idea.','¡No sabía que podía hacerlo así!']},
 {cuidado:['Me fijé más en cómo iba mi Patrulla.','Aprendí que vale la pena preguntar antes de seguir.','Me quedé pensando en cómo acompañar mejor.'],
  equipo:['Mi Patrulla y yo encontramos la manera de seguir.','Nos llevamos esa idea para la próxima Aventura.','Me tocó aprender a compartir las decisiones.'],
  iniciativa:['Me dieron ganas de mejorar el plan para la próxima salida.','Apunté qué repetiría y qué cambiaría.','Quiero seguir probando por mi cuenta.']},
 {cuidado:['Quiero tenerlo en cuenta en la próxima Descubierta.','Me interesa seguir escuchando antes de decidir.','Pensé en quién podría sentirse fuera si no le preguntamos.'],
  equipo:['Veo mejor qué puede aportar cada persona al Equipo.','Aprendí a sostener un acuerdo cuando el plan cambia.','Quiero revisar con mi Equipo qué funciona y por qué.'],
  iniciativa:['Anoté qué quiero mejorar la próxima vez.','Todavía hay cosas que quiero investigar.','Quiero compartir lo aprendido con el Equipo.']},
 {cuidado:['Me hizo pensar cómo acompaño a otras personas.','Me llevo una pregunta para revisar con el Clan.','Quiero volver a comprobar qué necesita el entorno.'],
  equipo:['Quiero sostener ese compromiso después de esta etapa.','El siguiente paso será revisar cómo seguimos acompañando el proyecto.','Me llevo una forma de trabajar con otras personas.'],
  iniciativa:['Lo apunté para revisarlo en mi Proyecto Personal de Vida.','Quiero poner a prueba esta idea y revisar sus resultados.','Pensé qué de esto me servirá cuando deje el Clan.']}
];
function branchWording(text,chapter){
 return voiceWords[chapter].reduce((sentence,[before,after])=>sentence.replaceAll(before,after),text);
}
function memoryVoice(chapter,turn,selected){
 const memory=branchWording(selected.outcome,chapter);
 if(turn===responsibilityTurn)return memory;
 const endings=diaryVoices[chapter][selected.trait];
 const add=chapter===0||chapter===1&&turn%3!==0||chapter>1&&turn%4===0;
 return add&&endings?memory+' '+endings[(turn+yearAt(turn))%endings.length]:memory;
}
function renderEnding(options,adult,points){
 const stats=playerStats(),bestScore=Math.max(...Object.values(stats));
 const themes=traitKeys.filter(key=>stats[key]===bestScore).map(key=>traits[key].toLowerCase());
 el('heading').textContent='La historia de '+state.profile.name;
 el('prompt').textContent='He recorrido las cinco ramas. En mi camino destaqué por '+themes.join(' y ')+'. Ahora empiezo como '+adult.role.toLowerCase()+'.';
 const project=state.history.find(record=>record.chapter===4&&record.turn===progressTurn);
 const closeFriend=bestFriend(),met=points.filter(points=>points>0).length;
 const awardCount=chapters.reduce((sum,_,index)=>sum+issuedAwards(index).size,0);
 const completedCamps=chapters.reduce((sum,_,index)=>{
  const visited=new Set(state.history.filter(record=>record.chapter===index).map(record=>record.turn));
  return sum+campYears.reduce((total,row,year)=>total+row.filter((day,season)=>{
   const [,ceremony,night]=campPair(year+1,season);
   return visited.has(ceremony)||visited.has(day)&&visited.has(night);
  }).length,0);
 },0);
 const rows=[
  ['Insignias y logros',awardCount],['Campamentos completados',completedCamps],
  [closeFriend===null?'Amistades':'Mi mejor amistad',closeFriend===null?met:friendName(closeFriend)],
  ['Mi proyecto en Rutas',project?entry(project).selected.label:'Mi Proyecto Personal de Vida']
 ];
 const summary=make('dl','','ending-summary');
 rows.forEach(([label,value])=>{
  const row=make('div','');row.append(make('dt',label),make('dd',value));summary.append(row);
 });
 options.append(summary,make('p',adult.outcome),button('Leer el diario','primary',openJournal));
}
function journalAwards(record,event,selected){
 return record.legacyGrant?[symbolFor(event,selected),event.bonus].filter(Boolean):record.awards||[];
}
function showJournalEntries(){
 const filter=el('journalFilter').value,container=el('memories');
 const openStates=new Map(Array.from(container.children,group=>[group.dataset.branch,group.open]));
 const groups=new Map(),ledgers=chapters.map((_,chapter)=>progressLedger(chapter));
 let count=0;
 for(const record of state.history){
  const {branch,year,event,selected}=entry(record);
  const isResponsible=record.turn===responsibilityTurn;
  const {goals}=ledgers[record.chapter],awarded=journalAwards(record,event,selected);
  const completed=[...goals].filter(([,goal])=>goal.earnedAt===record.turn).map(([name])=>name);
  const matches={badges:awarded.length||record.goal||completed.length,
   friends:isFriendMeeting(record.turn)||record.assistedBy!==undefined,
   camps:event.camp||record.turn===8,roles:isCargoTurn(record.turn)||record.turn===8||isResponsible};
  if(filter!=='all'&&!matches[filter])continue;
  count++;
  const title=isResponsible?'Paso a responsable':branch.name;
  if(!groups.has(title)){
   const group=make('details','','memory-group');
   group.style.setProperty('--memory-color',isResponsible?responsibleShirt:branch.shirt);
   group.dataset.branch=title;
   group.open=openStates.get(title)??(isResponsible?state.turn===responsibilityTurn:record.chapter===state.chapter&&state.turn!==responsibilityTurn);
   group.append(make('summary',title));groups.set(title,group);
  }
  const item=make('article','','memory');
  const stamp=isResponsible?'Mi primera reunión':'Año '+year;
  item.append(make('small',stamp+(selected.role?' · '+selected.role:'')),make('strong',event.title),
   make('p',memoryVoice(record.chapter,record.turn,selected)));
  if(awarded.length)item.append(make('small','Recibí: '+awarded.join(', ')+'.'));
  if(record.assistedBy!==undefined)item.append(make('small','Recibí ayuda de '+friendName(record.assistedBy)+'.'));
  if(record.goal&&!record.legacyProgress)item.append(make('small','Me propuse trabajar '+record.goal.name+'.'));
  if(!record.goal)for(const name of completed)item.append(make('small','Completé el progreso de '+name+'.'));
  const note=state.notes[record.chapter+'-'+record.turn];
  if(note?.trim())item.append(make('p',note,'personal-note'));
  groups.get(title).append(item);
 }
 for(const group of groups.values())group.firstElementChild.append(make('span',' · '+(group.children.length-1)+' entradas'));
 if(groups.size&&![...groups.values()].some(group=>group.open))groups.values().next().value.open=true;
 container.replaceChildren(...(groups.size?groups.values():[make('p',state.history.length?'Aún no tienes entradas de este tipo.':'Aquí aparecerán los recuerdos de tu aventura.')]));
 el('journalCount').textContent=count+(count===1?' entrada':' entradas');
}
function openJournal(){
 el('diaryTitle').textContent='Diario de '+state.profile.name;
 showJournalEntries();el('diary').showModal();
}
el('journalFilter').onchange=showJournalEntries;
el('journalButton').onclick=openJournal;
const scarfPresets=[
 ['Morado y blanco','#785ca0','#ffffff'],
 ['Verde y crema','#3f7657','#f4e3ba'],
 ['Azul y coral','#4c7fb2','#ee9a87']
];
const presetButtons=scarfPresets.map(([label,scarf,trim])=>{
 const control=button(label,'secondary',()=>{el('scarf').value=scarf;el('trim').value=trim;previewScarf()});
 const swatch=make('span','','scarf-swatch');
 swatch.setAttribute('aria-hidden','true');swatch.style.setProperty('--swatch-main',scarf);swatch.style.setProperty('--swatch-edge',trim);
 control.prepend(swatch);return control;
});
el('scarfPresets').replaceChildren(...presetButtons);
function playerShirt(chapter,turn){
 if(turn===responsibilityTurn)return responsibleShirt;
 if(timeline[turn]==='transition')return chapters[chapter+1]?.shirt||responsibleShirt;
 return chapters[chapter].shirt;
}
function previewScarf(){
 const scarf=el('scarf').value,trim=el('trim').value;
 const preview=el('scarfPreview');
 preview.style.setProperty('--cloth',scarf);preview.style.setProperty('--trim',trim);
 presetButtons.forEach((control,index)=>{
  const [,main,edge]=scarfPresets[index];
  control.setAttribute('aria-pressed',String(main===scarf&&edge===trim));
 });
 const avatar=el('avatarPreview'),context=avatar.getContext('2d');
 if(!context)return;
 context.clearRect(0,0,avatar.width,avatar.height);
 const paint=(x,y,w,h,color)=>{context.fillStyle=color;context.fillRect(x,y,w,h)};
 drawUniform(paint,9,3,playerShirt(state.chapter,state.turn),'#e8b283','#584436',{scarf,trim});
}
function openProfile(){
 const setup=!state.profileReady;
 el('profileTitle').textContent=setup?'Crea tu scout':'Mi scout';
 el('profileIntro').textContent=setup?'Ponle un nombre a tu personaje y elige los dos colores de su pañoleta antes de empezar en Castores.':'Puedes cambiar el nombre y los colores durante la partida.';
 el('name').value=setup?'':state.profile.name;
 el('name').setCustomValidity('');
 el('scarf').value=state.profile.scarf;
 el('trim').value=state.profile.trim;
 el('reset').hidden=setup;
 el('cancel').textContent=setup?'Ahora no':'Cancelar';
 el('profileSubmit').textContent=setup?'Empezar':'Guardar';
 previewScarf();
 el('profile').showModal();
 el('name').focus();
}
function closeProfile(){
 const setup=!state.profileReady;
 if(setup){state.profileReady=true;save()}
 el('profile').close();
 if(setup)el('heading').focus();
}
el('profileButton').onclick=openProfile;
el('scarf').oninput=previewScarf;
el('trim').oninput=previewScarf;
el('name').oninput=()=>el('name').setCustomValidity('');
el('cancel').onclick=closeProfile;
el('profile').oncancel=event=>{event.preventDefault();closeProfile()};
el('profileForm').onsubmit=event=>{
 event.preventDefault();
 const name=el('name').value.trim();
 if(!name){el('name').setCustomValidity('Escribe un nombre para tu scout.');el('name').reportValidity();return}
 const setup=!state.profileReady;
 state.profile={name,scarf:el('scarf').value,trim:el('trim').value};
 state.profileReady=true;save();el('profile').close();render(setup);
};
el('reset').onclick=()=>{
 if(!confirm('¿Borrar tu progreso y empezar otra historia?'))return;
 state=fresh();el('profile').close();render(true);openProfile();
};

render();
if(!el('saveStatus').dataset.state)save();
if(!state.profileReady)openProfile();
