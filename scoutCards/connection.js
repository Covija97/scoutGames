'use strict';

globalThis.CardLink=(()=>{
 const connection=new EventTarget();
 let peer,channel,role,session=0,timer;
 const emit=(type,detail)=>connection.dispatchEvent(new CustomEvent(type,{detail}));
 const iceServers=[{urls:'stun:stun.l.google.com:19302'}];
 const codePrefix='SCOUT1.';
 function encode(description){
  return codePrefix+btoa(JSON.stringify({type:description.type,sdp:description.sdp}));
 }
 function decode(value,expected){
  const code=value.replace(/\s/g,'');
  if(!code.startsWith(codePrefix)||code.length>30000)throw new Error('Código no válido.');
  let description;
  try {description=JSON.parse(atob(code.slice(codePrefix.length)));} catch {throw new Error('Código no válido.');}
  if(description?.type!==expected||typeof description.sdp!=='string')throw new Error(expected==='offer'?'Pega el código de invitación.':'Pega el código de respuesta.');
  return description;
 }
 function close(){
  session++;
  clearTimeout(timer);
  channel?.close();peer?.close();
  channel=null;peer=null;role=null;
 }
 function begin(side){
  close();
  if(!globalThis.RTCPeerConnection)throw new Error('Este navegador no permite partidas por conexión directa.');
  const rtc=new RTCPeerConnection({iceServers}),id=session;
  peer=rtc;role=side;
  rtc.addEventListener('connectionstatechange',()=>{
   if(session!==id)return;
   if(rtc.connectionState==='failed')emit('problem','No se pudo conectar directamente. Podéis probar con otra red y generar códigos nuevos.');
  });
  return {rtc,id};
 }
 function attach(data,id){
  if(session!==id){data.close();return;}
  channel=data;
  data.onopen=()=>{if(session===id){clearTimeout(timer);emit('open',role);}};
  data.onmessage=event=>{
   if(session!==id||typeof event.data!=='string'||event.data.length>60000)return;
   try {emit('message',JSON.parse(event.data));} catch {}
  };
  data.onclose=()=>{if(session===id){clearTimeout(timer);emit('problem','La otra persona se ha desconectado. Cread una invitación nueva para volver a jugar.');}};
  data.onerror=()=>{if(session===id)emit('problem','Se interrumpió la conexión. Podéis intentar conectar de nuevo.');};
 }
 async function collect(rtc){
  if(rtc.iceGatheringState==='complete')return;
  await new Promise(resolve=>{
   const done=()=>{clearTimeout(wait);rtc.removeEventListener('icegatheringstatechange',check);resolve();};
   const check=()=>{if(rtc.iceGatheringState==='complete')done();};
   const wait=setTimeout(done,6500);
   rtc.addEventListener('icegatheringstatechange',check);
  });
 }
 function watchConnection(){
  clearTimeout(timer);
  const id=session;
  if(channel?.readyState==='open')return;
  timer=setTimeout(()=>{
   if(id===session&&channel?.readyState!=='open')emit('problem','La conexión no se abrió. Comprobad que ambos códigos se copiaron completos. Si sigue fallando, probad con otra red.');
  },25000);
 }
 async function invite(){
  const {rtc,id}=begin('host');
  attach(rtc.createDataChannel('scout-cards'),id);
  await rtc.setLocalDescription(await rtc.createOffer());await collect(rtc);
  return session===id?encode(rtc.localDescription):'';
 }
 async function join(code){
  const invitation=decode(code,'offer');
  const {rtc,id}=begin('guest');
  rtc.ondatachannel=event=>attach(event.channel,id);
  await rtc.setRemoteDescription(invitation);
  await rtc.setLocalDescription(await rtc.createAnswer());await collect(rtc);
  if(session!==id)return '';
  watchConnection();
  return encode(rtc.localDescription);
 }
 async function accept(code){
  if(!peer||role!=='host')throw new Error('Primero crea la invitación.');
  await peer.setRemoteDescription(decode(code,'answer'));
  watchConnection();
 }
 function send(packet){
  if(channel?.readyState!=='open')return false;
  try {channel.send(JSON.stringify(packet));return true;} catch {return false;}
 }
 return Object.assign(connection,{invite,join,accept,send,close});
})();
