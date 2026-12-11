'use strict';
globalThis.FestivalCharacterVoice=(()=>{
 const vowels={a:[780,1260],e:[530,1860],i:[360,2230],o:[500,990],u:[360,790]};
 const sampleRate=16000;
 const tau=2*Math.PI;
 function render(context,text,mood){
  const tokens=text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').match(/[a-z0-9]+|[.,!?:…]/g)||[];
  const syllables=[];
  const register=mood==='sorpresa'?320:mood==='intriga'?235:275;
  let time=0,number=0;
  for(const [position,token] of tokens.entries()){
   if('.,!?:…'.includes(token)){
    time+=token===','?.09:.15;
    continue;
   }
   const groups=token.match(/[aeiou]+/g)||[token];
   const ending=tokens[position+1];
   for(let index=0;index<groups.length;index++){
    const key=groups[index][0],vowel=vowels[key]||vowels.u;
    const accent=[0,3,-2,2,1,-1][(token.charCodeAt(0)+index+number)%6];
    const pitch=register*2**(accent/12);
    const duration=index===groups.length-1?.085:.069;
    const bend=index===groups.length-1&&ending==='?'?.1:index===0?.025:-.06;
    syllables.push({time,duration,pitch,bend,vowel});
    time+=duration+.012;
   }
   time+=.026;number++;
  }
  const pace=Math.max(1,time/4.2);
  const buffer=context.createBuffer(1,Math.max(1,Math.ceil(time/pace*sampleRate)),sampleRate);
  const samples=buffer.getChannelData(0);
  for(const {time,duration,pitch,bend,vowel} of syllables){
   const start=Math.floor(time/pace*sampleRate),count=Math.floor(duration/pace*sampleRate);
   const harmonics=Array.from({length:10},(_,i)=>{
    const harmonic=i+1,frequency=harmonic*pitch;
    const low=(frequency-vowel[0])/280,high=(frequency-vowel[1])/430;
    const resonance=Math.exp(-(low**2))+.55*Math.exp(-(high**2));
    return harmonic===1?.36:resonance/harmonic;
   });
   for(let frame=0;frame<count;frame++){
    const progress=frame/count;
    const phase=tau*pitch*frame/sampleRate*(1+bend*progress/2);
    const envelope=Math.min(1,progress*9)*(1-progress)**1.35;
    let wave=0;
    for(let i=0;i<harmonics.length;i++)wave+=harmonics[i]*Math.sin(phase*(i+1));
    samples[start+frame]=.34*envelope*wave;
   }
  }
  return buffer;
 }
 return {render};
})();
