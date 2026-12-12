import '../resources/questions/gran-reto.js';
import '../scoutQuiz/rules.js';

const route='/api/scout-ranking';
const size=10;
const table='SELECT token, initials, points, correct FROM ranking_scores ORDER BY points DESC, id ASC LIMIT ?';

function json(data,status,origin){
 return Response.json(data,{
  status,headers:{
   'Access-Control-Allow-Origin':origin,
   'Access-Control-Allow-Methods':'GET, POST, OPTIONS',
   'Access-Control-Allow-Headers':'Content-Type',
   'Cache-Control':'no-store'
  }
 });
}
function publicEntries(entries){
 return entries.map(({initials,points,correct})=>({initials,points,correct}));
}
async function rankedRun(db,body,now){
 if(typeof body?.token!=='string'||!/^[a-f0-9-]{36}$/.test(body.token))return null;
 const issued=await db.prepare('SELECT seed FROM ranking_runs WHERE token = ? AND expires_at > ?').bind(body.token,now).first();
 if(!issued)return null;
 return globalThis.ScoutQuiz.replay(issued.seed,body.moves);
}
export default {
 async fetch(request,env){
  const url=new URL(request.url),source=request.headers.get('Origin');
  const publicOrigin=env.GAME_ORIGIN||'https://covija97.github.io';
  const origin=source===url.origin?source:publicOrigin;
  const reply=(data,status=200)=>json(data,status,origin);
  if(![route,route+'/',route+'/runs',route+'/qualify',route+'/scores'].includes(url.pathname)){
   return reply({error:'Ruta no disponible.'},404);
  }
  if(source&&source!==origin)return reply({error:'Origen no autorizado.'},403);
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers:reply({}).headers});
  const db=env.DB;
  try{
   if(request.method==='GET'&&(url.pathname===route||url.pathname===route+'/')){
    const {results}=await db.prepare(table).bind(size).all();
    return reply({entries:publicEntries(results)});
   }
   if(request.method!=='POST')return reply({error:'Método no disponible.'},405);
   const now=Date.now();
   if(url.pathname===route+'/runs'){
    const token=crypto.randomUUID(),seed=crypto.getRandomValues(new Uint32Array(1))[0];
    await db.batch([
     db.prepare('DELETE FROM ranking_runs WHERE expires_at <= ?').bind(now),
     db.prepare('INSERT INTO ranking_runs (token,seed,expires_at) VALUES (?,?,?)').bind(token,seed,now+2*60*60*1000)
    ]);
    return reply({token,seed},201);
   }
   if(![route+'/qualify',route+'/scores'].includes(url.pathname))return reply({error:'Método no disponible.'},405);
   if(Number(request.headers.get('Content-Length'))>2048)return reply({error:'Solicitud demasiado larga.'},413);
   let body;
   try{
    const raw=await request.text();
    if(raw.length>2048)return reply({error:'Solicitud demasiado larga.'},413);
    body=JSON.parse(raw);
   }catch{return reply({error:'Solicitud no válida.'},400);}
   const run=await rankedRun(db,body,now);
   if(!run||!run.correct)return reply({error:'La partida no es válida para el ranking.'},400);
   if(url.pathname===route+'/qualify'){
    const {ahead}=await db.prepare('SELECT COUNT(*) AS ahead FROM ranking_scores WHERE points >= ?').bind(run.points).first();
    return reply({qualifies:ahead<size});
   }
   const initials=typeof body.initials==='string'?body.initials.toUpperCase().normalize('NFC'):'';
   if(!/^[A-ZÑ]{3}$/.test(initials))return reply({error:'Escribe tres iniciales.'},400);
   const results=await db.batch([
    db.prepare(`INSERT OR IGNORE INTO ranking_scores (token,initials,points,correct)
      SELECT ?,?,?,? WHERE (SELECT COUNT(*) FROM ranking_scores WHERE points >= ?) < ?`)
     .bind(body.token,initials,run.points,run.correct,run.points,size),
    db.prepare('DELETE FROM ranking_scores WHERE id NOT IN (SELECT id FROM ranking_scores ORDER BY points DESC, id ASC LIMIT ?)').bind(size),
    db.prepare(table).bind(size)
   ]);
   const entries=results[2].results;
   return reply({accepted:entries.some(entry=>entry.token===body.token),entries:publicEntries(entries)});
  }catch{
   return reply({error:'El ranking no está disponible en este momento.'},503);
  }
 }
};
