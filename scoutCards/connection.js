'use strict';

globalThis.CardLink=(()=>{
 const events=new EventTarget();
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
 const prefix='scoutgames-cards-v2-';
 const library='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/+esm';
 let peer, channel, timer, generation=0;
 const emit=(type,detail)=>events.dispatchEvent(new CustomEvent(type,{detail}));
 function generate(){
  return Array.from(crypto.getRandomValues(new Uint8Array(6)),byte=>alphabet[byte%alphabet.length]).join('');
 }
 function normalize(value){return value.trim().toUpperCase();}
 function close(){
  generation++;
  clearTimeout(timer);
  const old=peer;
  peer=null;channel=null;
  old?.destroy();
 }
 async function loadPeer(){
  if(!globalThis.RTCPeerConnection)throw new Error('Este navegador no admite el VS en red.');
  try {return (await import(library)).Peer;}
  catch {throw new Error('No se pudo cargar el servicio de conexión. Inténtalo de nuevo.');}
 }
 function openPeer(Peer,id){
  return new Promise((resolve,reject)=>{
   const candidate=id?new Peer(id):new Peer();
   peer=candidate;
   const wait=setTimeout(()=>fail(new Error('El servicio de conexión no responde.')),12000);
   function clean(){
    clearTimeout(wait);
    candidate.off('open',opened);
    candidate.off('error',fail);
   }
   function fail(error){clean();candidate.destroy();reject(error);}
   function opened(){clean();resolve(candidate);}
   candidate.on('open',opened);
   candidate.on('error',fail);
  });
 }
 function monitor(candidate,id){
  candidate.on('error',error=>{
   if(id!==generation||channel?.open)return;
   clearTimeout(timer);
   emit('problem',error.type==='peer-unavailable'?'No hay una partida abierta con ese código. Compruébalo con tu rival.':'No se pudo conectar. Volved a intentarlo o probad con otra red.');
  });
 }
 function attach(data,id,role){
  if(generation!==id||channel){data.close();return;}
  channel=data;
  data.on('open',()=>{
   if(id===generation){clearTimeout(timer);emit('open',role);}
  });
  data.on('data',packet=>{
   if(id===generation&&typeof packet==='string'&&packet.length<=60000){
    try {emit('message',JSON.parse(packet));} catch {}
   }
  });
  data.on('close',()=>{
   if(id!==generation)return;
   close();
   emit('problem','La otra persona se ha desconectado. Cread una sala nueva para volver a jugar.');
  });
  data.on('error',()=>{
   if(id!==generation)return;
   close();
   emit('problem','Se interrumpió la conexión. Podéis crear una sala nueva.');
  });
 }
 async function invite(){
  close();
  const id=generation, Peer=await loadPeer();
  if(id!==generation)return '';
  for(let attempt=0;attempt<5;attempt++){
   const code=generate();
   let room;
   try {room=await openPeer(Peer,prefix+code);}
   catch(error){
    if(id!==generation)return '';
    if(error.type==='unavailable-id')continue;
    throw new Error('No se pudo abrir la sala. Inténtalo de nuevo.');
   }
   if(id!==generation){room.destroy();return '';}
   monitor(room,id);
   room.on('connection',data=>attach(data,id,'host'));
   return code;
  }
  throw new Error('No se pudo generar un código libre. Inténtalo de nuevo.');
 }
 async function join(input){
  const code=normalize(input);
  if(!/^[A-Z0-9]{6}$/.test(code))throw new Error('Escribe un código de seis letras o números.');
  close();
  const id=generation,Peer=await loadPeer();
  if(id!==generation)return;
  let guest;
  try {guest=await openPeer(Peer);}
  catch {throw new Error('No se pudo acceder al servicio de conexión. Inténtalo de nuevo.');}
  if(id!==generation){guest.destroy();return;}
  monitor(guest,id);
  attach(guest.connect(prefix+code,{reliable:true,serialization:'json'}),id,'guest');
  timer=setTimeout(()=>{
   if(id!==generation||channel?.open)return;
   close();emit('problem','No se pudo conectar. Revisa el código o prueba con otra red.');
  },20000);
 }
 function send(packet){
  if(!channel?.open)return false;
  try {channel.send(JSON.stringify(packet));return true;} catch {return false;}
 }
 return Object.assign(events,{invite,join,send,close,normalize});
})();
