'use strict';
globalThis.ScoutQuizLifelines=(()=>{
 const {painter}=ScoutGame;
 const cards={
  eliminate:[
   '..................','..CCCCCCCC........','..CLLLLLLC.DDDDDDD','..CLLLLLLC.DQQQQQD',
   '..CLZLLZLC.DQRQRQD','..CLLZZLLC.DQQRQQD','..CLLZZLLC.DQRQRQD','..CLZLLZLC.DQQQQQD',
   '..CLLLLLLC.DQQQQQD','..CLLLLLLC.DDDDDDD','..CCCCCCCC........'
  ],
  hint:[
   '............OO....','............OO....','..........OO..O...','.........OO.......',
   '......CCCC........','....CCLLLLCC......','...CLGGGGGGLC.....','...CLGOGGGGLC.....',
   '...CLGGOGGGLC.....','....CCLLLLCC......','......CCCCC.......','..........CC......',
   '...........COC....','............COC...','.............CC...'
  ],
  swap:[
   '....DDDDDDDD......','....DQOQQOQD......','....DQQQQQQD..O...','....DQQOQQQD..OO..',
   '....DQQQQQQD.OOOO.','....DDDDDDDD..OO..','..O...........O...','.OOO......CCCCCCC.',
   '..O.......CLLLLLC.','..........CLZZLLC.','..........CLZLLLC.','..........CLZZLLC.',
   '..........CLLLLLC.','..........CCCCCCC.'
  ]
 };
 const colors={C:'#4f3a34',L:'#d9b786',Z:'#844f5d',D:'#263b3b',Q:'#6f9c82',R:'#efe0b3',O:'#ffcf76',G:'#436a62'};
 document.querySelectorAll('[data-lifeline-art]').forEach(canvas=>{
  const rect=painter(canvas);
  cards[canvas.dataset.lifelineArt].forEach((row,y)=>[...row].forEach((pixel,x)=>{
   if(colors[pixel])rect(x,y,1,1,colors[pixel]);
  }));
 });
 function face(button){
  const card=document.createElement('div');
  card.className='lifeline-card';
  card.dataset.card=button.dataset.card;
  card.append(...Array.from(button.children,child=>child.cloneNode(true)));
  card.querySelector('canvas').getContext('2d').drawImage(button.querySelector('canvas'),0,0);
  return card;
 }
 return {face};
})();
