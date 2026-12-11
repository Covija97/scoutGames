'use strict';
globalThis.FestivalCharacters=(()=>{
 const {painter}=ScoutGame;
 const colors=['#edb573','#8bcbae','#d6abd9','#92bce1'];
 function draw(rect,x,y,shirt,{host=false,scale=1,frame=0,mood='neutral'}={}){
  const paint=(a,b,w,h,color)=>rect(Math.round(x+a*scale),Math.round(y+b*scale),Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)),color);
  const dark='#25262c',hair='#5b4339',skin='#edac76';
  paint(4,2,18,3,dark);paint(2,5,22,17,dark);
  paint(4,5,18,14,skin);paint(4,4,18,4,hair);paint(5,8,7,2,hair);paint(18,8,4,2,hair);
  const blink=host&&frame%29===13;
  const wide=host&&mood==='sorpresa';
  if(blink){
   paint(7,12,3,1,dark);paint(16,12,3,1,dark);
  }else{
   paint(7,10,3,wide?5:4,'#fff0d3');paint(16,10,3,wide?5:4,'#fff0d3');
   paint(8,11,2,2,dark);paint(17,11,2,2,dark);
  }
  if(host){
   const brow=wide?8:9;
   paint(6,brow,4,1,dark);paint(16,brow,4,1,dark);
   if(mood==='intriga')paint(16,8,4,1,dark);
  }
  paint(5,15,3,2,'#d7896b');paint(19,15,2,2,'#d7896b');
  if(host&&mood==='sorpresa'){
   paint(12,15,3,4,'#85443b');paint(13,16,1,2,'#382d30');
  }else if(host&&mood==='alegria'){
   paint(10,15,7,3,'#83463b');paint(11,15,5,1,'#fff1d2');paint(11,17,5,1,'#c87362');
  }else paint(11,16,5,frame%3===0&&host?2:1,'#8e473f');
  paint(2,20,22,12,dark);paint(4,21,18,10,host?'#41485f':shirt);paint(3,25,3,5,skin);paint(20,25,3,5,skin);
  paint(8,21,10,2,'#fff7ef');paint(9,23,8,2,'#fff7ef');paint(11,25,4,2,'#fff7ef');
  paint(9,21,8,1,'#814caa');paint(10,22,6,2,'#814caa');paint(12,24,2,2,'#814caa');
  paint(6,31,5,6,dark);paint(15,31,5,6,dark);paint(4,36,8,2,dark);paint(14,36,8,2,dark);
  if(host){
   paint(5,23,3,7,'#30364a');paint(18,23,3,7,'#30364a');
   paint(6,23,2,5,'#64718c');paint(18,23,2,5,'#64718c');
   paint(9,26,8,4,'#eee4d0');paint(12,26,2,4,'#a46cba');
   paint(18,28,3,1,'#e4ad55');paint(14,29,1,1,'#d9b677');
   paint(2,3,22,2,'#e1a95e');paint(4,0,17,3,'#a9653d');paint(8,1,7,1,'#ffe0a2');
   paint(23,22,8,5,dark);paint(23,23,6,4,skin);paint(27,16,3,10,'#483f4a');
   paint(25,11,7,7,dark);paint(26,12,5,4,'#abb4bc');paint(27,13,3,1,'#ecf0dd');
   if(frame%3===0){paint(22,9,2,2,'#ffe087');paint(26,6,2,2,'#ffe087');}
  }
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
