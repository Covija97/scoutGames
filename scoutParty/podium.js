'use strict';
globalThis.FestivalPodium=(()=>{
 const {el}=ScoutGame;
 const {colors,paint}=FestivalCharacters;
 const slots=new Map();
 let recap=0,lifting=false,timer=0,leader=null,crown=null;
 function reset(){
  clearTimeout(timer);
  slots.clear();recap=0;lifting=false;leader=null;crown=null;
  el('podium').classList.remove('lifting');
  el('podium').replaceChildren();
 }
 function makeSlot(person,index){
  const node=document.createElement('div'),avatar=document.createElement('div'),canvas=document.createElement('canvas');
  const pedestal=document.createElement('div'),name=document.createElement('strong'),rank=document.createElement('span'),score=document.createElement('span');
  node.className='podium-slot';node.style.setProperty('--team',colors[index]);
  avatar.className='podium-avatar';canvas.width=38;canvas.height=44;canvas.setAttribute('aria-hidden','true');
  paint(canvas,colors[index]);avatar.append(canvas);
  pedestal.className='plinth';name.className='podium-name';rank.className='podium-rank';score.className='podium-points';
  pedestal.append(rank,name,score);node.append(avatar,pedestal);el('podium').append(node);
  return {node,avatar,pedestal,name,rank,score};
 }
 function placeCrown(people,animate){
  const high=Math.max(0,...people.map(p=>p.points||0));
  const first=high?people.find(p=>p.id===leader&&p.points===high)||people.find(p=>p.points===high):null;
  if(!first){crown?.remove();leader=null;return;}
  if(first.id===leader&&crown?.isConnected)return;
  const from=crown?.isConnected?crown.getBoundingClientRect():null;
  if(!crown){crown=document.createElement('span');crown.className='podium-crown';crown.textContent='👑';crown.setAttribute('aria-label','Lidera la clasificación');}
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
   slots.get(person.id).name.textContent=person.name;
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
 function update(state,onReveal){
  if(!state){reset();return true;}
  const people=state.players;
  updateSlots(people);
  if(state.phase==='recap'&&state.round!==recap){
   recap=state.round;
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  heights(people);labels(people);placeCrown(people,false);
  return true;
 }
 return {reset,update};
})();
