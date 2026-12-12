'use strict';
globalThis.ScoutConfetti=(()=>{
 const palette=['#ffd27a','#eda095','#a6d982','#a1b6ed','#e3a8df','#f4e4aa'];
 function show(container){
  container.replaceChildren(...Array.from({length:44},(_,index)=>{
   const piece=document.createElement('span');
   piece.style.setProperty('--x',(index*37%100)+'%');
   piece.style.setProperty('--rest',(8+index*29%80)+'%');
   piece.style.setProperty('--drift',(index%2?-1:1)*(12+index%7*7)+'px');
   piece.style.setProperty('--delay',(index%11)*105+'ms');
   piece.style.setProperty('--speed',(2600+index%8*155)+'ms');
   piece.style.setProperty('--color',palette[index%palette.length]);
   return piece;
  }));
 }
 return {show};
})();
