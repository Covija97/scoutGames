'use strict';
globalThis.FestivalArcade=(()=>{
 const length=120,tickMs=100;
 const {games}=FestivalCatalog;
 function rand(seed,index){return (Math.imul(seed^Math.imul(index+1,0x9e3779b9),0x85ebca6b)>>>0);}
 function point(seed,index){const n=rand(seed,index);return {x:n%6,y:(n>>>9)%4};}
 function wave(seed,index,obstacles=2){
  const first=rand(seed,index)%5,step=1+(rand(seed,index)>>>8)%4;
  const blocked=Array.from({length:obstacles},(_,i)=>(first+step*i)%5);
  const bonus=[0,1,2,3,4].find(lane=>!blocked.includes(lane));
  return {blocked,bonus};
 }
 function signal(seed,index){return games.flags.keys[(rand(seed,index)>>>7)%4];}
 function clearings(seed,wave,x,y){return (x+y*2+(rand(seed,wave)>>>6))%3;}
 function wanted(seed,wave){return (rand(seed,wave)>>>14)%3;}
 function puddle(seed,wave,{triggerMin=9,triggerRange=8}={}){return triggerMin+((rand(seed,wave)>>>10)%triggerRange);}
 function jumpHeight(age){
  if(!Number.isFinite(age)||age<0)return 0;
  const velocity=8.8,gravity=2.45;
  return Math.max(0,velocity*age-gravity*age*age/2);
 }
 function hurdleHeight(config){
  if(config.jumpGrace===3)return 13;
  if(config.jumpGrace===4)return 10;
  return 7;
 }
 function meter(tick){const step=tick%24;return step<12?step:24-step;}
 function zone(seed,index){return 1+rand(seed,index)%9;}
 function simulate({kind:game,seed},inputs,until){
  const {engine:kind,config}=games[game];
  const waveTicks=config.waveTicks??(kind==='river'?12:20),cueTicks=config.cueTicks??10;
  const out={score:0,x:2,y:1,lane:2,target:point(seed,0),attempt:0,mark:null,lastMove:-10,heading:1,streak:0};
  const move=(value,limit)=>config.wrap?(value+limit)%limit:Math.max(0,Math.min(limit-1,value));
  function mark(tick,hit,gain=1){
   out.streak=hit?out.streak+1:0;
   const bonus=hit&&config.streak&&out.streak%3===0?1:0;
   out.score=Math.max(0,out.score+(hit?gain+bonus:-(config.penalty||0)));
   out.mark={tick,hit};
  }
  function nextTarget(){
   do{out.target=point(seed,++out.attempt);}while(out.target.x===out.x&&out.target.y===out.y);
  }
  let used=0,lastHit=-20,lastAction=-10;
  for(let tick=0;tick<=until&&tick<length;tick++){
   if(config.shift&&tick&&tick%config.shift===0)nextTarget();
   while(used<inputs.length&&inputs[used][0]===tick){
    const command=inputs[used++][1];
    if((kind==='acorns'||kind==='meadow')&&tick-lastAction>=2){
     const delta={up:[0,-1],left:[-1,0],down:[0,1],right:[1,0]}[command];
     if(!delta)continue;
     lastAction=tick;
     const x=move(out.x+delta[0],6),y=move(out.y+delta[1],4);
     if(x!==out.x||y!==out.y){
      out.lastMove=tick;if(delta[0])out.heading=delta[0];
      out.x=x;out.y=y;
     }
     if(kind==='acorns'&&out.target.x===out.x&&out.target.y===out.y){
      out.score+=config.fastBonus&&tick%config.shift<config.shift/2?2:1;
      nextTarget();
     }
    }else if(kind==='river'&&tick-lastAction>=2&&(command==='left'||command==='right')){
     lastAction=tick;out.lane=Math.max(0,Math.min(4,out.lane+(command==='left'?-1:1)));
    }else if(kind==='flags'&&out.attempt<=Math.floor(tick/cueTicks)){
     const cue=Math.floor(tick/cueTicks),direction=signal(seed,cue);
     const inverse={up:'down',down:'up',left:'right',right:'left'};
     out.attempt=cue+1;mark(tick,command===(config.opposite?inverse[direction]:direction));
    }else if(kind==='puddles'&&command==='hit'&&!jumpHeight(tick-out.jump)){
     out.jump=tick;
    }else if(kind==='lantern'&&command==='hit'&&tick-lastHit>=(config.hitGap??7)){
     lastHit=tick;
     const hit=Math.abs(meter(tick)-zone(seed,out.attempt))<=(config.window??1);
     out.score+=Number(hit);out.attempt++;out.mark={tick,hit};
    }
   }
   if(kind==='meadow'&&tick%waveTicks===waveTicks-1){
    const wave=Math.floor(tick/waveTicks);
    const safe=clearings(seed,wave,out.x,out.y)===wanted(seed,wave);
    mark(tick,safe);
   }
   if(kind==='puddles'&&tick%waveTicks===puddle(seed,Math.floor(tick/waveTicks),config)){
    const safe=jumpHeight(tick-out.jump)>=hurdleHeight(config);
    mark(tick,safe);
   }
   if(kind==='river'&&tick%waveTicks===waveTicks-1){
    const item=wave(seed,Math.floor(tick/waveTicks),config.obstacles),safe=!item.blocked.includes(out.lane);
    mark(tick,safe,item.bonus===out.lane?(config.bonus??2):config.bonusOnly?0:1);
   }
  }
  return out;
 }
 function grade(challenge,inputs){
  if(!Object.hasOwn(games,challenge.kind)||!Array.isArray(inputs)||inputs.length>length)return null;
  let prev=-1;
  for(const entry of inputs){
   if(!Array.isArray(entry)||!Number.isInteger(entry[0])||entry[0]<=prev||entry[0]>=length||!games[challenge.kind].keys.includes(entry[1]))return null;
   prev=entry[0];
  }
  return simulate(challenge,inputs,length-1).score;
 }
 return {games,length,tickMs,simulate,grade,wave,meter,zone,signal,clearings,wanted,puddle,jumpHeight,hurdleHeight};
})();
