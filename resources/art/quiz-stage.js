'use strict';
globalThis.ScoutQuizScene=(()=>{
 function draw(canvas,cover=false){
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  ctx.setTransform(canvas.width/300,0,0,canvas.height/112,0,0);
  function rect(x,y,width,height,color){
   ctx.fillStyle=color;ctx.fillRect(x,y,width,height);
  }
  function pine(x,y,width,tint){
   rect(x-2,y-14,4,14,'#5b483b');
   for(let layer=0;layer<5;layer++){
    const half=2+layer*width/5,top=y-50+layer*8;
    rect(x-half,top,half*2,9,tint);
    rect(x-half,top+2,half,2,'#496950');
   }
  }
  rect(0,0,300,112,'#2c4951');
  for(let i=0;i<70;i++)rect((i*71)%300,(i*13)%58,i%9===0?2:1,1,i%3===0?'#e7d5a5':'#88a79d');
  rect(229,12,17,17,'#e1cc91');rect(227,15,21,11,'#e1cc91');rect(239,11,12,10,'#2c4951');
  for(let x=0;x<300;x+=3){
   const rise=Math.floor(8*Math.cos(x/27));
   rect(x,60+rise,3,53-rise,'#39584c');
  }
  [4,27,54,104,181,267,293].forEach((x,index)=>pine(x,84+index%3*3,11+index%4*3,'#25463c'));
  rect(0,89,300,23,'#33553f');
  for(let i=0;i<85;i++)rect((i*29+7)%300,90+(i*7)%21,2+i%4,1,i%2?'#587350':'#41664e');
  rect(27,102,246,7,'#192e29');rect(27,98,246,5,'#8e674b');rect(34,95,232,3,'#bc8b5b');
  rect(35,0,4,97,'#76523d');rect(261,0,4,97,'#76523d');
  for(let i=0;i<13;i++){
   const x=38+i*18,y=9+Math.round(Math.sin(i/12*Math.PI)*12);
   rect(x,y,18,2,'#765e46');rect(x+5,y+2,5,4,'#e0ab67');rect(x+6,y+4,3,2,'#fff0ad');
  }
  if(cover){
   for(let pile=0;pile<3;pile++){
    const x=181+pile*15;
    for(let coin=0;coin<3+pile;coin++){
     const y=95-coin*3;
     rect(x,y,11,3,'#d99b48');rect(x+1,y,9,1,'#ffdea1');
    }
   }
  }
  rect(144,54,20,20,'#203a31');rect(149,57,9,2,'#ffd991');rect(156,59,3,5,'#ffd991');
  rect(153,63,5,2,'#ffd991');rect(151,65,3,3,'#ffd991');rect(151,70,3,2,'#ffd991');
 }
 const coins=[
  {value:100000,width:24,edge:'#a96027',face:'#f9c860',shine:'#fff4b1'},
  {value:10000,width:20,edge:'#94532c',face:'#dfa24c',shine:'#ffdf9a'},
  {value:1000,width:16,edge:'#4c6b58',face:'#a3b696',shine:'#dfebbc'},
  {value:100,width:13,edge:'#84502f',face:'#cd924d',shine:'#f5cf83'},
  {value:10,width:10,edge:'#795039',face:'#b77e4f',shine:'#e0b07c'},
  {value:1,width:8,edge:'#674637',face:'#a56f48',shine:'#dea675'}
 ];
 const pilePositions=[[187,95],[203,95],[219,95],[192,89],[210,89],[233,95],[176,95],[197,83],[218,83],[182,88],[229,88],[210,77]];
 const piles=new WeakMap();
 function tokens(total){
  const result=[];
  let pile=0;
  for(const coin of coins){
   let count=Math.floor(total/coin.value);
   total%=coin.value;
   while(count){
    const stack=Math.min(count,5),[x,y]=pilePositions[pile++];
    for(let i=0;i<stack;i++)result.push({coin,x,y:y-i*4});
    count-=stack;
   }
  }
  return result;
 }
 function coinSprite(rect,coin,x,y){
  const {width,edge,face,shine}=coin,left=Math.round(x-width/2),top=Math.round(y-5);
  rect(left+2,top,width-4,5,edge);
  rect(left,top+1,width,3,edge);
  rect(left+1,top+1,width-2,2,face);
  rect(left+3,top,width-6,1,shine);
  rect(left+2,top+1,2,1,shine);
 }
 function drawPrize(canvas,total,animate=false){
  const previous=piles.get(canvas);
  if(previous?.total===total)return;
  if(previous)cancelAnimationFrame(previous.frame);
  const old=previous?.total??0,state={total,frame:0};
  piles.set(canvas,state);canvas.dataset.amount=String(total);
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const settled=tokens(total);
  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  function paint(displayed){
   ctx.clearRect(0,0,canvas.width,canvas.height);
   displayed.forEach(({coin,x,y})=>coinSprite(rect,coin,x,y));
  }
  if(!animate||total<=old){paint(settled);return;}
  const base=tokens(old);
  const falling=tokens(total-old).map(({coin},index)=>{
   const landing=settled[index%settled.length];
   return {coin,x:landing.x,y:landing.y,delay:index*36,offset:(index%2?-1:1)*(8+index%4*4)};
  });
  const start=performance.now(),fallTime=475,bounceTime=130;
  const duration=falling.at(-1).delay+fallTime+bounceTime;
  function drop(now){
   const elapsed=now-start;
   if(elapsed>=duration){paint(settled);state.frame=0;return;}
   paint(base);
   for(const {coin,x,y,delay,offset} of falling){
    const age=elapsed-delay;
    if(age<0)continue;
    const fall=Math.min(1,age/fallTime);
    const bounce=age<fallTime?0:Math.min(1,(age-fallTime)/bounceTime);
    const altitude=-5+(y+5)*fall**2-5*Math.sin(bounce*Math.PI);
    coinSprite(rect,coin,x+offset*(1-fall),altitude);
   }
   state.frame=requestAnimationFrame(drop);
  }
  state.frame=requestAnimationFrame(drop);
 }
 document.querySelectorAll('[data-quiz-scene]').forEach(canvas=>draw(canvas,canvas.dataset.quizScene==='cover'));
 return {drawPrize};
})();
