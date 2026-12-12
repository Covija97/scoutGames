'use strict';
globalThis.ScoutPrizeCoins=(()=>{
 const value=10,center=198,floor=94,height=7;
 const states=new WeakMap();
 const columns=[0,-1,1,-2,2,-3,3,-4,4];
 const slots=[9,9,7,5,3].flatMap((width,row)=>columns.slice(0,width).map(column=>({
  column,x:center+column*10,bottom:floor-row*height
 })));
 const capacity=slots.length;
 const palette={E:'#754123',B:'#b56d2e',G:'#e29b42',Y:'#ffc95f',H:'#ffe5a0',S:'#fff4c9'};
 const pattern=[
  '..EEEEE..',
  '.EHYYYYE.',
  'EHYSYYYGE',
  'EYSHSHYBE',
  'EYYSHYYBE',
  '.EGYYGBE.',
  '..EBBBE..'
 ];
 function surface(width,height){
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  return canvas;
 }
 const sprite=surface(9,7),brush=sprite.getContext('2d');
 pattern.forEach((row,y)=>[...row].forEach((pixel,x)=>{
  if(!palette[pixel])return;
  brush.fillStyle=palette[pixel];brush.fillRect(x,y,1,1);
 }));
 function drawCoin(ctx,x,bottom,width=sprite.width){
  ctx.drawImage(sprite,x-Math.floor(width/2),Math.round(bottom)-height,width,height);
 }
 function drawChest(ctx,open=false){
  function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
  rect(245,94,24,2,'#192e29');rect(247,82,20,12,'#593d30');
  rect(249,open?73:79,16,5,'#593d30');rect(249,83,16,9,'#a8754b');
  if(open){rect(250,74,14,2,'#d59d56');rect(250,81,14,4,'#352a23');}
  if(!open)rect(250,81,14,3,'#cf985b');
  rect(248,85,18,2,'#e6b365');
  rect(249,84,2,9,'#d39b51');rect(263,84,2,9,'#d39b51');
  rect(255,86,4,4,'#ffe09a');rect(256,87,2,2,'#9b6240');
 }
 function draw(canvas,amount,animate,secured=0){
  const count=Math.floor(amount/value),banked=Math.floor(secured/value),previous=states.get(canvas);
  if(previous?.count===count&&previous.banked===banked)return;
  previous?.finish?.();
  const loose=count-banked,shown=Math.min(loose,capacity),reserve=count-shown;
  const before=previous?Math.min(previous.count-previous.banked,capacity):0;
  const old=Math.min(before,shown),state={count,banked,finish:null};
  states.set(canvas,state);
  canvas.dataset.amount=String(amount);canvas.dataset.coins=String(count);
  canvas.dataset.banked=String(banked);canvas.dataset.loose=String(shown);
  const ctx=canvas.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  function paint(settled,open=false){
   ctx.clearRect(0,0,canvas.width,canvas.height);
   settled.forEach(({x,bottom})=>drawCoin(ctx,x,bottom));
   if(reserve)drawChest(ctx,open);
  }
  if(animate&&previous&&banked>previous.banked){
   const initial=Math.min(capacity,Math.max(before,banked-previous.banked));
   const batches=Math.min(7,initial),interval=165;
   const started=performance.now();
   let frame=0;
   canvas.classList.add('coins-falling','coins-banking');
   state.finish=()=>{
    cancelAnimationFrame(frame);state.finish=null;
    paint(slots.slice(0,shown));canvas.classList.remove('coins-falling','coins-banking');
   };
   function deposit(now){
    const progress=(now-started)/interval,batch=Math.floor(progress);
    if(batch>=batches){state.finish();return;}
    const remaining=Math.ceil(initial*(1-batch/batches));
    const origin=slots[remaining-1],t=progress-batch;
    paint(slots.slice(0,remaining-1),true);
    const across=Math.max(0,(t-.2)/.8);
    const x=origin.x+(257-origin.x)*across;
    const bottom=t<.2?origin.bottom-t*100:origin.bottom-20+(100-origin.bottom)*across**2;
    drawCoin(ctx,Math.round(x),bottom);
    frame=requestAnimationFrame(deposit);
   }
   frame=requestAnimationFrame(deposit);return;
  }
  if(!animate||shown===old){paint(slots.slice(0,shown));return;}
  const settled=slots.slice(0,old),lanes=new Map();
  slots.slice(old,shown).forEach((slot,index)=>{
   if(!lanes.has(slot.column))lanes.set(slot.column,[]);
   const lane=lanes.get(slot.column);
   const from=lane.length?Math.max(-height,slot.bottom-39):-height-index%4*5;
   lane.push({slot,y:from,vy:48+index%4*9,angle:index*.45,delay:(index%9)*29});
  });
  let frame=0,last=performance.now();
  const started=last;
  canvas.classList.add('coins-falling');
  state.finish=()=>{
   cancelAnimationFrame(frame);state.finish=null;
   paint(slots.slice(0,shown));canvas.classList.remove('coins-falling');
  };
  function tick(now){
   const dt=Math.min(.036,(now-last)/1000);
   last=now;
   for(const [column,lane] of lanes){
    const coin=lane[0];
    if(now-started<coin.delay)continue;
    coin.vy+=580*dt;coin.y+=coin.vy*dt;coin.angle+=dt*10;
    if(coin.y>=coin.slot.bottom&&coin.vy>0){
     coin.y=coin.slot.bottom;coin.vy*=-.29;
     if(Math.abs(coin.vy)<19){
      settled.push(coin.slot);lane.shift();
      if(!lane.length)lanes.delete(column);
     }
    }
   }
   if(!lanes.size){state.finish();return;}
   paint(settled);
   for(const [coin] of lanes.values()){
    if(now-started>=coin.delay){
     const width=Math.max(3,Math.round(sprite.width*Math.abs(Math.cos(coin.angle))));
     drawCoin(ctx,coin.slot.x,coin.y,width);
    }
   }
   frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
 }
 return {draw,value,capacity};
})();
