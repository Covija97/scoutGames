'use strict';
globalThis.FestivalArcade=(()=>{
 const length=120,tickMs=100;
 const games={
  acorns:{title:'Atrapa las bellotas',hint:'Mueve tu ficha con las flechas y recoge tantas bellotas como puedas.',keys:['up','left','down','right']},
  river:{title:'Rápidos del arroyo',hint:'Cambia de carril para esquivar los troncos. Las bellotas del río valen un punto extra.',keys:['left','right']},
  flags:{title:'Señales del banderín',hint:'Pulsa la flecha que marca el banderín antes de que cambie. Tienes un intento por señal.',keys:['up','left','down','right']},
  meadow:{title:'Claros de colores',hint:'Mira qué símbolo anuncia el bosque y llega a un claro con ese símbolo antes de que acabe la cuenta.',keys:['up','left','down','right']},
  puddles:{title:'Saltos en la senda',hint:'Salta justo antes de que el charco llegue a tus botas. Puedes saltar con el botón o con la barra espaciadora.',keys:['hit']},
  lantern:{title:'Enciende los faroles',hint:'Pulsa cuando la luz pase por la zona dorada. Después de cada intento, la zona cambia.',keys:['hit']}
 };
 function rand(seed,index){return (Math.imul(seed^Math.imul(index+1,0x9e3779b9),0x85ebca6b)>>>0);}
 function point(seed,index){const n=rand(seed,index);return {x:n%6,y:(n>>>9)%4};}
 function wave(seed,index){
  const first=rand(seed,index)%5,second=(first+1+((rand(seed,index)>>>8)%4))%5;
  let bonus=(second+1)%5;
  if(bonus===first)bonus=(bonus+1)%5;
  return {blocked:[first,second],bonus};
 }
 function signal(seed,index){return games.flags.keys[(rand(seed,index)>>>7)%4];}
 function clearings(seed,wave,x,y){return (x+y*2+(rand(seed,wave)>>>6))%3;}
 function wanted(seed,wave){return (rand(seed,wave)>>>14)%3;}
 function puddle(seed,wave){return 9+((rand(seed,wave)>>>10)%8);}
 function meter(tick){const step=tick%24;return step<12?step:24-step;}
 function zone(seed,index){return 1+rand(seed,index)%9;}
 function simulate({kind,seed},inputs,until){
  const out={score:0,x:2,y:1,lane:2,target:point(seed,0),attempt:0,mark:null};
  let used=0,lastHit=-20,lastAction=-10;
  for(let tick=0;tick<=until&&tick<length;tick++){
   while(used<inputs.length&&inputs[used][0]===tick){
    const command=inputs[used++][1];
    if((kind==='acorns'||kind==='meadow')&&tick-lastAction>=2){
     const delta={up:[0,-1],left:[-1,0],down:[0,1],right:[1,0]}[command];
     if(!delta)continue;
     lastAction=tick;
     out.x=Math.max(0,Math.min(5,out.x+delta[0]));out.y=Math.max(0,Math.min(3,out.y+delta[1]));
     if(kind==='acorns'&&out.target.x===out.x&&out.target.y===out.y){
      out.score++;
      do {out.target=point(seed,++out.attempt);} while(out.target.x===out.x&&out.target.y===out.y);
     }
    }else if(kind==='river'&&tick-lastAction>=2&&(command==='left'||command==='right')){
     lastAction=tick;out.lane=Math.max(0,Math.min(4,out.lane+(command==='left'?-1:1)));
    }else if(kind==='flags'&&out.attempt<=Math.floor(tick/10)){
     const cue=Math.floor(tick/10),hit=command===signal(seed,cue);
     out.attempt=cue+1;out.score+=Number(hit);out.mark={tick,hit};
    }else if(kind==='puddles'&&command==='hit'&&tick-lastHit>=7){
     lastHit=tick;out.jump=tick;
    }else if(kind==='lantern'&&command==='hit'&&tick-lastHit>=7){
     lastHit=tick;
     const hit=Math.abs(meter(tick)-zone(seed,out.attempt))<=1;
     out.score+=Number(hit);out.attempt++;out.mark={tick,hit};
    }
   }
   if(kind==='meadow'&&tick%20===19){
    const wave=Math.floor(tick/20);
    const safe=clearings(seed,wave,out.x,out.y)===wanted(seed,wave);
    out.score+=Number(safe);out.mark={tick,hit:safe};
   }
   if(kind==='puddles'&&tick%20===puddle(seed,Math.floor(tick/20))){
    const safe=out.jump!==undefined&&tick-out.jump>=1&&tick-out.jump<=5;
    out.score+=Number(safe);out.mark={tick,hit:safe};
   }
   if(kind==='river'&&tick%12===11){
    const item=wave(seed,Math.floor(tick/12)),safe=!item.blocked.includes(out.lane);
    out.score+=safe?(item.bonus===out.lane?2:1):0;out.mark={tick,hit:safe};
   }
  }
  return out;
 }
 function grade(challenge,inputs){
  if(!Array.isArray(inputs)||inputs.length>length)return null;
  let prev=-1;
  for(const entry of inputs){
   if(!Array.isArray(entry)||!Number.isInteger(entry[0])||entry[0]<=prev||entry[0]>=length||!games[challenge.kind].keys.includes(entry[1]))return null;
   prev=entry[0];
  }
  return simulate(challenge,inputs,length-1).score;
 }
 return {games,length,tickMs,simulate,grade,wave,meter,zone,signal,clearings,wanted,puddle};
})();
