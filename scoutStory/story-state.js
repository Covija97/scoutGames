function branchPromiseMade(chapter){
 return state.history.some(record=>record.chapter===chapter&&record.turn===branchPromiseTurn);
}
function scoutPromiseMade(){
 return state.history.some(record=>record.chapter===3&&(record.legacyPromise||record.turn===definitivePromiseTurn&&record.index<2));
}
function trainingPlan(chapter,year){
 const choices=chapters[chapter].moments[2].choices;
 const limit=year===2?Math.ceil(choices.length/2):Math.floor(choices.length/2);
 const started=state.history.filter(record=>record.chapter===chapter&&record.goal&&yearAt(record.turn)===year).length;
 const {goals}=progressLedger(chapter);
 const available=started>=limit?[]:choices.flatMap(({symbol},index)=>{
  const goal=goals.get(symbol);
  return !goal||goal.earnedAt===null&&goal.year<year?[index]:[];
 });
 return {limit,started,available};
}
function isTraining(chapter,turn){
 return chapter<4&&(turn===progressTurn||turn===secondProgressTurn||isExtraProgress(turn));
}
function progressLedger(chapter){
 const totals={cuidado:0,iniciativa:0,equipo:0},goals=new Map();
 for(const record of state.history){
  if(record.chapter!==chapter)continue;
  if(record.goal){
   if(goals.get(record.goal.name)?.earnedAt!=null)continue;
   goals.set(record.goal.name,{trait:record.goal.trait,year:yearAt(record.turn),earnedAt:record.legacyProgress?record.turn:null});
  }else if(record.evidence){
   totals[record.evidence]+=record.assistedBy===undefined?1:2;
   for(const goal of goals.values()){
    if(goal.earnedAt===null&&goal.trait===record.evidence&&totals[record.evidence]>=2&&
     (goal.year===yearAt(record.turn)||record.legacyYearProgress))goal.earnedAt=record.turn;
   }
  }
 }
 return {totals,goals};
}
function receivedAkela(){
 return [...progressLedger(1).goals.values()].filter(goal=>goal.earnedAt!==null).length===chapters[1].moments[2].choices.length;
}

const key='scout-story-1';
const el=id=>document.getElementById(id);

function shuffle(items){
 const copy=items.slice();
 for(let i=copy.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];
 }
 return copy;
}
function fresh(){
 return {version:18,profileReady:false,sceneSeeds:makeSceneSeeds(),friendAges:shuffle([-2,-1,0,0,1,2]),friendNames:friendNameOptions.map(options=>options[Math.floor(Math.random()*options.length)]),friendDraws:chapters.map(()=>friendshipTurns.map(()=>shuffle(friends.map((_,i)=>i)))),notes:{},profile:{name:'Alex',scarf:'#785ca0',trim:'#ffffff'},chapter:0,turn:0,history:[],phase:'choose',
  encounters:chapters.map(()=>shuffle([0,1,2])),order:[]};
}
function load(){
 const base=fresh();
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(!saved||!chapters[saved.chapter]||!Array.isArray(saved.history)||!['choose','result','end'].includes(saved.phase))return base;
  const profile={...base.profile,...saved.profile};
  const profileReady=saved.profileReady??(saved.history.length>0||Object.keys(profile).some(key=>profile[key]!==base.profile[key]));
  if([2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18].includes(saved.version)&&turnsFor(saved.chapter).includes(saved.turn)&&Array.isArray(saved.encounters)&&Array.isArray(saved.order)){
   const current={...base,...saved,version:18,profile,profileReady};
   current.sceneSeeds=base.sceneSeeds.map((draws,index)=>{
    const previous=saved.sceneSeeds?.[index]||[];
    return [...previous,...draws.slice(previous.length)];
   });
   current.friendDraws=base.friendDraws.map((draws,index)=>{
    const previous=saved.friendDraws?.[index]||[];
    return [...previous,...draws.slice(previous.length)];
   });
   if(!Array.isArray(saved.friendNames)||saved.friendNames.length!==friends.length){
    current.friendNames=saved.history.length?originalFriendNames.slice():base.friendNames;
   }
   if(saved.version<8){
    current.history=saved.history.map(record=>({...record,legacyPeers:true,
     ...(saved.version<4&&isCargoTurn(record.turn)?{legacyCargo:true}:{})}));
    if(saved.phase==='choose'&&(isFriendMeeting(saved.turn)||saved.version<4&&isCargoTurn(saved.turn)))current.order=[];
   }
   if(saved.version<9)current.history=current.history.map(record=>record.chapter===3&&record.turn===branchPromiseTurn?{...record,legacyPromise:true}:record);
   if(saved.version<10)current.history=current.history.map(migrateProgress);
   if(saved.version<12){
    current.history=current.history.map(record=>({...record,legacyGrant:true,legacyVariation:true}));
    if(saved.phase==='choose')current.order=[];
   }
   if(saved.version<13){
    current.history=current.history.map(record=>({...record,legacyQuestions:true,...(isCargoTurn(record.turn)?{legacyTerm:true}:{})}));
    if(saved.phase==='choose')current.order=[];
   }
   if(saved.version<15){
    current.history=current.history.map(record=>({...record,legacyAge:true}));
    if(saved.phase==='choose')current.order=[];
   }
   if(saved.version<17){
    current.history=current.history.map(record=>({...record,legacyYearProgress:true}));
    if(saved.phase==='choose'&&isTraining(saved.chapter,saved.turn))current.order=[];
   }
   return saved.phase==='end'&&saved.turn!==responsibilityTurn?
    {...current,chapter:chapters.length-1,turn:responsibilityTurn,phase:'choose',order:[]}:current;
  }
  if(chapters[saved.chapter].moments[saved.step]){
   const ended=saved.phase==='end';
   return {...base,profileReady,friendNames:saved.history.length?originalFriendNames.slice():base.friendNames,chapter:ended?chapters.length-1:saved.chapter,phase:ended?'choose':saved.phase,turn:ended?responsibilityTurn:timeline.indexOf(saved.step),profile,
    history:saved.history.filter(item=>chapters[item.chapter]?.moments[item.step]?.choices[item.index])
     .map(item=>migrateProgress({chapter:item.chapter,turn:timeline.indexOf(item.step),index:item.index,legacyPeers:true,legacyPromise:item.chapter===3&&item.step===1}))};
  }
 }catch{}
 return base;
}
function migrateProgress(record){
 const option=isTraining(record.chapter,record.turn)?chapters[record.chapter].moments[2].choices[record.index]:null;
 return {...record,legacyScene:true,legacyGrant:true,...(isCargoTurn(record.turn)?{legacyTerm:true}:{}),...(option?.symbol?{legacyProgress:true,goal:{name:option.symbol,trait:option.trait}}:{})};
}
let state=load();
function save(){
 const status=el('saveStatus');
 let statusKey='saved',message='Partida guardada en este navegador.';
 try{localStorage.setItem(key,JSON.stringify(state))}catch{
  statusKey='unavailable';message='El navegador no ha podido guardar la partida. Si cierras la página, puedes perder el progreso.';
 }
 if(status.dataset.state!==statusKey){status.dataset.state=statusKey;status.textContent=message}
}
function button(label,style,activate){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.className=style;b.onclick=activate;return b;
}
function make(tag,text,className){
 const node=document.createElement(tag);node.textContent=text;if(className)node.className=className;return node;
}
function friendName(index){return state.friendNames[index]}

function entry({chapter,turn,index,legacyCargo,legacyPeers,legacyPromise,legacyScene,legacyProgress,legacyVariation,legacyTerm,cargoBadges,legacyQuestions,legacyAge}){
 const event=getEvent(chapter,turn,legacyCargo,legacyPeers,legacyPromise,legacyScene,legacyVariation,legacyTerm,cargoBadges,legacyQuestions,legacyAge);
 if(legacyProgress)event.training=false;
 return {branch:chapters[chapter],chapter,turn,year:yearAt(turn),event,selected:event.choices[index],index};
}
function decide(index){
 if(state.phase!=='choose'||!state.order.includes(index))return;
 const {chapter,turn}=state,event=getEvent(chapter,turn),selected=event.choices[index];
 const record={chapter,turn,index};
 if(isCargoTurn(turn)&&chapter===1)record.cargoBadges=issuedAwards(chapter).size;
 if(event.training)record.goal={name:selected.symbol,trait:selected.trait};
 else if(!event.camp?.ceremony&&!isCargoTurn(turn)&&turn!==branchPromiseTurn&&turn!==0&&turn!==8&&turn!==responsibilityTurn&&turn!==definitivePromiseTurn)
  record.evidence=selected.trait;
 if(selected.helper!==undefined)record.assistedBy=selected.helper;
 const symbols=[symbolFor(event,selected),event.bonus].filter(Boolean);
 if(event.camp?.ceremony){
  const farewell=chapter===1&&event.camp.year===3&&event.camp.season==='verano';
  const closing=farewell?['Pelaje Gris',...(receivedAkela()?['Colmillo de Akela']:[])]:[];
  record.awards=[...new Set([...pendingAwards(chapter),...symbols,...closing])];
 }else if(symbols.length)record.queued=symbols;
 state.history.push(record);
 state.phase='result';save();render(true);
}
function nextTurn(skipOptionalProgress=false){
 const itinerary=turnsFor(state.chapter).filter(turn=>turn!==definitivePromiseTurn||state.turn===definitivePromiseTurn||!scoutPromiseMade());
 const upcoming=itinerary.slice(itinerary.indexOf(state.turn)+1);
 return upcoming.find(turn=>!isExtraProgress(turn)||!skipOptionalProgress&&trainingPlan(state.chapter,yearAt(turn)).available.length>0);
}
function advance(){
 if(state.phase!=='result')return;
 const following=nextTurn();
 if(following!==undefined)state.turn=following;
 else if(state.chapter+1<chapters.length){state.chapter++;state.turn=0}
 else{state.phase='end';save();render(true);return}
 state.phase='choose';state.order=[];render(true);
}

function symbolFor(event,selected){return event.training?null:selected.symbol||event.symbol}
function issuedAwards(chapter){
 const result=new Set(),legacyTurns=new Set();
 for(const record of state.history){
  if(record.chapter!==chapter)continue;
  for(const name of record.awards||[])result.add(name);
  if(!record.legacyGrant)continue;
  legacyTurns.add(record.turn);
  const {event,selected}=entry(record);
  const label=symbolFor(event,selected);
  if(label)result.add(label);
  if(event.bonus)result.add(event.bonus);
  if(record.legacyPromise)result.add('Compromiso de Pioneros');
 }
 for(const [name,goal] of progressLedger(chapter).goals)if(legacyTurns.has(goal.earnedAt))result.add(name);
 return result;
}
function pendingAwards(chapter){
 const issued=issuedAwards(chapter),ready=new Set();
 for(const record of state.history)if(record.chapter===chapter)for(const label of record.queued||[])ready.add(label);
 for(const [name,goal] of progressLedger(chapter).goals)if(goal.earnedAt!==null)ready.add(name);
 return [...ready].filter(label=>!issued.has(label));
}
