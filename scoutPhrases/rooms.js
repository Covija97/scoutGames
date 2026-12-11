'use strict';
globalThis.PhraseRooms=(()=>{
 const events=new EventTarget();
 const namespace='scoutgames-phrases-v1-';
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
 const library='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/+esm';
 let peer, role, serial=0, timer;
 const channels=new Map();
 const emit=(type,detail)=>events.dispatchEvent(new CustomEvent(type,{detail}));
 function newCode(){
  const upper=256-256%alphabet.length;
  let code='';
  while(code.length<6){
   for(const byte of crypto.getRandomValues(new Uint8Array(8))){
    if(byte<upper)code+=alphabet[byte%alphabet.length];
    if(code.length===6)break;
   }
  }
  return code;
 }
 function close(){
  serial++;clearTimeout(timer);
  channels.clear();
  const previous=peer;peer=null;role=null;
  previous?.destroy();
 }
 async function loadPeer(){
  if(!globalThis.RTCPeerConnection)throw new Error('Este navegador no es compatible con las salas.');
  try {return (await import(library)).Peer;}
  catch {throw new Error('No se pudo cargar el servicio de salas. Vuelve a intentarlo.');}
 }
 function openPeer(Peer,id){
  return new Promise((resolve,reject)=>{
   const candidate=id?new Peer(id):new Peer();
   peer=candidate;
   const wait=setTimeout(()=>failed(new Error('El servicio de salas no responde.')),12000);
   function clean(){
    clearTimeout(wait);
    candidate.off('open',opened);
    candidate.off('error',failed);
   }
   function failed(error){clean();candidate.destroy();reject(error);}
   function opened(){clean();resolve(candidate);}
   candidate.on('open',opened);
   candidate.on('error',failed);
  });
 }
 function attach(channel,version){
  const id=channel.peer;
  if(version!==serial||channels.has(id)||channels.size>=10){channel.close();return;}
  channels.set(id,channel);
  channel.on('open',()=>{
   if(version!==serial)return;
   if(role==='guest')clearTimeout(timer);
   emit('open',id);
  });
  channel.on('data',data=>{
   if(version!==serial||typeof data!=='string'||data.length>50000)return;
   let packet;
   try {packet=JSON.parse(data);} catch {return;}
   if(packet&&typeof packet==='object')emit('message',{id,packet});
  });
  function drop(){
   if(version!==serial||!channels.delete(id))return;
   if(role==='guest')clearTimeout(timer);
   emit('drop',id);
  }
  channel.on('close',drop);
  channel.on('error',drop);
 }
 function monitor(connection,version){
  connection.on('error',error=>{
   if(version!==serial)return;
   if(role==='guest'&&![...channels.values()].some(channel=>channel.open))clearTimeout(timer);
   emit('problem',error.type==='peer-unavailable'?'No hay una sala abierta con ese código.':'Se ha interrumpido la conexión con el servicio de salas.');
  });
 }
 async function create(){
  close();role='host';
  const version=serial,Peer=await loadPeer();
  if(version!==serial)return '';
  for(let tries=0;tries<5;tries++){
   const code=newCode();
   let room;
   try {room=await openPeer(Peer,namespace+code);}
   catch(error){
    if(version!==serial)return '';
    if(error.type==='unavailable-id')continue;
    throw new Error('No se pudo abrir la sala.');
   }
   if(version!==serial){room.destroy();return '';}
   monitor(room,version);
   room.on('connection',channel=>attach(channel,version));
   return code;
  }
  throw new Error('No se pudo encontrar un código libre.');
 }
 async function join(input){
  const code=input.trim().toUpperCase();
  if(!/^[A-Z0-9]{6}$/.test(code))throw new Error('Escribe un código de seis caracteres.');
  close();role='guest';
  const version=serial,Peer=await loadPeer();
  if(version!==serial)return;
  let connection;
  try {connection=await openPeer(Peer);}
  catch {throw new Error('No se pudo acceder al servicio de salas.');}
  if(version!==serial){connection.destroy();return;}
  monitor(connection,version);
  attach(connection.connect(namespace+code,{reliable:true,serialization:'json'}),version);
  timer=setTimeout(()=>{
   if(version!==serial)return;
   close();
   emit('problem','No se pudo conectar. Comprueba el código o prueba con otra red.');
  },20000);
 }
 function send(id,packet){
  const channel=channels.get(id);
  if(!channel?.open)return;
  try {channel.send(JSON.stringify(packet));} catch {}
 }
 function kick(id){setTimeout(()=>channels.get(id)?.close(),400);}
 return Object.assign(events,{create,join,send,kick,close});
})();
