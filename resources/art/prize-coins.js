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
 function addLayer(ctx,count,pileCount){
  if(!count)return;
  const {width,height}=dimensions(pileCount);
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
  previous?.finish?.();
  const old=previous?.count??0,history=previous?.history||new Map();
  const bitmap=surface(canvas.width,canvas.height),pile=bitmap.getContext('2d');
  const state={count,history,bitmap,finish:null};
  states.set(canvas,state);
  canvas.dataset.amount=String(amount);canvas.dataset.coins=String(count);
  const ctx=canvas.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  function paint(){
   ctx.clearRect(0,0,canvas.width,canvas.height);
   ctx.drawImage(bitmap,0,0);
  }
  if(count<=old){
   const saved=history.get(count);
   if(saved)pile.drawImage(saved,0,0);
   else addLayer(pile,count,count);
   for(const stored of history.keys())if(stored>=count)history.delete(stored);
   history.set(count,bitmap);paint();return;
  }
  if(previous)pile.drawImage(previous.bitmap,0,0);
  if(!animate){
   addLayer(pile,count-old,count);history.set(count,bitmap);paint();return;
  }
  const motionCount=Math.min(maxFalling,count-old),bulk=count-old-motionCount;
  let packAdded=false,frame=0,resting=0,last=performance.now();
  const started=last;
  const falling=Array.from({length:motionCount},(_,index)=>({
   x:center+(index*13%31)-15,y:-8-index%3*6,
   vx:(index*73%63)-31,vy:12+index%4*7,
   angle:index*.4,spin:(index%2?-1:1)*(3+index%5),
   delay:index*Math.min(45,590/motionCount),settled:false
  }));
  function addBulk(){
   if(packAdded)return;
   addLayer(pile,bulk,count);packAdded=true;
  }
  function settle(coin){
   if(coin.settled)return;
   coin.settled=true;
   drawToken(pile,coin);
   resting++;
  }
  state.finish=()=>{
   cancelAnimationFrame(frame);
   addBulk();
   for(const coin of falling){
    if(coin.settled)continue;
    coin.y=ground(old+bulk+resting,coin.x);
    settle(coin);
   }
   history.set(count,bitmap);
   state.finish=null;
   paint();canvas.classList.remove('coins-falling');
  };
  canvas.classList.add('coins-falling');
  function tick(now){
   const elapsed=now-started,dt=Math.min(.036,(now-last)/1000);
   last=now;
   for(const coin of falling){
    if(elapsed<coin.delay||coin.settled)continue;
    coin.vy+=455*dt;coin.y+=coin.vy*dt;coin.x+=coin.vx*dt;coin.angle+=coin.spin*dt;
    if(coin.x<163||coin.x>243){
     coin.x=Math.max(163,Math.min(243,coin.x));coin.vx*=-.42;
    }
    const contact=ground(old+(packAdded?bulk:0)+resting,coin.x);
    if(coin.y>=contact&&coin.vy>0){
     coin.y=contact;
     addBulk();
     coin.vy*=-.41;coin.vx*=.66;coin.spin*=.48;
     if(Math.abs(coin.vy)<19)settle(coin);
    }
   }
   if(resting===motionCount||elapsed>2750){state.finish();return;}
   paint();
   for(const coin of falling)if(elapsed>=coin.delay&&!coin.settled)drawToken(ctx,coin);
   frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
 }
 return {draw,value};
})();
