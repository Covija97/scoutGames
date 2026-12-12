'use strict';
globalThis.ScoutPrizeCoins=(()=>{
 const value=10,center=203,floor=94,maxFalling=44;
 const states=new WeakMap();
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
 function dimensions(count){
  const scale=Math.log10(count+1);
  return {width:8+scale*5.4,height:Math.min(28,scale*5.7)};
 }
 function ground(count,x){
  const {width,height}=dimensions(count);
  const position=Math.min(1,Math.abs(x-center)/width);
  return floor-height*(1-position**1.5);
 }
 function bakedPile(template,count){
  const bitmap=surface(template.width,template.height),ctx=bitmap.getContext('2d');
  if(!count)return bitmap;
  const {width,height}=dimensions(count);
  const visible=Math.min(46,Math.floor(count*.4)),inner=count-visible;
  let seed=812;
  for(let i=0;i<inner;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const level=Math.floor(i*height/inner),range=width*(1-.63*level/height);
   const x=center+((seed>>>16)/32768-1)*range;
   const y=floor-level-(seed%3);
   ctx.drawImage(sprite,Math.round(x)-4,Math.round(y)-6);
  }
  const rows=Math.min(visible,Math.max(1,Math.floor(height/4)));
  for(let row=0;row<rows;row++){
   const columns=Math.floor((row+1)*visible/rows)-Math.floor(row*visible/rows);
   const maxOffset=width*(.32+.6*(row+1)/rows);
   for(let column=0;column<columns;column++){
    const x=center+maxOffset*(2*(column+.5)/columns-1)+(column*5+row)%3;
    const y=floor-height+(row+1)*height/rows-(column+row)%3;
    ctx.drawImage(sprite,Math.round(x)-4,Math.round(y)-6);
   }
  }
  return bitmap;
 }
 function drawToken(ctx,coin){
  ctx.save();ctx.translate(Math.round(coin.x),Math.round(coin.y)-3);
  ctx.rotate(coin.angle);
  ctx.drawImage(sprite,-4,-3);
  ctx.restore();
 }
 function draw(canvas,amount,animate){
  const count=Math.floor(amount/value),previous=states.get(canvas);
  if(previous?.count===count)return;
  if(previous)cancelAnimationFrame(previous.frame);
  const old=previous?.count??0,state={count,frame:0,bitmap:null};
  states.set(canvas,state);
  canvas.dataset.amount=String(amount);canvas.dataset.coins=String(count);
  canvas.classList.remove('coins-falling');
  const ctx=canvas.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  function paint(background){
   ctx.clearRect(0,0,canvas.width,canvas.height);
   ctx.drawImage(background,0,0);
  }
  if(!animate||count<=old){
   state.bitmap=bakedPile(canvas,count);
   paint(state.bitmap);
   return;
  }
  const motionCount=Math.min(maxFalling,count-old);
  const bulk=count-motionCount;
  let base=previous?.bitmap||bakedPile(canvas,old),packAdded=false;
  const falling=Array.from({length:motionCount},(_,index)=>({
   x:center+(index*13%31)-15,y:-8-index%3*6,
   vx:(index*73%63)-31,vy:12+index%4*7,
   angle:index*.4,spin:(index%2?-1:1)*(3+index%5),
   delay:index*Math.min(45,590/motionCount),settled:false
  }));
  let resting=0,started=performance.now(),last=started;
  canvas.classList.add('coins-falling');
  function tick(now){
   const elapsed=now-started,dt=Math.min(.036,(now-last)/1000);
   last=now;
   paint(base);
   for(const coin of falling){
    if(elapsed<coin.delay)continue;
    if(!coin.settled){
     coin.vy+=455*dt;coin.y+=coin.vy*dt;coin.x+=coin.vx*dt;coin.angle+=coin.spin*dt;
     if(coin.x<163||coin.x>243){
      coin.x=Math.max(163,Math.min(243,coin.x));coin.vx*=-.42;
     }
     const contact=ground((packAdded?bulk:old)+resting,coin.x);
     if(coin.y>=contact&&coin.vy>0){
      coin.y=contact;
      if(!packAdded&&bulk>old){base=bakedPile(canvas,bulk);packAdded=true;}
      coin.vy*=-.41;coin.vx*=.66;coin.spin*=.48;
      if(Math.abs(coin.vy)<19){
       coin.settled=true;coin.angle*=.18;resting++;
      }
     }
    }
    drawToken(ctx,coin);
   }
   if(resting===motionCount||elapsed>2750){
    state.bitmap=bakedPile(canvas,count);
    paint(state.bitmap);
    canvas.classList.remove('coins-falling');
    return;
   }
   state.frame=requestAnimationFrame(tick);
  }
  state.frame=requestAnimationFrame(tick);
 }
 return {draw,value};
})();
