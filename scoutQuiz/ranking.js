'use strict';
globalThis.ScoutRanking=(()=>{
 const {el}=ScoutGame;
 const configured=document.querySelector('meta[name="ranking-api"]').content.trim();
 const base=configured?new URL(configured.replace(/\/?$/,'/'),location.href):null;
 const form=el('rankingForm'),list=el('rankingList'),status=el('rankingStatus'),input=el('rankingInitials');
 const submit=form.querySelector('button');
 const number=new Intl.NumberFormat('es-ES',{useGrouping:'always'});
 let pending=null,revision=0;

 async function request(path='',body){
  const response=await fetch(new URL(path,base),{
   method:body?'POST':'GET',
   headers:body?{'Content-Type':'application/json'}:undefined,
   body:body?JSON.stringify(body):undefined,
   signal:AbortSignal.timeout(4200)
  });
  const result=await response.json();
  if(!response.ok)throw new Error(result.error||'El ranking no está disponible.');
  return result;
 }
 function entries(scores){
  list.replaceChildren(...scores.slice(0,10).map(({initials,points},index)=>{
   const row=document.createElement('li'),rank=document.createElement('span');
   const name=document.createElement('strong'),score=document.createElement('span');
   rank.textContent=(index+1).toString().padStart(2,'0');
   name.textContent=initials;score.textContent=number.format(points);
   row.append(rank,name,score);return row;
  }));
  list.hidden=!scores.length;
 }
 async function refresh(){
  if(!base){status.textContent='Clasificación global pendiente de conectar.';return;}
  try{
   const {entries:scores}=await request();
   entries(scores);
   if(!pending)status.textContent=scores.length?'':'Todavía no hay puntuaciones.';
  }catch{status.textContent='El ranking global no está disponible.';}
 }
 function reset(){
  pending=null;revision++;form.hidden=true;input.value='';submit.disabled=false;
 }
 async function start(){
  reset();
  if(!base)return null;
  try{return await request('runs',{});}
  catch{status.textContent='El ranking está desconectado. Puedes jugar igualmente.';return null;}
 }
 async function finish(session,run){
  if(!session||!run.correct)return;
  const version=revision,attempt={token:session.token,moves:[...run.moves]};
  try{
   const {qualifies}=await request('qualify',attempt);
   if(version!==revision||!qualifies)return;
   pending=attempt;form.hidden=false;
   status.textContent='¡Has entrado entre los diez primeros! Escribe tus iniciales.';
  }catch{
   if(version===revision)status.textContent='No se ha podido comprobar tu puesto en el ranking.';
  }
 }
 input.oninput=()=>{input.value=input.value.toUpperCase().normalize('NFC').replace(/[^A-ZÑ]/g,'').slice(0,3);};
 form.onsubmit=async event=>{
  event.preventDefault();
  if(!pending||!/^[A-ZÑ]{3}$/.test(input.value))return;
  const attempt=pending,version=revision;
  submit.disabled=true;
  try{
   const result=await request('scores',{...attempt,initials:input.value});
   entries(result.entries);
   if(version!==revision)return;
   pending=null;form.hidden=true;
   status.textContent=result.accepted?'Puntuación guardada.':'La tabla se ha actualizado y tu puntuación ha quedado fuera de los diez primeros.';
  }catch{
   if(version===revision)status.textContent='No se pudo guardar la puntuación. Puedes volver a intentarlo.';
  }finally{if(version===revision)submit.disabled=false;}
 };
 refresh();
 return {start,finish};
})();
