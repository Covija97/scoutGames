'use strict';
globalThis.ScoutCardFlight=(()=>{
 function flightBox(box){
  const width=document.documentElement.clientWidth,height=document.documentElement.clientHeight;
  const w=Math.min(box.width,Math.max(1,width-16)),h=Math.min(box.height,Math.max(1,height-16));
  return {
   left:Math.max(8,Math.min(width-w-8,box.left+(box.width-w)/2)),
   top:Math.max(8,Math.min(height-h-8,box.top+(box.height-h)/2)),
   width:w,height:h
  };
 }
 async function fly(ghost,from,target,{delay=0,land}={}){
  const bounds=target.getBoundingClientRect();
  if(!bounds.width||!bounds.height)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const end=flightBox(bounds),start=reduced||!from?.width||!from.height?end:flightBox(from);
  ghost.classList.add('flight-card');
  ghost.setAttribute('aria-hidden','true');
  Object.assign(ghost.style,{
   left:start.left+'px',top:start.top+'px',width:start.width+'px',height:start.height+'px',minHeight:'0'
  });
  document.body.append(ghost);
  land?.classList.add('card-in-flight');
  const x=end.left-start.left,y=end.top-start.top;
  const frames=reduced?[
   {opacity:0},{opacity:1,offset:.55},{opacity:0}
  ]:[
   {transform:'translate(0,0) rotate(-5deg)',opacity:0},
   {transform:'translate('+x*.18+'px,'+(y*.18-10)+'px) rotate(4deg)',opacity:1,offset:.2},
   {transform:'translate('+x+'px,'+y+'px) scale('+end.width/start.width+','+end.height/start.height+')',opacity:1}
  ];
  try{
   if(typeof ghost.animate==='function'){
    await ghost.animate(frames,{duration:reduced?210:540,delay:reduced?Math.min(delay,80):delay,fill:'both',easing:'ease-in-out'}).finished;
   }else{
    ghost.classList.add('flight-fallback');
    await new Promise(resolve=>setTimeout(resolve,240));
   }
  }catch{}finally{
   ghost.remove();land?.classList.remove('card-in-flight');
  }
 }
 return {fly};
})();
