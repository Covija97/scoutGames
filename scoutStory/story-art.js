const badgePatterns={
 fang:['111111000','111111100','011111100','001111100','000111100','000011000','000010000'],
 beaver:['011000110','111111111','111111111','110111011','111111111','011111110','001101100'],
 owl:['110000011','111111111','110111011','110111011','111101111','011111110','010000010'],
 wolf:['110000011','111000111','101111101','110111011','011111110','001101100','000111000'],
 paw:['011000110','011010110','000000000','100111001','101111101','001111100','000101000'],
 compass:['000010000','000111000','101010101','011111110','111111111','011111110','101010101','000111000','000010000'],
 flower:['000010000','000111000','010111010','111111111','110111011','000111000','001111100','000010000'],
 ribbon:['001111100','001111100','001111100','001111100','001111100','001101100','001000100'],
 lighthouse:['001111100','101000101','001111100','000111000','000101000','000111000','001111100'],
 crossroads:['110000011','011000110','001101100','000111000','000111000','001101100','011000110','110000011'],
 book:['111101111','100111001','101101101','100101001','101101101','100101001','111111111'],
 flat:['000000000','111100000','000110110','000101101','101101000','011011000','000011111'],
 eight:['000111000','001000100','000101000','000010000','000101000','001000100','000111000'],
 fishing:['000000000','111110000','000101100','011111110','001101000','000011111','000000000'],
 sheet:['000000000','111011100','001101101','001011011','000111001','000100000','000110000']
};
const pennantEmblems=['beaver','wolf','compass','lighthouse','crossroads'];
const badgeColors={
 'Paleta amarilla':'#dca829','Paleta roja':'#b94b50','Paleta verde':'#528259','Paleta azul':'#4575ad','Paleta blanca':'#ded9c8',
 'Huella de Hathi':'#ded9c8','Huella de Bagheera':'#252a27','Huella de Raksha':'#863a52','Huella de Baloo':'#765235',
 'Huella de Hermano Gris':'#797f83','Huella de Kaa':'#9477aa','Pelaje Marrón':'#805637','Pelaje Gris':'#8c9295',
 'Chapa morada de Glaux':'#855cac','Promesa Scout':'#7552a2','Colmillo de Akela':'#d7ad58'
};
function paintEmblem(context,form,x,y){
 const pattern=badgePatterns[form];
 pattern.forEach((row,dy)=>[...row].forEach((pixel,dx)=>{
  if(pixel==='1')context.fillRect(x+dx,y+dy,1,1);
 }));
}
function badgeArt(label,branchColor){
 const canvas=document.createElement('canvas');canvas.width=20;canvas.height=20;canvas.className='badge-art';
 canvas.setAttribute('aria-hidden','true');
 const c=canvas.getContext('2d');
 const form=label==='Arat'?'beaver':label.includes('Glaux')?'owl':label==='Cara de Lobo'?'wolf':
  label.startsWith('Huella')?'paw':label.startsWith('Rumbo')||label.startsWith('Rosa')?'compass':
  label==='Promesa Scout'||label.startsWith('Flor')?'flower':label==='Colmillo de Akela'?'fang':label.startsWith('Paleta')||label.startsWith('Pelaje')?'ribbon':
  label==='Faro'?'lighthouse':label.startsWith('Encrucijada')?'crossroads':
  ({'Nudo plano':'flat','Nudo ocho':'eight','Nudo pescador':'fishing','Nudo vuelta de escota':'sheet'}[label]||'book');
 const color=badgeColors[label]||branchColor;
 const light=['Paleta blanca','Huella de Hathi','Paleta amarilla'].includes(label);
 c.fillStyle='#132119';c.fillRect(4,1,12,18);c.fillRect(1,4,18,12);c.fillRect(2,2,16,16);
 c.fillStyle=color;c.fillRect(4,2,12,16);c.fillRect(2,4,16,12);c.fillRect(3,3,14,14);
 c.fillStyle=light?'#3b3e37':'#fff1d2';
 paintEmblem(c,form,5,Math.floor((20-badgePatterns[form].length)/2));
 if(form==='compass'){
  const points={Norte:[9,3],Sur:[9,15],Este:[15,9],Oeste:[3,9],Nordeste:[14,4],Noroeste:[4,4],Sureste:[14,14],Suroeste:[4,14]};
  const point=points[label.replace('Rumbo ','')]||(label.includes('Sur')?[9,15]:null);
  if(point){c.fillStyle='#2d506a';c.fillRect(point[0],point[1],3,3);c.fillStyle='#fff4c9';c.fillRect(point[0]+1,point[1]+1,1,1)}
 }
 return canvas;
}
const ctx=el('art').getContext('2d');
const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
function shape(points,color){
 ctx.fillStyle=color;ctx.beginPath();
 points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
 ctx.closePath();ctx.fill();
}
const palettes={
 pond:['#edc486','#bb8f72','#647f70','#789359','#4f7c74'],
 forest:['#e8c38b','#a39a74','#476858','#6d8753','#5b8176'],
 mountain:['#b8d5d4','#8ca7a9','#526f72','#74865e','#6093a0'],
 coast:['#e8aa84','#cb8172','#715c64','#8a9066','#4e8496'],
 valley:['#b6d2a4','#97aa89','#537e72','#78995e','#5b9691'],
 camp:['#e8c494','#b29a7a','#54786b','#7b965e','#63998c'],
 night:['#354466','#55516b','#38465b','#465f53','#496477'],
 workshop:['#c68b66','#a57355','#725545','#7a674c','#619289'],
 village:['#e8bf9c','#bc997d','#886e62','#8b8b66','#63838b'],
 damPass:['#d4e4b7','#90ae98','#668e75','#759c63','#548f86'],
 packPass:['#e8ac78','#b77873','#776157','#5d7651','#51766e'],
 ridgePass:['#bad4df','#8da6b5','#5e768a','#78817d','#648d9a'],
 lightPass:['#657797','#77849c','#515f79','#637968','#4d7587'],
 clanPass:['#475362','#626878','#3c5a54','#53664e','#53687a']
};
function fir(x,y,size){
 rect(x-1,y-size,3,size+3,'#574d40');
 for(let layer=0;layer<5;layer++){
  const w=Math.round(size*(layer+1)/7),top=y-size*2+layer*Math.ceil(size/3);
  rect(x-w,top,w*2+1,Math.ceil(size/3)+1,'#30574c');
  rect(x-w,top,w,2,'#47765c');
 }
}
function drawPennant(poleX,groundY,color,emblem){
 const left=poleX+2,top=groundY-35,height=19;
 rect(poleX-3,groundY-1,8,2,'#496853');
 rect(poleX,top-3,1,38,'#354f51');
 rect(poleX,top-3,1,2,'#f3d48f');
 for(let row=0;row<height;row++){
  const width=25-Math.floor(Math.abs(row-9)*2.5);
  rect(left,top+row,width,1,'#263f35');
  if(row>0&&row<height-1)rect(left,top+row,width-2,1,color);
 }
 rect(left,top+1,1,height-2,'#ffecab');
 ctx.fillStyle='#283930';
 paintEmblem(ctx,emblem,left+4,top+Math.floor((height-badgePatterns[emblem].length)/2));
}
function drawHeldPennant(x,y,scale,shirt,emblem,skin){
 const poleX=Math.ceil(x+9*scale)+1,groundY=Math.round(y+19*scale);
 drawPennant(poleX,groundY,shirt,emblem);
 rect(poleX-1,Math.round(y+10*scale),2,2,skin);
}
function drawUniform(paint,x,y,shirt,skin,hair,scarf){
 const size=8;
 paint(x-2,y,9,7,hair);paint(x-1,y+2,7,5,skin);paint(x+4,y+3,1,1,'#3c322e');
 paint(x-4,y+7,13,size,'#263f35');paint(x-3,y+7,11,size-1,shirt);
 for(let row=0;scarf&&row<4;row++){
  const left=x-1+row,width=8-2*row,top=y+7+row;
  paint(left,top,width,1,scarf.trim);
  if(width>2)paint(left+1,top,width-2,1,scarf.scarf);
 }
 paint(x-1,y+7+size,2,4,'#423934');paint(x+4,y+7+size,2,4,'#423934');
}
function sprite(x,y,shirt,skin,hair,scale,hero=false,scarf=false){
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);x=0;y=0;const size=8;
 rect(x-5,y+size+11,15,2,'#496853');
 drawUniform(rect,x,y,shirt,skin,hair,scarf?state.profile:null);
 if(hero){
  const worn=state.history.map(entry).filter(({chapter,event,selected})=>{
   const label=symbolFor(event,selected);
   return chapter===state.chapter&&label&&!['Compromiso con el Clan','Proyecto Personal de Vida'].includes(label);
  }).slice(-3);
  worn.forEach(({event,selected},i)=>rect(4-i*2,11,1,1,badgeColors[symbolFor(event,selected)]||'#f8e3ae'));
 }
 ctx.restore();
}
function drawPlayerMarker(x,y,scale){
 const center=Math.round(x+2*scale),top=y-10;
 for(let row=0;row<5;row++){
  const half=4-row;
  rect(center-half,top+row,half*2+1,1,'#141815');
  if(row>0&&half>0)rect(center-half+1,top+row,half*2-1,1,'#ffe5a0');
 }
}

function drawPassage(scene,water,pathChoice){
 if(scene==='damPass'){
  for(let y=103;y<180;y+=2){
   const bank=209+Math.round(Math.sin(y/19)*9),right=303+Math.round(Math.sin(y/18)*6);
   rect(bank-3,y,right-bank+5,2,'#b4b988');rect(bank,y,right-bank,2,water);
   if(y%8===1){rect(bank+9,y,15,1,'#b0d1a7');rect(bank+42,y,22,1,'#8bbbb0')}
  }
  rect(207,122,91,5,'#5d5140');
  for(let x=208;x<298;x+=5)rect(x,116,4,8,x%2?'#b88759':'#cb9e65');
  for(const x of [214,239,264,290])rect(x,106,2,19,'#795b43');
  rect(215,108,76,2,'#a17650');
  for(const x of [210,224,279,287]){rect(x,157,2,9,'#496749');rect(x+1,158,5,1,'#96ac67')}
  rect(235,152,36,4,'#755b41');rect(238,150,22,2,'#c29a62');
 }else if(scene==='packPass'){
  [[241,117,12],[272,120,14],[286,144,12],[268,163,14],[239,166,10],[219,147,10]].forEach(([x,y,w])=>{
   rect(x,y,w,5,'#596353');rect(x+2,y-2,w-3,3,'#9b9d78');
  });
  rect(243,145,35,3,'#514c41');rect(248,141,25,5,'#714939');
  rect(253,137,15,8,'#de7650');rect(257,132,9,10,'#ffc471');rect(261,128,3,11,'#ffec9a');
  rect(251,126,2,2,'#eeb571');rect(268,122,2,2,'#df9f69');
  for(const x of [82,101,229,290])fir(x,107,13);
 }else if(scene==='ridgePass'){
  shape([[6,82],[65,38],[85,54],[114,29],[148,59],[177,46],[212,73],[212,97],[6,97]],'#7e9aaa');
  shape([[50,49],[65,38],[79,49],[68,47],[64,52],[61,46]],'#ebefdd');
  shape([[97,45],[114,29],[134,47],[120,43],[113,49],[110,42]],'#ebefdd');
  shape([[200,118],[226,104],[252,110],[286,101],[320,111],[320,180],[222,180],[237,151]],'#66767a');
  for(const [x,y,w] of [[244,143,23],[246,137,19],[250,132,12],[253,127,7]]){
   rect(x,y,w,5,'#4e616a');rect(x+2,y,w-4,2,'#b0bcad');
  }
  rect(275,114,2,31,'#645a53');rect(276,115,19,4,'#d7c58e');rect(269,123,7,3,'#d7c58e');
 }else if(scene==='lightPass'){
  for(let y=91;y<180;y+=2){
   const bank=230+Math.round(Math.sin(y/20)*11);
   rect(bank-4,y,324-bank,2,'#a0a388');rect(bank,y,320-bank,2,water);
   if(y%8===1)rect(bank+11,y,26,1,'#94b7b1');
  }
  shape([[269,70],[320,55],[320,86]],'#c5b689');
  rect(259,73,18,42,'#e8d2a4');rect(259,85,18,6,'#a65c58');rect(259,100,18,6,'#a65c58');
  rect(256,67,24,7,'#4a505f');rect(263,68,12,4,'#fff0a1');rect(266,108,5,7,'#545259');
  for(let y=129;y<180;y+=2){const edge=199+Math.floor((y-129)*.5);rect(edge,y,7,2,'#b8a376')}
  rect(203,128,2,17,'#594e41');rect(205,128,11,3,'#d4bb82');
 }else if(scene==='clanPass'){
  for(const [x,y] of [[34,39],[65,26],[126,47],[183,25],[224,30],[285,21],[295,52]])rect(x,y,2,1,'#dbd0aa');
  rect(217,90,81,39,'#775f50');rect(217,122,81,7,'#51534a');
  shape([[209,91],[231,71],[283,71],[306,91]],'#514947');
  rect(231,97,16,12,'#e7bf73');rect(232,102,14,1,'#906449');rect(238,98,1,10,'#906449');
  rect(255,97,17,32,'#453a36');rect(258,99,11,23,'#d09960');rect(263,109,3,2,'#f3d288');
  rect(279,98,10,8,'#e7bf73');rect(284,99,1,6,'#906449');
  shape([[255,129],[272,129],[299,167],[228,167]],'#8b7959');
  rect(207,121,2,19,'#53463a');rect(204,118,8,7,'#f3c572');rect(205,126,6,2,'#b07856');
 }else return;
 if(pathChoice!==null&&scene!=='damPass'){
  if(pathChoice===0){
   rect(218,161,13,5,'#464a40');rect(220,158,9,4,'#dccc9a');rect(224,158,1,4,'#8f856e');
  }else{
   rect(213,161,13,5,'#464a40');rect(216,157,8,5,'#f1dab0');rect(217,159,5,1,'#b79e7a');
  }
 }
}
function drawCamp(theme,chapter,water,night){
 const season=theme.season;
 const tent=(x,y,color,shade)=>{
  rect(x-12,y,40,3,'#4e654e');
  shape([[x-12,y],[x,y-17],[x+17,y-18],[x+29,y],[x+11,y]],shade);
  shape([[x-12,y],[x,y-17],[x+11,y]],color);
  shape([[x-4,y],[x,y-9],[x+4,y]],'#463f39');
 };
 if(chapter===0||chapter===3){
  for(let y=98;y<180;y+=2){
   const bank=(chapter===0?270:284)+Math.round(Math.sin(y/17)*6);
   rect(bank-3,y,323-bank,2,'#b3a980');rect(bank,y,320-bank,2,water);
   if(y%8===0)rect(bank+6,y,15,1,'#a5cbba');
  }
 }
 if(chapter===0){
  rect(267,118,36,3,'#735d46');
  for(let x=267;x<302;x+=5)rect(x,116,4,3,'#c59b67');
  rect(274,113,2,8,'#866747');rect(295,113,2,8,'#866747');
 }else if(chapter===1){
  for(const [x,y,size] of [[223,110,14],[243,105,19],[285,105,17],[305,109,15]])fir(x,y,size);
  for(const x of [272,291,309]){rect(x,136,2,13,'#5b5142');rect(x-1,135,4,3,'#efc378')}
 }else if(chapter===2){
  shape([[205,82],[228,53],[258,78],[283,51],[320,82],[320,104],[205,104]],'#788f9a');
  shape([[217,67],[228,53],[244,67],[233,64],[228,70],[225,64]],'#e5ebd6');
  shape([[273,65],[283,51],[301,67],[287,63],[283,69],[280,63]],'#e5ebd6');
  for(const [x,y,w] of [[271,152,17],[274,147,11],[276,143,6]])rect(x,y,w,4,'#a9aca0');
 }else if(chapter===3){
  rect(288,75,12,32,'#e4d7b4');rect(288,83,12,5,'#a76862');rect(284,70,20,6,'#645767');
  rect(291,70,6,4,'#ffec9a');
  if(night)shape([[298,70],[320,63],[320,76]],'#b9aa78');
 }else{
  shape([[258,121],[265,121],[289,180],[278,180]],'#b1a67b');
  rect(266,135,2,16,'#5e5745');rect(261,136,13,3,'#c9b080');rect(266,131,12,3,'#d7c18d');
  rect(292,127,11,3,'#7c8073');rect(295,123,6,4,'#9b9e8d');
 }
 const [guest1,guest2]=theme.guests.map(index=>chapters[index].shirt);
 tent(222,112,guest1,'#5c7764');
 tent(258,116,guest2,'#5d6e5f');
 if(season==='Navidad'){
  for(const [x,y,width] of [[56,136,18],[88,155,27],[194,148,18],[267,124,14],[296,166,19]])rect(x,y,width,2,'#d7e5df');
  rect(215,99,15,2,'#e4f0e5');rect(251,103,15,2,'#e4f0e5');
  for(const [x,y] of [[74,86],[110,74],[127,101],[207,84],[230,74],[279,82]])rect(x,y,1,1,'#e7f2e9');
 }else if(season==='primavera'){
  for(const [x,y] of [[57,139],[70,149],[183,162],[195,153],[277,157],[296,162],[307,146]]){
   rect(x,y,4,1,'#e4a8b2');rect(x+1,y+1,2,2,'#e9d39a');
  }
 }else if(season==='verano'){
  for(const [x,y] of [[64,151],[74,158],[186,163],[272,143],[280,148],[298,156]]){
   rect(x,y-2,1,3,'#d9b36b');rect(x+2,y,2,1,'#bb9d61');
  }
 }
 if(night){
  rect(271,154,22,4,'#42362e');rect(276,151,13,5,'#c4744d');
  rect(280,146,7,8,'#fbad69');rect(282,144,3,9,'#ffe6a5');
 }
}
function draw(branch,scene,year,isResponsible,showPennant,companions,pathChoice=null,welcome=null,welcomeColor,camp=null,companionPennant=false){
 const daytime=camp?.season==='Navidad'?['#cadbdc','#9eafb2','#778f98','#aabfba','#709ba5']:
  camp?.season==='primavera'?['#d7e9be','#92ac92','#58846c','#80a86c','#639d94']:camp?.palette;
 const [sky,far,hill,ground,water]=camp&&scene==='camp'?daytime:palettes[scene];
 let seed=93+state.chapter*139;
 const roll=n=>{seed=(1664525*seed+1013904223)>>>0;return (seed>>>12)%n};
 rect(0,0,320,180,sky);
 const disc=scene==='night'?'#ebdfb5':'#ffe7a7';
 rect(243,16,24,24,disc);rect(249,12,12,32,disc);rect(239,22,32,12,disc);
 if(scene==='night'){
  rect(253,12,18,20,sky);
  for(let i=0;i<38;i++)rect(roll(320),12+roll(53),1,1,'#e1d5bb');
 }else{
  for(const [x,y] of [[37,30],[99,18],[174,28]]){
   rect(x,y+3,26,3,'#f8e5ba');rect(x+5,y,13,3,'#f8e5ba');
  }
 }
 shape([[0,79],[34,56],[57,64],[96,32],[130,61],[154,53],[194,72],[229,45],[275,58],[320,45],[320,114],[0,114]],far);
 if(scene==='mountain')shape([[76,48],[96,32],[116,50],[100,45],[94,51],[89,43]],'#e9e9cf');
 shape([[0,87],[47,73],[73,83],[108,71],[156,92],[196,75],[231,84],[282,70],[320,88],[320,133],[0,133]],hill);
 for(let x=0;x<320;x+=2){
  const y=95+Math.round(Math.sin(x/35)*6);
  rect(x,y,2,180-y,ground);
 }
 for(let i=0;i<330;i++){
  const x=roll(320),y=100+roll(80);
  rect(x,y,1+roll(5),1,i%3?'#8aa267':'#647d55');
 }
 if(scene==='pond'||scene==='valley'){
  for(let y=103;y<180;y+=2){
   const center=(scene==='pond'?223:262)+Math.round(Math.sin(y/17)*13),w=15+Math.floor((y-103)*.55);
   rect(center-5,y,w+9,2,'#b0a574');rect(center,y,w,2,water);
   if(y%6===1)rect(center+roll(w-4),y,4+roll(7),1,'#9cc8a6');
  }
  if(scene==='pond')for(let x=239;x<274;x+=4)rect(x,151,3,8,x%8===7?'#8e6147':'#aa8051');
 }
 if(scene==='coast'){
  for(let y=92;y<180;y+=2){
   const bank=209+Math.round(Math.sin(y/19)*10);
   rect(bank-5,y,320-bank+5,2,'#c7ae81');rect(bank,y,320-bank,2,water);
   if(y%8===0)rect(bank+roll(320-bank-13),y,12+roll(8),1,'#94bfbc');
  }
  rect(245,71,16,45,'#ead3ae');rect(245,83,16,7,'#b66156');rect(245,100,16,6,'#b66156');
  rect(242,66,22,7,'#684d50');rect(248,67,10,4,'#ffd678');rect(250,109,6,7,'#664c46');
 }
 for(let i=0;i<58;i++){
  const x=roll(320),y=102+roll(72);
  if(x<70||y<115&&x<195||x>285&&scene!=='coast')fir(x,y,5+roll(8));
 }
 for(let y=112;y<180;y+=2){
  const center=112+Math.round(Math.sin(y/21)*15);
  rect(center-8,y,17,2,'#b2a072');
 }
 if(!camp&&['mountain','valley','camp','night'].includes(scene)){
  shape([[216,131],[229,110],[246,109],[261,131]],'#bc7959');
  shape([[216,131],[229,110],[240,131]],'#e5b171');shape([[224,131],[229,119],[235,131]],'#55493c');
 }
 if(scene==='forest'){
  rect(248,130,18,6,'#694f41');rect(248,129,5,8,'#ba9363');rect(249,131,3,4,'#866748');
 }

 if(!camp&&(scene==='camp'||scene==='night')){
  rect(268,144,22,4,'#42362e');rect(273,141,13,5,'#c4744d');
  rect(277,136,7,9,'#fbad69');rect(279,134,3,10,'#ffe6a5');
 }
 if(scene==='village'){
  for(const [x,w,c] of [[85,48,'#d7ad90'],[139,58,'#d3bf91'],[204,57,'#d3a386']]){
   rect(x,77,w,47,c);shape([[x-4,78],[x+10,62],[x+w-7,62],[x+w+4,78]],'#935b55');
   rect(x+7,85,10,9,'#547773');rect(x+w-18,85,10,9,'#547773');rect(x+Math.floor(w/2)-5,104,11,20,'#74534b');
  }
 }
 if(scene==='workshop'){
  rect(0,0,320,180,'#a06f56');rect(0,106,320,74,'#765941');
  for(let x=0;x<320;x+=24)rect(x,105,1,75,'#664c3d');
  for(let y=18;y<106;y+=15)rect(0,y,320,1,'#865a4a');
  rect(39,44,74,52,'#63513f');rect(44,48,64,43,'#a3c4a0');rect(74,49,3,42,'#e0c698');rect(44,67,64,3,'#e0c698');
  rect(228,104,81,8,'#c0925e');rect(231,112,6,25,'#4e4738');rect(299,112,6,25,'#4e4738');
  rect(236,97,18,6,'#edc77f');rect(260,98,16,5,'#899673');rect(284,96,10,7,'#b56350');
  rect(154,55,47,24,'#6a5441');rect(157,58,41,18,'#d1a878');rect(169,65,21,2,'#805e47');
 }
 drawPassage(scene,water,pathChoice);
 if(camp&&!camp.ceremony)drawCamp(camp,state.chapter,water,scene==='night');
 if(camp&&!camp.privateCeremony){
  const guestPositions=camp.ceremony?[[111,100],[139,103],[166,99],[194,102]]:[[203,125],[219,148],[242,125],[259,148]];
  const guests=camp.guests.filter(index=>!welcome||index!==state.chapter+1);
  guests.forEach((index,i)=>{
   const [x,y]=guestPositions[i];
   const scale=camp.ceremony?.68+index*.1:.87+index*.15;
   sprite(x,y,chapters[index].shirt,i%2===0?'#dca279':'#966648',i%2===0?'#4c3a31':'#433731',scale,false,i%2===0);
  });
 }
 const step=state.turn;
 const size=isResponsible?1.64:.82+state.chapter*.15+(year-1)*.045;
 const adult=state.history.find(record=>record.turn===responsibilityTurn);
 const uniform=playerShirt(state.chapter,state.turn);
 const children=isResponsible?(adult?.index===1?chapters[1].shirt:chapters[0].shirt):branch.shirt;
 const scarf=!welcome&&branchPromiseMade(state.chapter);
 const [arrivalX,arrivalY]=welcome?.positions[0]||[172,125];
 const heroX=welcome?arrivalX-(pathChoice===null?22:18):150,heroY=arrivalY+3,heroSkin='#e8b283';
 const heroSize=welcome?(state.chapter===chapters.length-1?1.64:.82+(state.chapter+1)*.15):size;
 sprite(heroX,heroY,uniform,heroSkin,'#584436',heroSize,true,scarf);
 const positions=welcome?[[96,119],[126,147],[103,141]]:companionPennant?[[heroX-54,119],[heroX-24,147],[heroX-47,141]]:
  showPennant||camp?[[heroX-46,119],[heroX-24,147],[heroX-52,140]]:[[85+step*2,119],[116,147],[193,140]];
 let companionBearer;
 companions.forEach(({id:friendId,scarf:friendScarf},index)=>{
  const [x,y]=positions[index];
  const friend=friends[friendId];
  const friendYear=friendStage(friendId,scoutPosition(state.chapter,state.turn)).year;
  const friendSize=isResponsible?.86:.82+state.chapter*.15+(friendYear-1)*.045;
  sprite(x,y,children,friend.skin,friend.hair,friendSize,false,friendScarf);
  if((welcome||companionPennant)&&index===0)companionBearer={x,y,scale:friendSize,skin:friend.skin};
 });
 if(welcome){
  const arrivalSize=state.chapter===chapters.length-1?1.64:.82+(state.chapter+1)*.15;
  welcome.positions.forEach(([x,y],index)=>{
   const skin=index===0?'#dca279':'#966648',hair=index===0?'#4c3a31':'#433731',scale=arrivalSize+index*.045;
   sprite(x,y,welcomeColor,skin,hair,scale,false,index===welcome.positions.length-1);
   if(state.chapter+1<chapters.length&&index===welcome.positions.length-1)
    drawHeldPennant(x,y,scale,welcomeColor,pennantEmblems[state.chapter+1],skin);
  });
 }
 if(companionBearer){
  const {x,y,scale,skin}=companionBearer;
  drawHeldPennant(x,y,scale,branch.shirt,pennantEmblems[state.chapter],skin);
 }
 if(showPennant)drawHeldPennant(heroX,heroY,size,branch.shirt,pennantEmblems[state.chapter],heroSkin);
 drawPlayerMarker(heroX,heroY,heroSize);
}
