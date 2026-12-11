'use strict';
globalThis.FestivalArcadeView=(()=>{
 const {el,painter,tree}=ScoutGame;
 const arcade=FestivalArcade;
 const labels={up:['↑','Arriba'],left:['←','Izquierda'],down:['↓','Abajo'],right:['→','Derecha']};
 const keyMap={ArrowUp:'up',ArrowLeft:'left',ArrowDown:'down',ArrowRight:'right',' ':'hit'};
 let game=null,frame=0,timer=0;
 function stop(){
  cancelAnimationFrame(frame);clearTimeout(timer);game=null;
  el('miniCountdown').hidden=true;
 }
 function tick(){return Math.floor((performance.now()-game.starts)/arcade.tickMs);}
 function input(command){
  if(!game||game.sent||!arcade.games[game.challenge.kind].keys.includes(command))return;
  const now=tick();
  if(now<0||now>=arcade.length||game.inputs.at(-1)?.[0]===now)return;
  game.inputs.push([now,command]);
 }
 document.addEventListener('keydown',event=>{
  const command=keyMap[event.key];
  if(!command||!game||game.sent||!arcade.games[game.challenge.kind].keys.includes(command))return;
  if(event.target.closest?.('input,select,textarea'))return;
  if(command==='hit'&&event.target.closest?.('button:not(#miniControls button),a,summary'))return;
  event.preventDefault();input(command);
 });
 function avatar(rect,x,y,color,time,scale=.8,{pose='idle',direction=1}={}){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frame=reduced?0:Math.floor(time/1.5);
  const bob=reduced||pose==='idle'?0:frame%2;
  FestivalCharacters.draw(rect,x,y-bob,color,{scale:scale*.76,frame,pose:reduced?'idle':pose,direction});
 }
 function landscape(rect,{engine,color},time){
  const night=engine==='lantern'||engine==='flags';
  rect(0,0,240,128,night?'#263b4a':'#83a98a');
  rect(0,64,240,64,night?'#3e5b46':'#658852');
  rect(0,58,240,6,color);
  rect(208,12,13,12,night?'#dce4c5':'#f8e0a1');
  for(let i=0;i<60;i++)rect(i*71%240,66+i*29%61,2+i%3,1,i%2?'#7b975d':'#4c724b');
  [7,20,223,236].forEach((x,index)=>tree(rect,x,64+(index%2)*11));
  if(night)for(let i=0;i<16;i++)rect(i*53%240,4+i*17%41,1+Number((i+time)%5===0),1,'#e1dcc1');
 }
 function paintAcorns(rect,simulation,time,color,config){
  for(let y=0;y<4;y++)for(let x=0;x<6;x++){
   rect(24+32*x,4+30*y,30,28,(x+y)%2?'#56764b':'#466b43');
  }
  const {x,y}=simulation.target;
  rect(34+x*32,12+y*30,12,12,'#e1a95e');
  rect(32+x*32,11+y*30,16,4,'#79563a');
  rect(38+x*32,8+y*30,5,4,'#76503a');
  if(config.shift){
   rect(32+x*32,10+y*30,16,13,'#ae805e');rect(38+x*32,10+y*30,3,13,'#e1ba86');
   const fast=config.fastBonus&&time%config.shift<config.shift/2;
   rect(25,2,188*(1-(time%config.shift)/config.shift),3,fast?'#ffe285':'#e7b66b');
  }
  if(arcade.goldenTarget(simulation.collected,config)){
   rect(33+x*32,12+y*30,15,12,'#f9d775');
   rect(38+x*32,8+y*30,5,20,'#fff0aa');
   rect(31+x*32,14+y*30,19,4,'#fff0aa');
  }
  rect(31+simulation.x*32,10+simulation.y*30,17,17,'#243f35');
  avatar(rect,34+simulation.x*32,4+simulation.y*30,color,time,.82,{pose:time-simulation.lastMove<5?'run':'idle',direction:simulation.heading});
 }
 function paintRiver(rect,challenge,simulation,time,color,config){
  const period=config.waveTicks??12;
  for(let lane=0;lane<5;lane++)rect(16+42*lane,0,39,128,lane%2?'#3b7987':'#326b80');
  for(let wave=0;wave<2;wave++){
   const current=Math.floor(time/period)+wave,{blocked,bonus}=arcade.wave(challenge.seed,current,config);
   const y=8+(time%period)*96/(period-1)-wave*103;
   for(const lane of blocked){rect(20+lane*42,y,31,9,'#795238');rect(22+lane*42,y+1,28,2,'#b28254');}
   rect(32+bonus*42,y,9,9,'#f3c477');
  }
  rect(23+simulation.lane*42,103,24,16,'#c8d690');
  avatar(rect,30+simulation.lane*42,93,color,time);
  if(simulation.mark&&time-simulation.mark.tick<4&&!simulation.mark.hit)rect(17+simulation.lane*42,102,4,16,'#e38d79');
 }
 function paintLantern(rect,challenge,simulation,time,config){
  const spot=arcade.zone(challenge.seed,simulation.attempt), position=arcade.meter(time,config);
  rect(23,50,194,25,'#4a6b55');
  for(let i=0;i<13;i++)rect(24+i*15,53,13,19,Math.abs(i-spot)<=(config.window??1)?'#e7b66b':'#335240');
  rect(27+position*15,49,7,27,'#f7f0c1');
  for(let i=0;i<Math.min(simulation.score,12);i++){
   const x=22+i*16;rect(x,87,10,14,'#e8ac63');rect(x+3,84,4,2,'#e4d7aa');
  }
  if(simulation.mark&&time-simulation.mark.tick<5)rect(112,29,16,9,simulation.mark.hit?'#a9d686':'#e08873');
 }
 function paintFlags(rect,challenge,simulation,time,config){
  const period=config.cueTicks??10;
  const cue=Math.floor(time/period), direction=arcade.signal(challenge.seed,cue);
  rect(86,20,68,70,'#456456');
  const shafts={up:[116,42,8,35],down:[116,34,8,35],left:[102,52,35,8],right:[103,52,35,8]};
  rect(...shafts[direction],'#ffda88');
  for(let i=0;i<13;i++){
   const width=2*i+1;
   if(direction==='up')rect(120-i,32+i,width,1,'#ffda88');
   if(direction==='down')rect(120-i,78-i,width,1,'#ffda88');
   if(direction==='left')rect(99+i,55-i,1,width,'#ffda88');
   if(direction==='right')rect(141-i,55-i,1,width,'#ffda88');
  }
  if(config.alternating){
   const reversed=arcade.signalTurn(cue,config)===2,ink='#ffe6a2';
   rect(168,42,37,26,'#304d3d');
   if(reversed){
    rect(179,54,15,3,ink);
    for(let i=0;i<5;i++){
     rect(176+i,55-i,1,1+2*i,ink);
     rect(197-i,55-i,1,1+2*i,ink);
    }
   }else{
    rect(179,51,15,3,ink);rect(179,57,15,3,ink);
   }
  }
  rect(43,106,154,6,'#466552');
  rect(43,106,154*(1-(time%period)/period),6,'#b9d984');
  if(simulation.mark&&time-simulation.mark.tick<4)rect(111,94,18,5,simulation.mark.hit?'#b9d984':'#e08873');
 }
 function paintMeadow(rect,challenge,simulation,time,color,config){
  const period=config.waveTicks??20;
  const wave=Math.floor(time/period), wanted=arcade.wanted(challenge.seed,wave);
  const palette=['#d0a570','#91bcaa','#c0a3ce'];
  function symbol(type,x,y,shade){
   if(type===0){rect(x-4,y,9,3,shade);rect(x-1,y-3,3,9,shade);}
   else if(type===1){rect(x-4,y-4,9,9,shade);rect(x-2,y-2,5,5,'#53716a');}
   else{rect(x-1,y-4,3,3,shade);rect(x-4,y-1,9,3,shade);rect(x-1,y+2,3,3,shade);}
  }
  const bonus=config.bonusClearing?arcade.clearingBonus(challenge.seed,wave):null;
  for(let y=0;y<4;y++)for(let x=0;x<6;x++){
   const type=arcade.clearings(challenge.seed,wave,x,y),left=24+32*x,top=26+24*y;
   rect(left,top,29,21,palette[type]);
   if(x===bonus?.x&&y===bonus.y){
    rect(left,top,29,2,'#ffe28b');rect(left,top+19,29,2,'#ffe28b');
    rect(left,top,2,21,'#ffe28b');rect(left+27,top,2,21,'#ffe28b');
   }
   symbol(type,left+14,top+9,'#354a42');
  }
  rect(84,4,71,16,'#304d3d');symbol(wanted,120,11,palette[wanted]);
  rect(26,3,51*(1-(time%period)/period),4,'#f3d09a');
  avatar(rect,33+simulation.x*32,23+simulation.y*24,color,time,.82,{pose:time-simulation.lastMove<5?'run':'idle',direction:simulation.heading});
 }
 function paintPuddles(rect,challenge,simulation,time,color,config){
  const period=config.waveTicks??20,wave=Math.floor(time/period);
  const art=arcade.games[challenge.kind].art;
  rect(12,83,216,31,'#af9064');rect(12,107,216,4,'#74684a');
  for(let i=0;i<34;i++)rect(14+(i*29+210-time*2%210)%210,88+i*13%17,3,1,'#c5a479');
  for(let next=0;next<=1;next++){
   const cue=(wave+next)*period+arcade.puddle(challenge.seed,wave+next,config);
   const x=66+(cue-time)*10;
   if(x<-22||x>245)continue;
   if(art==='puddle'){
    rect(x,96,23,6,'#518e9f');rect(x+4,98,15,2,'#9cc7c8');
   }else{
    const h=arcade.hurdleHeight(config)+4;
    rect(x-3,104,22,3,'#6a543f');rect(x,104-h,3,h,'#4c3b31');rect(x+15,104-h,3,h,'#4c3b31');
    rect(x+1,105-h,15,4,art==='fence'?'#dca465':'#ad8051');
    rect(x+2,106-h,13,1,'#f3d09a');rect(x+2,110-h,13,2,'#937454');
   }
  }
  const jump=arcade.jumpHeight(time-simulation.jump);
  rect(61,104,Math.max(7,20-jump/2),3,'#735e47');
  avatar(rect,62,73-jump,color,time,1.05,{pose:jump?'jump':'run'});
  if(simulation.mark&&time-simulation.mark.tick<4)rect(59,64-Math.round(jump),23,4,simulation.mark.hit?'#b9d984':'#e08873');
 }
 function draw(time){
  const {challenge,inputs,color}=game,rect=painter(el('miniCanvas'));
  const current=Math.max(0,Math.min(time,arcade.length-1));
  const simulation=arcade.simulate(challenge,inputs,current);
  const selected=arcade.games[challenge.kind],{engine,config}=selected;
  landscape(rect,selected,current);
  if(engine==='acorns')paintAcorns(rect,simulation,current,color,config);
  else if(engine==='river')paintRiver(rect,challenge,simulation,current,color,config);
  else if(engine==='meadow')paintMeadow(rect,challenge,simulation,current,color,config);
  else if(engine==='puddles')paintPuddles(rect,challenge,simulation,current,color,config);
  else{
   if(engine==='flags')paintFlags(rect,challenge,simulation,current,config);
   else paintLantern(rect,challenge,simulation,current,config);
   avatar(rect,30,95,color,current);
  }
  const countdown=el('miniCountdown');
  const label=time<0?String(Math.ceil(-time/10)):time<3?'¡Ya!':'';
  countdown.hidden=!label;
  if(countdown.textContent!==label)countdown.textContent=label;
  const seconds=Math.max(0,Math.ceil((arcade.length-Math.max(0,time))/10));
  el('miniClock').textContent=time<0?'':seconds+' s · '+simulation.score+' puntos';
 }
 function finish(){
  if(!game||game.sent)return;
  game.sent=true;clearTimeout(timer);cancelAnimationFrame(frame);
  draw(arcade.length);
  for(const button of el('miniControls').children)button.disabled=true;
  game.submit(game.inputs);
 }
 function loop(){
  if(!game||game.sent)return;
  const time=tick();
  if(time>=arcade.length){finish();return;}
  draw(time);frame=requestAnimationFrame(loop);
 }
 function show(round,challenge,submit,color='#edb573'){
  if(game?.round===round)return;
  stop();
  game={round,challenge,submit,color,starts:performance.now()+4000,inputs:[],sent:false};
  el('miniCanvas').hidden=false;
  el('challenge').scrollIntoView({block:'nearest'});
  const controls=el('miniControls'),keys=arcade.games[challenge.kind].keys;
  controls.classList.toggle('dpad',!keys.includes('hit'));
  controls.replaceChildren(...keys.map(command=>{
   const button=document.createElement('button');
   button.dataset.dir=command;
   if(command==='hit')button.textContent=arcade.games[challenge.kind].engine==='puddles'?'Saltar':'Encender';
   else {button.textContent=labels[command][0];button.setAttribute('aria-label',labels[command][1]);}
   button.onclick=()=>input(command);return button;
  }));
  timer=setTimeout(finish,4000+arcade.length*arcade.tickMs+60);
  loop();
 }
 return {show,stop};
})();
