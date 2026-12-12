'use strict';
globalThis.FestivalVoice=(()=>{
 const header=document.querySelector('[data-presenter-controls]');
 header.innerHTML=`
  <strong>Tejo · Presentador</strong>
  <div class="presenter-audio">
   <select id="presenterVoiceStyle" aria-label="Estilo de voz de Tejo">
    <option value="personaje">Voz de personaje</option>
    <option value="castellano">Voz en castellano</option>
   </select>
   <button id="presenterVoice" type="button" aria-label="Voz del presentador" aria-pressed="false">Activar voz</button>
   <button id="presenterReplay" type="button" aria-label="Repetir el diálogo de Tejo" hidden>Repetir</button>
  </div>
  <audio id="presenterAudio" preload="none" hidden></audio>`;
 const button=document.getElementById('presenterVoice');
 const status=document.getElementById('presenterVoiceStatus');
 const style=document.getElementById('presenterVoiceStyle');
 const replay=document.getElementById('presenterReplay');
 const player=document.getElementById('presenterAudio');
 const sampleRate=16000;
 const speed=Number(header.dataset.voiceSpeed)||1;
 const spanishRate={neutral:1,alegria:1.04,intriga:1.04,sorpresa:1.04};
 const preference='scoutgames-festival-voice',stylePreference=preference+'-style';
 let enabled=true,active=false,current=null,synthesizer=null,loading=null;
 let generation=0,clip=null,tail=null;
 try{
  enabled=localStorage.getItem(preference)!=='off';
  if(localStorage.getItem(stylePreference)==='castellano')style.value='castellano';
 }catch{}

 function refresh(){
  button.setAttribute('aria-pressed',String(active));
  button.textContent=active?'Silenciar voz':'Activar voz';
  replay.hidden=!active;
 }
 function clearClip(){
  if(!clip)return;
  const previous=clip;
  clip=null;player.onended=null;player.onerror=null;player.pause();
  player.removeAttribute('src');player.load();URL.revokeObjectURL(previous.url);
  previous.finish();
 }
 function stop(){
  generation++;tail=null;clearClip();
 }
 function loadVoice(){
  if(!loading){
   loading=import('./pico-voice.js?v=1')
    .then(module=>module.createSpanishVoice())
    .then(synthesize=>{synthesizer=synthesize;})
    .catch(error=>{loading=null;throw error;});
  }
  return loading;
 }
 function playbackError(ticket,error){
  if(generation!==ticket)return;
  stop();active=false;refresh();
  status.textContent=error?.name==='NotAllowedError'?
   'El navegador ha bloqueado el audio. Permite el sonido para esta página y vuelve a pulsar «Activar voz».':
   'El audio de Tejo se ha interrumpido. Pulsa «Activar voz» para reintentarlo.';
  status.hidden=false;
 }
 function wav(samples){
  const bytes=new ArrayBuffer(44+samples.length*2),view=new DataView(bytes);
  const header=(offset,name)=>[...name].forEach((letter,index)=>view.setUint8(offset+index,letter.charCodeAt(0)));
  header(0,'RIFF');view.setUint32(4,bytes.byteLength-8,true);
  header(8,'WAVE');header(12,'fmt ');view.setUint32(16,16,true);
  view.setUint16(20,1,true);view.setUint16(22,1,true);
  view.setUint32(24,sampleRate,true);view.setUint32(28,sampleRate*2,true);
  view.setUint16(32,2,true);view.setUint16(34,16,true);
  header(36,'data');view.setUint32(40,samples.length*2,true);
  let peak=0;
  for(const sample of samples)peak=Math.max(peak,Math.abs(sample));
  const gain=Math.min(4,.78/(peak||1));
  for(let i=0;i<samples.length;i++){
   samples[i]*=gain;
   view.setInt16(44+2*i,Math.round(samples[i]*32767),true);
  }
  return new Blob([bytes],{type:'audio/wav'});
 }
 function output(samples,ticket,rate=1){
  clearClip();
  const url=URL.createObjectURL(wav(samples));
  return new Promise(finish=>{
   const playing={url,samples,finish};
   clip=playing;
   player.onended=clearClip;
   player.onerror=()=>playbackError(ticket,player.error);
   player.src=url;player.playbackRate=rate*speed;
   player.play().then(()=>{
    if(clip!==playing)return;
    active=true;refresh();status.hidden=true;
   }).catch(error=>{
    if(clip===playing)playbackError(ticket,error);
   });
  });
 }
 function character({text,mood}){
  return FestivalCharacterVoice.render(text,mood);
 }
 function narration(text){
  const message=text.replaceAll('«=»','el signo igual').replaceAll('«↔»','la flecha de doble sentido')
   .replace(/[\u0000<>]/g,' ');
  const chunks=synthesizer(message);
  const length=chunks.reduce((total,part)=>total+part.length,0);
  if(!length)throw new Error('No se generó audio');
  const samples=new Float32Array(length);
  let offset=0;
  for(const chunk of chunks){
   for(const sample of chunk)samples[offset++]=sample/32768;
  }
  return samples;
 }
 function play(entry,{queue=false,gesture=false}={}){
  if(!queue)stop();
  const ticket=generation;
  const speak=()=>{
   if(ticket!==generation)return;
   if(style.value!=='castellano')return output(character(entry),ticket);
   const rate=spanishRate[entry.mood]??spanishRate.neutral;
   if(synthesizer)return output(narration(entry.text),ticket,rate);
   const greeting=gesture?output(character({text:'¡Hola!',mood:entry.mood}),ticket):null;
   return Promise.all([greeting,loadVoice()]).then(()=>{
    if(ticket===generation)return output(narration(entry.text),ticket,rate);
   }).catch(()=>{
    if(ticket!==generation)return;
    style.value='personaje';
    return output(character(entry),ticket);
   });
  };
  try{
   tail=(queue&&tail?tail.then(speak):Promise.resolve(speak())).catch(error=>playbackError(ticket,error));
  }catch(error){playbackError(ticket,error);}
 }
 function talking(){
  if(!clip||player.paused)return false;
  const sample=Math.floor(player.currentTime*sampleRate),data=clip.samples;
  for(let offset=0;offset<320&&sample+offset<data.length;offset+=13){
   if(Math.abs(data[sample+offset])>.055)return true;
  }
  return false;
 }
 function activate(){
  if(!enabled||active||!current)return;
  player.muted=false;player.volume=1;
  status.textContent='Iniciando el audio de Tejo…';status.hidden=false;
  play(current,{gesture:true});
 }
 function announce(text,mood,phase,round){
  if(current?.text===text&&current.phase===phase&&current.round===round)return;
  const queue=(current?.phase==='roulette'&&phase==='ready'&&current.round===round)||
   (current?.phase==='recap'&&phase==='recap'&&current.round===round)||
   (current?.phase==='welcome'&&phase==='lobby')||
   (current?.phase==='arrival'&&['arrival','roulette'].includes(phase));
  current={text,mood,phase,round};
  if((active||clip)&&!document.hidden)play(current,{queue});
 }
 replay.onclick=()=>{
  if(active&&current)play(current,{gesture:true});
 };
 style.onchange=()=>{
  try{localStorage.setItem(stylePreference,style.value);}catch{}
  if(style.value==='castellano')loadVoice().catch(()=>{});
  if(active&&current)play(current,{gesture:true});
 };
 button.onclick=()=>{
  enabled=!active;
  try{localStorage.setItem(preference,enabled?'on':'off');}catch{}
  if(enabled){activate();return;}
  active=false;stop();status.hidden=true;refresh();
 };
 if(style.value==='castellano')loadVoice().catch(()=>{});
 window.addEventListener('pagehide',stop);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){stop();return;}
  if(active&&current)play(current);
 });
 return {activate,announce,talking};
})();
