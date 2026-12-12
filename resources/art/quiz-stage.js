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
 const pilePositions=[[13,54],[147,54],[28,59],[132,59],[11,61],[149,61],[42,62],[118,62],[54,63],[106,63],[67,63],[93,63]];
 function drawPrize(canvas,total){
  if(canvas.dataset.amount===String(total))return;
  canvas.dataset.amount=String(total);
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if(total===0)return;
  const glow=ctx.createLinearGradient(0,0,0,64);
  glow.addColorStop(0,'#dfa04b00');
  glow.addColorStop(1,'#dfa04b'+Math.floor(10+5*Math.log10(total)).toString(16).padStart(2,'0'));
  ctx.fillStyle=glow;ctx.fillRect(0,0,160,64);
  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  let remaining=total,pile=0;
  for(const {value,width,edge,face,shine} of coins){
   let count=Math.floor(remaining/value);
   remaining%=value;
   while(count){
    const stack=Math.min(count,5),[x,y]=pilePositions[pile++];
    const left=x-Math.floor(width/2);
    rect(left-1,y,width+2,2,'#192b25');
    for(let layer=0;layer<stack;layer++){
     const top=y-5-layer*4;
     rect(left+2,top,width-4,5,edge);
     rect(left,top+1,width,3,edge);
     rect(left+1,top+1,width-2,2,face);
     rect(left+3,top,width-6,1,shine);
     rect(left+2,top+1,2,1,shine);
    }
    count-=stack;
   }
  }
  for(const [x,y] of [[10,23],[150,19],[32,30],[128,26]].slice(0,Math.floor(Math.log10(total))-1)){
   rect(x-2,y,5,1,'#edc473');rect(x,y-2,1,5,'#edc473');
  }
 }
 document.querySelectorAll('[data-quiz-scene]').forEach(canvas=>draw(canvas,canvas.dataset.quizScene==='cover'));
 return {drawPrize};
})();
