'use strict';
globalThis.FestivalArcadeView=(()=>{
 const {el,painter}=ScoutGame;
 const arcade=FestivalArcade;
 const labels={up:'↑ Arriba',left:'← Izquierda',down:'↓ Abajo',right:'→ Derecha',hit:'Encender'};
 const keyMap={ArrowUp:'up',ArrowLeft:'left',ArrowDown:'down',ArrowRight:'right',' ':'hit'};
 let game=null,frame=0,timer=0;
 function stop(){
  cancelAnimationFrame(frame);clearTimeout(timer);game=null;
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
  event.preventDefault();input(command);
 });
 function paintAcorns(rect,simulation){
  for(let y=0;y<4;y++)for(let x=0;x<6;x++){
   rect(24+32*x,4+30*y,30,28,(x+y)%2?'#56764b':'#466b43');
  }
  const {x,y}=simulation.target;
  rect(34+x*32,12+y*30,12,12,'#e1a95e');
  rect(32+x*32,11+y*30,16,4,'#79563a');
  rect(38+x*32,8+y*30,5,4,'#76503a');
  rect(31+simulation.x*32,10+simulation.y*30,17,17,'#243f35');
  rect(33+simulation.x*32,12+simulation.y*30,13,13,'#c7e595');
 }
 function paintRiver(rect,challenge,simulation,time){
  for(let lane=0;lane<5;lane++)rect(16+42*lane,0,39,128,lane%2?'#3b7987':'#326b80');
  for(let wave=0;wave<2;wave++){
   const current=Math.floor(time/12)+wave,{blocked,bonus}=arcade.wave(challenge.seed,current);
   const y=8+(time%12)*8-wave*96;
   for(const lane of blocked){rect(20+lane*42,y,31,9,'#795238');rect(22+lane*42,y+1,28,2,'#b28254');}
   rect(32+bonus*42,y,9,9,'#f3c477');
  }
  rect(23+simulation.lane*42,103,24,16,'#c8d690');
  rect(27+simulation.lane*42,106,16,8,'#385740');
  if(simulation.mark&&time-simulation.mark.tick<4&&!simulation.mark.hit)rect(17+simulation.lane*42,102,4,16,'#e38d79');
 }
 function paintLantern(rect,challenge,simulation,time){
  const spot=arcade.zone(challenge.seed,simulation.attempt), position=arcade.meter(time);
  rect(23,50,194,25,'#4a6b55');
  for(let i=0;i<13;i++)rect(24+i*15,53,13,19,Math.abs(i-spot)<=1?'#e7b66b':'#335240');
  rect(27+position*15,49,7,27,'#f7f0c1');
  for(let i=0;i<Math.min(simulation.score,12);i++){
   const x=22+i*16;rect(x,87,10,14,'#e8ac63');rect(x+3,84,4,2,'#e4d7aa');
  }
  if(simulation.mark&&time-simulation.mark.tick<5)rect(112,29,16,9,simulation.mark.hit?'#a9d686':'#e08873');
 }
 function paintFlags(rect,challenge,simulation,time){
  const cue=Math.floor(time/10), direction=arcade.signal(challenge.seed,cue);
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
  rect(43,106,154,6,'#466552');
  rect(43,106,154*(1-(time%10)/10),6,'#b9d984');
  if(simulation.mark&&time-simulation.mark.tick<4)rect(111,94,18,5,simulation.mark.hit?'#b9d984':'#e08873');
 }
 function draw(time){
  const {challenge,inputs}=game,rect=painter(el('miniCanvas'));
  const current=Math.max(0,Math.min(time,arcade.length-1));
  const simulation=arcade.simulate(challenge,inputs,current);
  rect(0,0,240,128,'#273b32');
  if(challenge.kind==='acorns')paintAcorns(rect,simulation);
  else if(challenge.kind==='river')paintRiver(rect,challenge,simulation,current);
  else if(challenge.kind==='flags')paintFlags(rect,challenge,simulation,current);
  else paintLantern(rect,challenge,simulation,current);
  const seconds=time<0?'Empieza en '+Math.ceil(-time/10):Math.max(0,Math.ceil((arcade.length-time)/10))+' s';
  el('miniClock').textContent=seconds+' · '+simulation.score+' puntos';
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
 function show(round,challenge,submit){
  if(game?.round===round)return;
  stop();
  game={round,challenge,submit,starts:performance.now()+2400,inputs:[],sent:false};
  el('miniCanvas').hidden=false;
  el('challenge').scrollIntoView({block:'nearest'});
  el('miniControls').replaceChildren(...arcade.games[challenge.kind].keys.map(command=>{
   const button=document.createElement('button');button.textContent=labels[command];button.onclick=()=>input(command);return button;
  }));
  timer=setTimeout(finish,2400+arcade.length*arcade.tickMs+60);
  loop();
 }
 return {show,stop};
})();
