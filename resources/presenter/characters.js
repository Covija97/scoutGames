'use strict';
globalThis.FestivalCharacters=(()=>{
 const {painter}=ScoutGame;
 const colors=['#edb573','#8bcbae','#d6abd9','#92bce1'];
 const scarf=[
  'ppp........ppp',
  'rppp......pppr',
  '.rppp....pppr.',
  '..rppp..pppr..',
  '...rppppppr...',
  '....rkkkkr....',
  '.....dkdd.....',
  '....rppppr....',
  '....rppppr....',
  '...rpr..rpr...',
  '...rr....rr...'
 ];
 const scarfColors={p:'#814caa',d:'#58336f',k:'#ae78cd',r:'#fff7ef'};
 const microphone=[
  '..dddd..',
  '.dhslsd.',
  'dhlslsdd',
  'dslhlsdd',
  'dlslsldd',
  'dshlsddd',
  '.dsssdd.',
  '..dbdd..',
  '..dgbd..',
  '..dggd..',
  '..dcbd..',
  '..dbbd..',
  '..dcbd..',
  '..dcbd..',
  '..dddd..'
 ];
 const micColors={d:'#202830',h:'#e9ead8',l:'#a8bdc2',s:'#627985',b:'#47545e',g:'#d7a45e',c:'#6d7f85'};
 function draw(rect,x,y,shirt,{host=false,scale=1,frame=0,mood='neutral',pose='idle',direction=1,talking=false}={}){
  const paint=(a,b,w,h,color)=>{
  const left=direction<0?26-a-w:a;
  const x1=Math.round(x+left*scale),y1=Math.round(y+b*scale);
  rect(x1,y1,Math.max(1,Math.round(x+(left+w)*scale)-x1),Math.max(1,Math.round(y+(b+h)*scale)-y1),color);
 };
  const dark='#25262c',hair='#5b4339',skin='#edac76';
  paint(4,2,18,3,dark);paint(2,5,22,17,dark);
  paint(4,5,18,14,skin);paint(4,4,18,4,hair);paint(5,8,7,2,hair);paint(18,8,4,2,hair);
  const blink=host&&frame%29===13;
  const wide=host&&mood==='sorpresa';
  if(blink){
   paint(7,12,3,1,dark);paint(16,12,3,1,dark);
  }else{
   if(scale<.8){
    paint(6,10,4,4,dark);paint(16,10,4,4,dark);
   }else{
    paint(6,10,5,wide?5:4,'#fff0d3');paint(15,10,5,wide?5:4,'#fff0d3');
    paint(8,11,2,2,dark);paint(17,11,2,2,dark);
   }
  }
  if(host){
   const brow=wide?8:9;
   paint(6,brow,4,1,dark);paint(16,brow,4,1,dark);
   if(mood==='intriga')paint(16,8,4,1,dark);
  }
  paint(5,15,3,2,'#d7896b');paint(19,15,2,2,'#d7896b');
  if(pose==='weep'){
   paint(6,9,4,1,dark);paint(16,9,4,1,dark);
   paint(11,17,5,1,'#87463d');paint(12,16,3,1,'#87463d');
   const tear=frame%4;
   paint(7,14+tear,2,2,'#83d8f6');paint(18,13+(tear+2)%4,2,2,'#bdeaff');
  }else if(pose==='cheer'){
   paint(9,15,8,3,'#86443e');paint(10,15,6,1,'#fff1d2');
  }else if(host&&talking){
   const width=frame%2?5:3,left=13-Math.floor(width/2);
   paint(left,15,width,4,'#85443b');paint(left+1,17,width-2,1,'#c87362');
  }else if(host&&mood==='sorpresa'){
   paint(12,15,3,4,'#85443b');paint(13,16,1,2,'#382d30');
  }else if(host&&mood==='alegria'){
   paint(10,15,7,3,'#83463b');paint(11,15,5,1,'#fff1d2');paint(11,17,5,1,'#c87362');
  }else paint(11,16,5,1,'#8e473f');
  paint(2,20,22,12,dark);paint(4,21,18,10,host?'#41485f':shirt);const stride=pose==='run'?[1,0,-1,0][frame%4]:pose==='jump'?1:0;
  paint(3-stride*2,25-stride*2,3,5,skin);paint(20+stride*2,25+stride*2,3,5,skin);
  if(pose==='cheer'){
   paint(0,17,4,9,dark);paint(0,15,4,4,skin);paint(1,21,3,4,host?'#59647b':shirt);
   if(!host){
    paint(22,16,4,10,dark);paint(22,14,4,4,skin);paint(22,20,3,5,shirt);
   }
  }
  if(pose==='jump'){
   paint(6,31,5,4,dark);paint(15,30,5,5,dark);paint(3,34,8,2,dark);paint(17,33,7,2,dark);
  }else{
   paint(6-stride*3,31,5,6-Math.abs(stride),dark);paint(15+stride*3,31,5,6,dark);
   paint(4-stride*3,36-Math.abs(stride),8,2,dark);paint(14+stride*3,36,8,2,dark);
  }
  if(host){
   paint(5,23,3,7,'#30364a');paint(18,23,3,7,'#30364a');
   paint(6,23,2,5,'#64718c');paint(18,23,2,5,'#64718c');
   paint(9,23,8,7,'#eee4d0');
   paint(18,28,3,1,'#e4ad55');paint(14,29,1,1,'#d9b677');
   paint(2,3,22,2,'#e1a95e');paint(4,0,17,3,'#a9653d');paint(8,1,7,1,'#ffe0a2');
   const cheer=pose==='cheer';
   paint(21,cheer?20:24,7,5,dark);paint(22,cheer?21:25,5,3,'#59647b');
   const micY=cheer?5:talking?9:10;
   microphone.forEach((row,top)=>[...row].forEach((pixel,left)=>{
    if(micColors[pixel])paint(25+left,micY+top,1,1,micColors[pixel]);
   }));
   paint(26,micY+12,5,5,dark);paint(27,micY+13,3,3,skin);
   paint(27,micY+13,3,1,'#ffe0a2');paint(30,micY+14,1,2,'#c77d57');
   if(talking&&frame%3===0){paint(24,7,1,2,'#ffe087');paint(29,6,2,1,'#ffe087');}
  }
  scarf.forEach((row,top)=>[...row].forEach((pixel,left)=>{
   if(scarfColors[pixel])paint(6+left,20+top,1,1,scarfColors[pixel]);
  }));
 }
 function paint(canvas,shirt,options={}){
  const rect=painter(canvas);
  rect(0,0,canvas.width,canvas.height,'#00000000');
  const context=canvas.getContext('2d');
  if(context)context.clearRect(0,0,canvas.width,canvas.height);
  draw(rect,4,3,shirt,options);
 }
 return {colors,draw,paint};
})();
