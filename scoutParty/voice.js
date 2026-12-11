'use strict';
globalThis.FestivalVoice=(()=>{
 const button=document.getElementById('presenterVoice');
 const status=document.getElementById('presenterVoiceStatus');
 const style=document.getElementById('presenterVoiceStyle');
 const Audio=window.AudioContext||window.webkitAudioContext;
 const preference='scoutgames-festival-voice',stylePreference=preference+'-style';
 let enabled=true,active=false,current=null,context=null,resume=null,synthesizer=null,source=null;
 let generation=0,tail=Promise.resolve(),startedAt=0;
 try{
  enabled=localStorage.getItem(preference)!=='off';
  if(localStorage.getItem(stylePreference)==='castellano')style.value='castellano';
 }catch{}

 function refresh(){
  button.setAttribute('aria-pressed',String(active));
  button.textContent=active?'Silenciar voz':'Activar voz';
 }
 function stop(){
  generation++;tail=Promise.resolve();
  if(source){source.stop();source=null;}
 }
 function loadVoice(){
  if(!synthesizer){
   status.textContent='Cargando la voz de Tejo…';status.hidden=false;
   synthesizer=import('./pico-voice.js?v=1').then(module=>module.createSpanishVoice()).catch(error=>{
    synthesizer=null;throw error;
   });
  }
  return synthesizer;
 }
 function playbackError(ticket){
  if(generation!==ticket)return;
  stop();active=false;refresh();
  status.textContent='No se ha podido cargar el audio de Tejo. Pulsa «Activar voz» para reintentarlo.';
  status.hidden=false;
 }
 async function narration(text){
  const synthesize=await loadVoice();
  const message=text.replaceAll('«=»','el signo igual').replaceAll('«↔»','la flecha de doble sentido')
   .replace(/[\u0000<>]/g,' ');
  const chunks=synthesize(message);
  const length=chunks.reduce((total,part)=>total+part.length,0);
  if(!length)throw new Error('No se generó audio');
  const buffer=context.createBuffer(1,length,16000),samples=buffer.getChannelData(0);
  let offset=0;
  for(const chunk of chunks){
   for(const sample of chunk)samples[offset++]=sample/32768;
  }
  return buffer;
 }
 function play({text,mood},queue=false){
  if(!queue)stop();
  const ticket=generation;
  tail=tail.then(async()=>{
   await resume;
   if(ticket!==generation)return;
   const spoken=style.value==='castellano';
   const buffer=spoken?await narration(text):FestivalCharacterVoice.render(context,text,mood);
   if(ticket!==generation)return;
   const next=context.createBufferSource();
   next.buffer=buffer;
   if(spoken){
    next.playbackRate.value=mood==='neutral'?1:1.04;
    next.detune.value=mood==='sorpresa'?100:mood==='intriga'?-95:0;
   }
   next.connect(context.destination);
   status.hidden=true;
   await new Promise(done=>{
    next.onended=()=>{
     next.disconnect();
     if(source===next)source=null;
     done();
    };
    next.start();source=next;startedAt=context.currentTime;
   });
  }).catch(()=>playbackError(ticket));
 }
 function talking(){
  if(!source)return false;
  const {buffer}=source;
  const speed=source.playbackRate.value*2**(source.detune.value/1200);
  const sample=Math.floor((context.currentTime-startedAt)*speed*buffer.sampleRate);
  const data=buffer.getChannelData(0);
  for(let offset=0;offset<320&&sample+offset<data.length;offset+=13){
   if(Math.abs(data[sample+offset])>.055)return true;
  }
  return false;
 }
 function activate(){
  if(!Audio||!enabled||active)return;
  try{
   context??=new Audio();
   resume=context.resume();
   active=true;refresh();
   if(current)play(current);
  }catch{playbackError(generation);}
 }
 function announce(text,mood,phase,round){
  if(current?.text===text&&current.phase===phase&&current.round===round)return;
  const queue=(current?.phase==='roulette'&&phase==='ready'&&current.round===round)||
   (current?.phase==='recap'&&phase==='recap'&&current.round===round)||
   (current?.phase==='welcome'&&phase==='lobby');
  current={text,mood,phase,round};
  if(active)play(current,queue);
 }
 if(Audio){
  button.hidden=false;style.hidden=false;
  style.onchange=()=>{
   try{localStorage.setItem(stylePreference,style.value);}catch{}
   if(active&&current){status.hidden=true;play(current);}
  };
  button.onclick=()=>{
   enabled=!active;
   try{localStorage.setItem(preference,enabled?'on':'off');}catch{}
   if(enabled){activate();return;}
   active=false;stop();status.hidden=true;refresh();
  };
  window.addEventListener('pagehide',stop);
 }
 return {activate,announce,talking};
})();
