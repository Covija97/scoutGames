import createModule from '../vendor/pico/svoxpico.js';

const resources=['es-ES_ta.bin','es-ES_zl0_sg.bin'];
const idle=200,busy=201,pcm16=1,softReset=0x10,bufferSize=8192;

function check(result,operation){
 if(result!==0)throw new Error('Pico: '+operation+' ('+result+')');
}

export async function createSpanishVoice(){
 const [pico,...files]=await Promise.all([
  createModule(),
  ...resources.map(async name=>{
   const response=await fetch(new URL('../vendor/pico/'+name,import.meta.url));
   if(!response.ok)throw new Error('Pico: '+name+' ('+response.status+')');
   return new Uint8Array(await response.arrayBuffer());
  })
 ]);
 const encoder=new TextEncoder();
 function utf8(text){
  const bytes=encoder.encode(text+'\0');
  const pointer=pico._malloc(bytes.length);
  pico.HEAPU8.set(bytes,pointer);
  return {pointer,length:bytes.length};
 }
 const systemPointer=pico._malloc(4);
 check(pico._pico_initialize(pico._malloc(2500000),2500000,systemPointer),'inicialización');
 const system=pico.HEAPU32[systemPointer/4];
 pico._free(systemPointer);
 const voice=utf8('Tejo').pointer;
 check(pico._pico_createVoiceDefinition(system,voice),'definición de voz');
 resources.forEach((name,index)=>{
  const path='/'+name;
  pico.FS.writeFile(path,files[index]);
  const pathPointer=utf8(path).pointer,resourcePointer=pico._malloc(4),resourceName=pico._malloc(32);
  try{
   check(pico._pico_loadResource(system,pathPointer,resourcePointer),'carga de '+name);
   check(pico._pico_getResourceName(system,pico.HEAPU32[resourcePointer/4],resourceName),'lectura de '+name);
   check(pico._pico_addResourceToVoiceDefinition(system,voice,resourceName),'registro de '+name);
  }finally{
   pico._free(resourceName);pico._free(resourcePointer);pico._free(pathPointer);
   pico.FS.unlink(path);
  }
 });
 const enginePointer=pico._malloc(4);
 check(pico._pico_newEngine(system,voice,enginePointer),'creación del motor');
 const engine=pico.HEAPU32[enginePointer/4];
 pico._free(enginePointer);pico._free(voice);
 const output=pico._malloc(bufferSize),written=pico._malloc(2),read=pico._malloc(2),format=pico._malloc(2);

 return function synthesize(text){
  check(pico._pico_resetEngine(engine,softReset),'reinicio del motor');
  const {pointer,length}=utf8(text);
  const chunks=[];
  try{
   let offset=0;
   while(offset<length){
    check(pico._pico_putTextUtf8(engine,pointer+offset,length-offset,written),'lectura de texto');
    const consumed=pico.HEAP16[written/2];
    let step;
    do{
     step=pico._pico_getData(engine,output,bufferSize,read,format);
     if(step!==idle&&step!==busy)throw new Error('Pico: síntesis ('+step+')');
     const size=pico.HEAP16[read/2];
     if(size>0){
      if(pico.HEAP16[format/2]!==pcm16)throw new Error('Pico: formato de audio inesperado');
      chunks.push(pico.HEAP16.slice(output/2,(output+size)/2));
     }
    }while(step===busy);
    if(consumed<=0)throw new Error('Pico: texto incompleto');
    offset+=consumed;
   }
  }finally{
   pico._free(pointer);
  }
  return chunks;
 };
}
