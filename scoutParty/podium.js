'use strict';
globalThis.FestivalPodium=(()=>{
 const {el}=ScoutGame;
 const {colors,paint}=FestivalCharacters;
 const slots=new Map(),shownScores=new Map();
 let recap=0,lifting=false,timer=0,leader=null,crown=null;
 let announcement=null,skyFrom=0,skyTo=0,skyStart=0,finale=null;
 function reset(){
  clearTimeout(timer);finale=null;
  slots.clear();shownScores.clear();recap=0;lifting=false;leader=null;crown=null;
  announcement=null;skyFrom=0;skyTo=0;skyStart=0;
  el('podium').classList.remove('lifting');
  el('podium').replaceChildren();
  el('confetti').replaceChildren();
 }
 function makeSlot(person,index){
  const node=document.createElement('div'),avatar=document.createElement('div'),canvas=document.createElement('canvas');
  const pedestal=document.createElement('div'),name=document.createElement('strong'),rank=document.createElement('span'),score=document.createElement('span');
  node.className='podium-slot';node.style.setProperty('--team',colors[index]);
  avatar.className='podium-avatar';canvas.width=38;canvas.height=44;canvas.setAttribute('aria-hidden','true');
  paint(canvas,colors[index]);avatar.append(canvas);
  pedestal.className='plinth';name.className='podium-name';rank.className='podium-rank';score.className='podium-points';
  pedestal.append(rank,name,score);node.append(avatar,pedestal);el('podium').append(node);
  return {node,avatar,canvas,pedestal,name,rank,score,color:colors[index]};
 }
 function makeCrown(){
  const canvas=document.createElement('canvas');
  const pixels=[
   '......OOO......',
   'OO....OHO....OO',
   'OHO..OGGGO..OHO',
   'OGGOOGGGGGOOGGO',
   '.OGGGHGGGHGGGO.',
   '.OGGJGGGGGJGGO.',
   '..OGGGGJGGGGO..',
   '..OHHHHHHHHHO..',
   '..OOOOOOOOOOO..'
  ];
  const palette={O:'#52351f',G:'#efb739',H:'#ffe586',J:'#bc5e9d'};
  canvas.className='podium-crown';canvas.width=15;canvas.height=9;
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Lidera la clasificación');
  const paint=ScoutGame.painter(canvas);
  pixels.forEach((row,y)=>[...row].forEach((pixel,x)=>{
   if(palette[pixel])paint(x,y,1,1,palette[pixel]);
  }));
  return canvas;
 }
 function altitude(){
  const time=Math.max(0,Math.min(1,(performance.now()-skyStart)/1300));
  return skyFrom+(skyTo-skyFrom)*(1-(1-time)**3);
 }
 function moveSky(people,animate){
  const target=Math.max(0,...people.map(p=>p.points||0));
  if(target===skyTo)return;
  skyFrom=animate?altitude():target;skyTo=target;skyStart=performance.now();
 }
 function placeCrown(people,animate){
  const high=Math.max(0,...people.map(p=>p.points||0));
  const first=high?people.find(p=>p.id===leader&&p.points===high)||people.find(p=>p.points===high):null;
  if(announcement===null&&recap){
   const previous=people.find(p=>p.id===leader);
   const closing=first&&previous?.id===first.id?people.filter(p=>p.id!==first.id).map(person=>{
    const before=(shownScores.get(first.id)??0)-(shownScores.get(person.id)??0);
    const gap=high-person.points;
    return {name:person.name,cut:before-gap,gap};
   }).filter(result=>result.cut>0).sort((a,b)=>a.gap-b.gap||b.cut-a.cut)[0]:null;
   announcement={previous:previous?.name,current:first?.name,points:high,closing,
    changed:Boolean(first&&previous&&first.id!==previous.id),
    tied:high>0&&people.filter(p=>p.points===high).length>1};
  }
  for(const person of people)shownScores.set(person.id,person.points||0);
  if(!first){crown?.remove();leader=null;return;}
  if(first.id===leader&&crown?.isConnected)return;
  const from=crown?.isConnected?crown.getBoundingClientRect():null;
  if(!crown)crown=makeCrown();
  slots.get(first.id).avatar.append(crown);leader=first.id;
  if(from&&animate){
   const to=crown.getBoundingClientRect();
   crown.animate?.([
    {transform:'translate('+(from.x-to.x)+'px,'+(from.y-to.y)+'px)'},
    {transform:'translate('+((from.x-to.x)*.5)+'px,-22px)',offset:.52},
    {transform:'translate(0,0)'}
   ],{duration:540,easing:'ease-in-out'});
  }
 }
 function updateSlots(people){
  const ids=new Set(people.map(person=>person.id));
  for(const [id,slot] of slots){if(!ids.has(id)){slot.node.remove();slots.delete(id);}}
  people.forEach((person,index)=>{
   if(!slots.has(person.id))slots.set(person.id,makeSlot(person,index));
   const slot=slots.get(person.id),color=colors[index];
   if(slot.color!==color){
    slot.color=color;
    slot.node.style.setProperty('--team',color);
    paint(slot.canvas,color);
   }
   slot.name.textContent=person.name;
  });
 }
 function heights(people){
  const high=Math.max(9,...people.map(p=>p.points||0));
  for(const p of people)slots.get(p.id).pedestal.style.setProperty('--lift',(p.points||0)/high);
 }
 function labels(people){
  for(const person of people){
   const points=person.points||0,slot=slots.get(person.id);
   const position=1+people.filter(other=>(other.points||0)>points).length;
   slot.rank.textContent=position+'.º';
   slot.score.textContent=points+' '+(points===1?'punto':'puntos');
  }
 }
 function finish(people){
  if(finale)return;
  const high=Math.max(...people.map(person=>person.points));
  finale=people.map(person=>({slot:slots.get(person.id),winner:person.points===high}));
  for(const entry of finale){
   entry.slot.avatar.classList.add(entry.winner?'celebrating':'weeping');
  }
  const palette=['#ffd27a','#eda095','#a6d982','#a1b6ed','#e3a8df','#f4e4aa'];
  el('confetti').replaceChildren(...Array.from({length:44},(_,index)=>{
   const piece=document.createElement('span');
   piece.style.setProperty('--x',(index*37%100)+'%');
   piece.style.setProperty('--rest',(8+index*29%80)+'%');
   piece.style.setProperty('--drift',(index%2?-1:1)*(12+index%7*7)+'px');
   piece.style.setProperty('--delay',(index%11)*105+'ms');
   piece.style.setProperty('--speed',(2600+index%8*155)+'ms');
   piece.style.setProperty('--color',palette[index%palette.length]);
   return piece;
  }));
  paintFinal(0);
 }
 function paintFinal(frame){
  if(!finale)return;
  for(const {slot,winner} of finale){
   paint(slot.canvas,slot.color,{frame,pose:winner?'cheer':'weep'});
  }
 }
 function update(state,onReveal){
  if(!state){reset();return true;}
  const people=state.players;
  updateSlots(people);
  if(state.phase==='recap'&&state.round!==recap){
   recap=state.round;announcement=null;
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   moveSky(people,!reduced);
   if(!reduced){
    lifting=true;el('podium').classList.add('lifting');
    void el('podium').offsetHeight;
    heights(people);
    timer=setTimeout(()=>{
     lifting=false;labels(people);el('podium').classList.remove('lifting');
     placeCrown(people,true);onReveal();
    },1450);
    return false;
   }
  }
  if(lifting)return false;
  moveSky(people,false);heights(people);labels(people);placeCrown(people,false);
  if(state.phase==='finished')finish(people);
  return true;
 }
 return {reset,update,altitude,paintFinal,report:()=>announcement};
})();
