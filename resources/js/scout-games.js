'use strict';
globalThis.ScoutGame = (() => {
 const el = id => document.getElementById(id);
 function shuffle(items) {
  const result = [...items];
  for (let i=result.length-1;i>0;i--) {
   const j = Math.floor(Math.random() * (i+1));
   [result[i],result[j]] = [result[j],result[i]];
  }
  return result;
 }
 function buttons(id, items, handler) {
  el(id).replaceChildren(...items.map((label,index) => {
   const button = document.createElement('button');
   button.textContent = label;
   button.onclick = () => handler(index);
   return button;
  }));
 }
 function painter(canvas) {
  const ctx=canvas.getContext('2d');
  if (!ctx) return () => {};
  return (x,y,w,h,color) => {ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
 }
 function tree(rect,x,y,shade='#294a43') {
  rect(x-2,y-9,4,9,'#694f3f');
  for(let row=1;row<=5;row++){
   rect(x-row*3,y-39+row*6,row*6,7,shade);
   rect(x-row*3,y-39+row*6,row*3,2,'#597b53');
  }
 }
 function scout(rect,x,y,shirt,hair='#48362f') {
  rect(x-5,y+22,23,3,'#33493b');
  rect(x,y,12,10,hair);rect(x+2,y+3,9,7,'#edb481');rect(x+8,y+5,2,2,'#3b2b2b');
  rect(x-2,y+10,16,10,shirt);rect(x+1,y+10,10,2,'#8e4056');rect(x+3,y+12,6,2,'#8e4056');rect(x+5,y+14,2,2,'#f8cb7a');
  rect(x,y+20,4,4,'#42362e');rect(x+8,y+20,4,4,'#42362e');
 }
 function read(key,fallback) {
  try {return JSON.parse(localStorage.getItem('scoutgames-'+key))??fallback;} catch {return fallback;}
 }
 function write(key,value) {
  try {localStorage.setItem('scoutgames-'+key,JSON.stringify(value));} catch {}
 }
 async function copyText(text) {
  try {
   await navigator.clipboard.writeText(text);
   return true;
  } catch {
   return false;
  }
 }
 async function qrCanvas(text) {
  const {default:encoder}=await import('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/+esm');
  const qr=encoder(0,'M');
  qr.addData(text);qr.make();
  const cells=qr.getModuleCount(),size=5,margin=4;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=(cells+margin*2)*size;
  const rect=painter(canvas);
  rect(0,0,canvas.width,canvas.height,'#ffffff');
  for(let y=0;y<cells;y++)for(let x=0;x<cells;x++){
   if(qr.isDark(y,x))rect((margin+x)*size,(margin+y)*size,size,size,'#17281f');
  }
  return canvas;
 }
 return {el,shuffle,buttons,painter,tree,scout,read,write,copyText,qrCanvas};
})();
