'use strict';
globalThis.FestivalVoice=(()=>{
 const button=document.getElementById('presenterVoice');
 const status=document.getElementById('presenterVoiceStatus');
 const speech=window.speechSynthesis;
 const supported=Boolean(speech&&window.SpeechSynthesisUtterance);
 const preference='scoutgames-festival-voice';
 let enabled=true,active=false,current=null;
 try{enabled=localStorage.getItem(preference)!=='off';}catch{}

 function refresh(){
  button.setAttribute('aria-pressed',String(active));
  button.textContent=active?'Silenciar voz':'Activar voz';
 }
 function play({text,mood},queue=false){
  if(!queue)speech.cancel();
  status.hidden=true;
  const message=text.replaceAll('«=»','el signo igual').replaceAll('«↔»','la flecha de doble sentido');
  const utterance=new SpeechSynthesisUtterance(message);
  const spanish=speech.getVoices().filter(voice=>/^es(?:[-_]|$)/i.test(voice.lang));
  utterance.voice=spanish.find(voice=>voice.localService&&/^es[-_]ES$/i.test(voice.lang))||
   spanish.find(voice=>voice.localService)||spanish[0]||null;
  utterance.lang=utterance.voice?.lang||'es-ES';
  utterance.rate=mood==='neutral'?.97:1.07;
  utterance.pitch=mood==='sorpresa'?1.17:mood==='intriga'?.92:1.04;
  utterance.onstart=()=>{status.hidden=true;};
  utterance.onerror=event=>{
   if(!active||['canceled','interrupted'].includes(event.error))return;
   status.textContent='La voz de Tejo no se ha podido reproducir en este navegador.';
   status.hidden=false;
  };
  speech.speak(utterance);
 }
 function activate(){
  if(!supported||!enabled||active)return;
  active=true;refresh();
  if(current)play(current);
 }
 function announce(text,mood,phase,round){
  if(current?.text===text&&current.phase===phase&&current.round===round)return;
  const queue=(current?.phase==='roulette'&&phase==='ready'&&current.round===round)||
   (current?.phase==='recap'&&phase==='recap'&&current.round===round)||
   (current?.phase==='welcome'&&phase==='lobby');
  current={text,mood,phase,round};
  if(active)play(current,queue);
 }
 if(supported){
  button.hidden=false;
  button.onclick=()=>{
   enabled=!active;
   try{localStorage.setItem(preference,enabled?'on':'off');}catch{}
   if(enabled){activate();return;}
   active=false;speech.cancel();status.hidden=true;refresh();
  };
  window.addEventListener('pagehide',()=>{if(active)speech.cancel();});
 }
 return {activate,announce};
})();
