'use strict';
globalThis.FestivalSky=(()=>{
 const {painter,tree}=ScoutGame;
 const levels=[
  [0,[82,129,119]],[4,[106,161,182]],[8,[82,138,178]],
  [13,[67,92,155]],[18,[34,43,91]],[24,[16,23,56]]
 ];
 function skyColor(points){
  const next=levels.findIndex(([limit])=>limit>=points);
  if(next<=0)return 'rgb('+levels[next===0?0:levels.length-1][1].join(',')+')';
  const [low,a]=levels[next-1],[high,b]=levels[next],ratio=(points-low)/(high-low);
  return 'rgb('+a.map((value,i)=>Math.round(value+(b[i]-value)*ratio)).join(',')+')';
 }
 function clouds(rect,y,x,width){
  rect(x,y,width,4,'#e1ead2');rect(x+5,y-4,width-11,4,'#e1ead2');
  rect(x+10,y-7,width-21,3,'#e1ead2');rect(x+3,y+4,width-8,2,'#b1c9c3');
 }
 function draw(canvas,points,frame=0){
  const rect=painter(canvas);
  rect(0,0,160,110,skyColor(points));
  const ground=58+points*9;
  if(ground<135){
   rect(0,ground,160,55,'#678755');
   for(let i=0;i<75;i++)rect((i*37)%160,ground+3+(i*19)%48,3,1,i%2?'#83a063':'#52764d');
   [12,35,131,150].forEach((x,i)=>tree(rect,x,ground+14+i%2*8));
   for(let row=0;row<20;row++)rect(75-row,ground-9+row,row*2+1,1,'#e0ad6d');
   rect(71,ground+4,8,7,'#645040');
   rect(75,ground+43,21,3,'#574535');rect(82,ground+35,7,9,'#ed954e');
  }
  if(points<19)rect(114,12+points*2,16,15,points>11?'#f0d7b6':'#f5d399');
  if(points>=3&&points<18){
   clouds(rect,32+(points-3)*6,12+(frame%34),49);
   clouds(rect,18+(points-6)*4,77+(frame%39),39);
  }
  if(points>=3&&points<10){
   for(let i=0;i<3;i++){
    const x=(frame*3+i*37)%175-5,y=30+i*9+(points-4)*3;
    const wing=(frame+i)%2?2:0;
    rect(x,y-wing,3,1,'#374f54');rect(x+3,y+1,3,1,'#374f54');rect(x+6,y-wing,3,1,'#374f54');
   }
  }
  if(points>=7&&points<17){
   const x=(frame*4)%197-18,y=31+(points-8)*4;
   rect(x,y,21,3,'#e9ead3');rect(x+17,y-1,4,4,'#e9ead3');
   rect(x+6,y-4,9,3,'#afc9c8');rect(x+8,y+3,8,2,'#afc9c8');rect(x+20,y+1,3,1,'#e4ad68');
   for(let i=0;i<5;i++)rect(x-6-i*5,y+2,3,1,'#c9ddcf');
  }
  if(points>=13){
   const glow=points>=19?'#f0e2b4':'#a7b3d4';
   for(let i=0;i<39;i++)rect((i*47)%160,(i*19+Math.round(points*2))%106,1+Number((frame+i)%9===0),1,glow);
  }
  if(points>=18){
   rect(118,18,18,17,'#b9a2c3');rect(115,22,24,9,'#b9a2c3');
   rect(111,27,34,2,'#ead3b1');rect(115,25,26,1,'#ead3b1');
   const x=35+(frame%30);
   rect(x,28,8,6,'#a3bbcc');rect(x-6,29,6,3,'#627eaf');rect(x+8,29,6,3,'#627eaf');
  }
 }
 return {draw};
})();
