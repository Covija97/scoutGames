'use strict';
const {el,shuffle,read,write}=ScoutGame;
const rules=ScoutQuiz;
const letters=['A','B','C','D'];
const questionHeading=el('question'),answers=el('options'),feedback=el('feedback');
const playArea=questionHeading.closest('.play-area'),music=el('quizMusic');
const suspenseDelay=2800;
const soundtrack={
 introduccion:{volume:.34},
 eleccion:{volume:.23,loop:true},
 suspense:{volume:.33},
 acierto:{volume:.38},
 fallo:{volume:.34}
};
let playingMusic='';
const welcome='¡Bienvenido al claro! Tengo diez preguntas para ti. ¿Te atreves a ir a por el millón?';
let run=null,record=read('gran-reto-record',0),starting=false,rankingSession=null;
let mood='alegria',usingCard='',multiplayer=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const amount=new Intl.NumberFormat('es-ES',{useGrouping:'always'});
function number(value){return amount.format(value);}
function coins(value){return number(value)+(value===1?' moneda':' monedas');}
function stopMusic(){
 playingMusic='';music.onended=null;music.pause();music.currentTime=0;
}
function playMusic(cue){
 if(!FestivalVoice.soundEnabled()||document.hidden||playingMusic===cue&&!music.paused)return;
 const {volume,loop=false}=soundtrack[cue];
 playingMusic=cue;
 music.src='../resources/audio/'+cue+'.mp3';
 music.loop=loop;music.volume=volume;
 music.onended=()=>{
  playingMusic='';
  if((cue==='introduccion'||cue==='acierto')&&run?.phase==='answer')playMusic('eleccion');
 };
 music.play().catch(()=>{});
}
function say(message,expression='neutral',spoken=message,phase='quiz'){
 el('presenterLine').textContent=message;
 mood=expression;
 FestivalVoice.announce(spoken,expression,phase,run?.step);
}
function ask(){
 const {prompt}=run.question;
 say(prompt,'neutral',prompt,'question');
}
function renderLadder(holdings){
 el('earned').textContent=number(holdings);
 el('secured').textContent=number(run?.secured??0);
 el('record').textContent=number(record);
 el('ladder').replaceChildren(...Array.from(rules.prizes).reverse().map((prize,index)=>{
  const rank=rules.prizes.length-index-1;
  const row=document.createElement('li'),step=document.createElement('span'),reward=document.createElement('strong');
  const label=document.createElement('span');
  step.textContent=String(rank+1);reward.textContent=number(prize);
  label.className='checkpoint';label.textContent=rules.refuges.includes(rank)?'◆ Refugio':'';
  row.dataset.cleared=String(rank<(run?.correct??0));
  if(run?.step===rank&&run.phase!=='end')row.setAttribute('aria-current','step');
  row.append(step,reward,label);return row;
 }));
}
function answerVerdict(){
 const {options,correct}=run.question;
 return run.outcome==='lost'?'La respuesta correcta era '+options[correct]+'.':'¡Respuesta correcta!';
}
function render(){
 const phase=run?.phase??'welcome';
 playArea.dataset.phase=phase;
 const isEnd=phase==='end',showQuestion=Boolean(run)&&run.outcome!=='retired';
 el('soloRecord').hidden=multiplayer;
 el('soloRanking').hidden=multiplayer;
 el('onlinePanel').hidden=!multiplayer;
 el('onlineMode').hidden=multiplayer||Boolean(run)&&!isEnd;
 el('onlineMode').disabled=starting;
 const holdings=isEnd?run.payout:run?.earned??0;
 renderLadder(holdings);
 const prizeCoins=el('prizeCoins');
 const totalCoins=Math.floor(holdings/ScoutPrizeCoins.value);
 const secured=run?.secured??0;
 const safeCoins=Math.floor(secured/ScoutPrizeCoins.value);
 const shownCoins=Math.min(totalCoins-safeCoins,ScoutPrizeCoins.capacity);
 const storedCoins=totalCoins-shownCoins;
 const label=coins(holdings)+(holdings===1?' ganada':' ganadas')+' · '+number(shownCoins)
  +(shownCoins===1?' ficha en el montón':' fichas en el montón')
  +(storedCoins?' y '+number(storedCoins)+' en el cofre':'');
 prizeCoins.setAttribute('aria-label',label);
 prizeCoins.title=label;
 ScoutPrizeCoins.draw(prizeCoins,holdings,!reduced.matches,secured);
 const prizeReserve=el('prizeReserve');
 prizeReserve.hidden=storedCoins===0;
 if(storedCoins){
  prizeReserve.textContent=number(storedCoins)+(storedCoins===1?' ficha en el cofre':' fichas en el cofre');
  if(safeCoins)prizeReserve.textContent+=' · '+number(safeCoins)+' aseguradas en el refugio';
 }
 const prizeHoldings=el('prizeHoldings');
 prizeHoldings.hidden=isEnd||holdings===0;
 if(!prizeHoldings.hidden)prizeHoldings.textContent='Ganadas · '+number(holdings);
 const revealed=phase==='correct'||isEnd;
 const answering=phase==='answer',canAnswer=answering&&!usingCard;
 const shownPrize=isEnd?run.payout:rules.prizes[run?.step??rules.prizes.length-1];
 el('prizeLabel').textContent=isEnd?'Premio final en monedas':run?'Monedas en juego':'Gran premio en monedas';
 el('stagePrize').textContent=number(shownPrize);
 el('category').textContent=isEnd?'Fin del concurso':run?run.question.level+' · '+run.question.category:
  multiplayer?'Multijugador online':'Concurso individual';
 const count=rules.prizes.length;
 el('round').textContent=run?(isEnd?run.correct+' de '+count+' aciertos':'Pregunta '+(run.step+1)+' de '+count):'';
 el('instructions').hidden=multiplayer||Boolean(run);
 el('start').hidden=multiplayer||Boolean(run)&&!isEnd;
 el('start').textContent=starting?'Preparando concurso…':isEnd?'Volver a jugar':'Jugar en solitario';
 el('start').disabled=starting;
 const score=el('finalScore');
 score.hidden=!isEnd;
 if(isEnd)score.textContent=number(rules.score(run))+' puntos · '+coins(run.payout)+' de premio y '+number(run.bonus)+' puntos de bonificación.';
 el('confirm').hidden=!answering&&phase!=='locked';
 el('confirm').disabled=!canAnswer||run.selected===null;
 el('confirm').textContent=phase==='locked'?'Comprobando…':'Confirmar respuesta';
 el('next').hidden=phase!=='correct';
 el('retire').hidden=!answering||run.earned===0;
 el('retire').disabled=!canAnswer;
 el('retirePrompt').hidden=phase!=='retire';
 el('lifelines').hidden=!answering||run.used.size===rules.lifelines.length;
 answers.hidden=!showQuestion;
 feedback.hidden=true;
 if(!run){
  questionHeading.textContent=multiplayer?'Prepara la partida':'Diez preguntas, un millón de monedas';
  return;
 }
 questionHeading.textContent=run.outcome==='retired'?'Te plantas con '+coins(run.payout):run.question.prompt;
 if(phase==='retire')el('retireDetails').textContent='Puedes llevarte '+coins(run.earned)+'. Si sigues y fallas, te quedas con '+coins(run.secured)+'.';
 const {options,correct,clue,explanation}=run.question;
 Array.from(answers.children).forEach((button,index)=>{
  button.lastElementChild.textContent=options[index];
  button.disabled=!canAnswer||run.removed.includes(index);
  button.setAttribute('aria-pressed',String(run.selected===index));
  delete button.dataset.result;
  if(revealed&&index===correct)button.dataset.result='correct';
  else if(revealed&&run.selected===index)button.dataset.result='wrong';
  else if(run.removed.includes(index))button.dataset.result='removed';
 });
 for(const key of rules.lifelines){
  const button=el(key);
  const used=run.used.has(key);
  button.disabled=!canAnswer||used;
  button.hidden=used;
  button.dataset.using=String(key===usingCard);
 }
 if(revealed&&showQuestion){
  const payout=isEnd?' Premio final: '+coins(run.payout)+'.':'';
  feedback.textContent=answerVerdict()+' '+explanation+payout;
  feedback.hidden=false;
 }else if(answering&&run.showHint){
  feedback.textContent='Pista de Tejo. '+clue;
  feedback.hidden=false;
 }
}
function resetStage(){
 stopMusic();
 el('quizConfetti').replaceChildren();el('tejo').classList.remove('celebrating');
}
function beginQuiz(shuffleQuestions){
 run=rules.start(shuffleQuestions);
 render();ask();
 if(playingMusic!=='introduccion')playMusic('eleccion');
 questionHeading.focus({preventScroll:true});
}
async function start(){
 if(starting||multiplayer)return;
 starting=true;render();
 resetStage();
 playMusic('introduccion');FestivalVoice.activate();
 rankingSession=await ScoutRanking.start();
 starting=false;
 beginQuiz(rankingSession?rules.seededShuffle(rankingSession.seed):shuffle);
}
function setQuizMode(online){
 multiplayer=online;run=null;rankingSession=null;
 resetStage();render();
 const message=online?'¡Vamos a jugar juntos! Crea una sala o únete con un código.':welcome;
 say(message,'alegria',message,'welcome');drawTejo();
}
function startOnlineQuiz(seed){
 resetStage();playMusic('introduccion');
 beginQuiz(rules.seededShuffle(seed));
}
function reportProgress(){
 if(multiplayer)ScoutQuizOnline.progress(run.moves);
}
function celebrates(){return run?.outcome==='won'||run?.outcome==='retired';}
function finish(){
 if(multiplayer)reportProgress();
 else{
  if(run.payout>record){
   record=run.payout;write('gran-reto-record',record);
  }
  ScoutRanking.finish(rankingSession,run);
 }
 const endings={
  won:'¡Diez de diez! Te llevas el millón de monedas.',
  retired:'Te plantas y te llevas '+coins(run.payout)+'. ¡Buen concurso!',
  lost:run.payout?'Esta vez no era. Conservas '+coins(run.payout)+' del último refugio.':
   'Esta vez no era. ¿Te apetece probar otra ruta?'
 };
 render();
 const message=endings[run.outcome];
 const lost=run.outcome==='lost';
 let spoken=message;
 if(lost)spoken=answerVerdict()+' '+run.question.explanation+' '+message;
 else if(run.outcome==='won')spoken=run.question.explanation+' '+message;
 say(message,lost?'intriga':'alegria',spoken,'end');
 if(celebrates()){
  ScoutConfetti.show(el('quizConfetti'));
  el('tejo').classList.add('celebrating');
 }
 drawTejo();
 if(!multiplayer)el('start').focus({preventScroll:true});
 const stage=el('quizStage');
 if(stage.getBoundingClientRect().top<0)stage.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
}
for(const [index,letter] of letters.entries()){
 const button=document.createElement('button'),badge=document.createElement('span'),label=document.createElement('span');
 button.type='button';button.className='answer';badge.textContent=letter;
 button.append(badge,label);
 button.onclick=()=>{if(rules.select(run,index))render();};
 answers.append(button);
}
el('start').onclick=start;
el('confirm').onclick=()=>{
 if(!rules.lock(run))return;
 const locked=run;
 render();say('Veamos…','intriga');
 playMusic('suspense');
 setTimeout(()=>{
  if(run!==locked||!rules.reveal(run))return;
  playMusic(run.outcome==='lost'?'fallo':'acierto');
  if(run.phase==='end'){finish();return;}
  reportProgress();
  const message=rules.refuges.includes(run.step)?'¡Refugio alcanzado! Ya tienes '+coins(run.secured)+' a salvo.':'¡Correcto! Ya llevas '+coins(run.earned)+'.';
  render();say(message,'alegria',run.question.explanation+' '+message,'result');
  el('next').focus({preventScroll:true});
 },suspenseDelay);
};
el('next').onclick=()=>{
 if(!rules.advance(run))return;
 if(playingMusic!=='acierto'||music.paused)playMusic('eleccion');
 render();ask();
 questionHeading.focus({preventScroll:true});
};
el('retire').onclick=()=>{
 if(!rules.askToRetire(run))return;
 stopMusic();render();el('cancelRetire').focus({preventScroll:true});
};
el('cancelRetire').onclick=()=>{
 if(!rules.retire(run,false))return;
 playMusic('eleccion');render();el('retire').focus({preventScroll:true});
};
el('confirmRetire').onclick=()=>{if(rules.retire(run,true))finish();};
for(const key of rules.lifelines){
 const button=el(key);
 button.onclick=async()=>{
  if(!run||usingCard||button.disabled)return;
  const currentRun=run;
  const from=button.getBoundingClientRect(),dock=el('lifelineLanding');
  const face=ScoutQuizLifelines.face(button),ghost=ScoutQuizLifelines.face(button);
  usingCard=key;dock.replaceChildren(face);dock.hidden=false;
  render();
  await ScoutCardFlight.fly(ghost,from,face,{land:face});
  usingCard='';dock.hidden=true;dock.replaceChildren();
  if(run!==currentRun||!rules.use(run,key)){render();return;}
  render();
  if(key==='hint')say('Ahí va una pista. '+run.question.clue,'intriga');
  else if(key==='swap')ask();
  else say('He quitado dos respuestas falsas.');
  questionHeading.focus({preventScroll:true});
 };
}
el('presenterVoice').addEventListener('click',()=>{
 if(!FestivalVoice.soundEnabled())stopMusic();
 else if(run?.phase==='answer')playMusic('eleccion');
 else if(run?.phase==='locked')playMusic('suspense');
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)stopMusic();
 else if(run?.phase==='answer')playMusic('eleccion');
});
window.addEventListener('pagehide',stopMusic);
function drawTejo(frame=0){
 FestivalCharacters.paint(el('tejo'),'#f4cb75',{host:true,frame,mood,pose:celebrates()?'cheer':'idle',talking:frame>0&&FestivalVoice.talking()});
}
render();say(welcome,'alegria',welcome,'welcome');drawTejo();
let frame=0;
setInterval(()=>{if(!document.hidden)drawTejo(reduced.matches?0:++frame);},85);
