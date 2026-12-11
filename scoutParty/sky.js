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
  for(let y=0;y<110;y+=5)rect(0,y,160,5,skyColor(Math.max(0,points-(y/110)*1.5)));
  const ground=Math.round(65+points*9);
  if(ground<140){
   for(let x=0;x<160;x++){
    const distant=Math.round(ground-20-Math.sin(x/22)*8-Math.sin(x/13)*5);
    const near=Math.round(ground-9-Math.cos(x/31)*7);
    rect(x,distant,1,ground-distant,'#618a7c');
    rect(x,near,1,ground-near,'#577c61');
   }
   rect(0,ground,160,55,'#78945d');
   [8,19,29,47,105,117,127,148,158].forEach((x,i)=>tree(rect,x,ground+3+i%3*3,'#486f55'));
   for(let i=0;i<110;i++){
    const x=(i*37)%160,y=ground+3+(i*19)%48;
    rect(x,y,2+i%4,1,i%4===0?'#99ad71':'#6b8955');
   }
   for(let y=0;y<42;y++){
    const x=Math.round(119+Math.sin(y/13)*8-y*.52),width=3+Math.floor(y/5);
    rect(x,ground+y,width+2,1,'#789781');
    rect(x+1,ground+y,width,1,y%4?'#5e8e94':'#87b6b1');
   }
   [6,29,140,154].forEach((x,i)=>tree(rect,x,ground+22+i%2*4,'#385d4c'));
   for(const [x,y,tint] of [[11,32,'#d7c58c'],[24,35,'#c4c8a9'],[34,25,'#d9b8a2'],[47,41,'#d4c284'],[140,28,'#d7c58c'],[149,37,'#d9b8a2']]){
    rect(x,ground+y+2,1,3,'#52714d');rect(x-1,ground+y,3,2,tint);
   }
  }
  if(points<19){
   const y=Math.round(12+points*2),sun=points>11?'#f0d7b6':'#f5d399';
   rect(114,y,16,15,sun);rect(117,y-3,10,3,sun);rect(117,y+15,10,3,sun);
  }
  if(points<3){clouds(rect,22,18+(frame%34),36);clouds(rect,34,72+(frame%18),27);}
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
