(()=>{
const $=id=>document.getElementById(id), canvas=$('animCanvas');if(!canvas)return;
const ctx=canvas.getContext('2d');
const palettes={classroom:['#8dc7e8','#f4d7a1','#49627b'],city:['#111b42','#ed8bc7','#222c52'],park:['#9dd9a5','#e9f3c6','#4e9b65'],home:['#e9b8a0','#f5d9b9','#b96d70'],space:['#171b55','#8a7cf3','#343b85'],beach:['#78c9e6','#ffe1a4','#e9a85e'],cafe:['#d9a77e','#f2d3a8','#744d40'],office:['#b7c9df','#e9edf5','#63768d'],library:['#8b6f56','#e3cba7','#493d38'],hospital:['#bce6e2','#f2faf8','#648d91'],shop:['#e7b1c8','#f6e1c9','#a36a8b']};
const names={classroom:'Classroom',city:'City night',park:'Park',home:'Living room',space:'Space',beach:'Beach',cafe:'Cafe',office:'Office',library:'Library',hospital:'Hospital',shop:'Shop'};
const chars={a:{name:'Alex',look:'cool',outfit:'#8b5cf6',mood:'happy',skin:'#f1bd98',hairColor:'#24263a'},b:{name:'Jamie',look:'happy',outfit:'#ec4899',mood:'surprised',skin:'#a96845',hairColor:'#633c2d'},c:{name:'Taylor',look:'nerd',outfit:'#16a085',mood:'happy',skin:'#d99a70',hairColor:'#342b37'},d:{name:'Riley',look:'wild',outfit:'#e67e22',mood:'surprised',skin:'#70432f',hairColor:'#d84c83'}};
const activeActors=['a','b'];
const scenes=[{bg:'classroom',action:'talk',duration:6,lines:[{speaker:'a',text:'I studied all night… but forgot the exam was tomorrow!'}],camera:'wide',filter:'none',prop:'none',title:'',transition:'cut',keyframes:[]}];
let current=0,active='a',playing=false,playStart=0,previewTime=0,raf=0,blob=null,url=null,recording=false,exportTimer=null,customBackground=null,musicAudio=null,musicUrl=null,audioContext=null,musicDestination=null,voiceRecorder=null,voiceChunks=[],voiceStream=null,voiceAudio=null,voiceUrl=null;
const scene=()=>scenes[current], duration=()=>scenes.reduce((n,s)=>n+Number(s.duration),0);
function status(s){$('animStatus').textContent=s}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function syncControls(){
 const c=chars[active];$('animActor').innerHTML=activeActors.map(k=>'<option value="'+k+'">'+esc(chars[k].name)+'</option>').join('');$('animActor').value=active;$('animName').value=c.name;$('animOutfit').value=c.outfit;$('animMood').value=c.mood;$('animSkin').value=c.skin;$('animHairColor').value=c.hairColor;$('animGesture').value=c.gesture||'scene';
 $('animAddActor').disabled=activeActors.length>=4;
 document.querySelectorAll('[data-avatar]').forEach(b=>b.classList.toggle('selected',b.dataset.avatar===c.look));
 $('animSpeaker').innerHTML=activeActors.map(k=>'<option value="'+k+'">'+esc(chars[k].name)+'</option>').join('');
 $('animSceneTitle').textContent='Scene '+(current+1)+' · '+names[scene().bg];
 $('animTime').textContent='Scene '+(current+1)+' of '+scenes.length;
 $('animScrub').max=String(scene().duration);
 $('animScrub').value=String(Math.min(previewTime,Number(scene().duration)));
 $('animPlayheadLabel').textContent='00:'+String(Math.floor(previewTime/60)).padStart(2,'0')+'.'+String(Math.floor(previewTime%60)).padStart(2,'0');
 const keys=Array.isArray(scene().keyframes)?scene().keyframes:[];
 $('animKeyframeTrack').innerHTML=keys.length?keys.map((k,i)=>'<button type="button" class="anim-keyframe-dot" data-keyframe="'+i+'" style="left:'+Math.max(0,Math.min(100,Number(k.time)/Number(scene().duration)*100))+'%" title="'+esc(k.action)+' at '+Number(k.time).toFixed(1)+'s">◆</button>').join(''):'<span class="anim-keyframe-empty">No keyframes yet</span>';
 $('animScriptList').innerHTML=scene().lines.length?scene().lines.map((l,i)=>'<div class="anim-script-line"><b>'+esc(chars[l.speaker].name)+'</b><span>'+esc(l.text)+' <small>· '+esc(({talk:'Talking',laugh:'Laughing',think:'Thinking',point:'Pointing',wave:'Waving',cheer:'Celebrating',sit:'Sitting'}[l.action]||'Talking'))+'</small></span><button type="button" data-remove-line="'+i+'" aria-label="Remove dialogue">×</button></div>').join(''):'<p class="small muted">No dialogue yet. Add a line to start the conversation.</p>';
 document.querySelectorAll('[data-bg]').forEach(b=>b.classList.toggle('selected',b.dataset.bg===scene().bg));
 $('animAction').value=scene().action;$('animDuration').value=String(scene().duration);
 ['animCamera','animFilter','animProp','animTitle','animTransition'].forEach((id,i)=>{const key=['camera','filter','prop','title','transition'][i];$(id).value=scene()[key]||({camera:'wide',filter:'none',prop:'none',title:'',transition:'cut'}[key])});
 $('animSceneList').innerHTML=scenes.map((s,i)=>'<button type="button" class="anim-scene-card '+(i===current?'selected':'')+'" data-scene="'+i+'"><span class="anim-scene-number">SCENE '+(i+1)+'</span><b>'+names[s.bg]+'</b><small>'+s.lines.length+' dialogue line'+(s.lines.length===1?'':'s')+' · '+s.duration+' sec</small>'+(scenes.length>1?'<i data-delete-scene="'+i+'" title="Delete scene">×</i>':'')+'</button>').join('');
}
function rounded(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function background(bg,t){
 const c=palettes[bg],g=ctx.createLinearGradient(0,0,0,540);g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);ctx.fillStyle=g;ctx.fillRect(0,0,960,540);
 if(bg==='classroom'){
  rounded(65,55,830,245,18,'#eaf3f7');rounded(100,85,760,195,8,'#b6d9e8');ctx.strokeStyle='#7598ad';ctx.lineWidth=7;ctx.strokeRect(100,85,760,195);ctx.beginPath();ctx.moveTo(480,85);ctx.lineTo(480,280);ctx.moveTo(100,182);ctx.lineTo(860,182);ctx.stroke();
  rounded(0,360,960,180,0,'#bd8a5b');rounded(90,335,780,32,8,'#78533f');rounded(130,370,18,170,3,'#78533f');rounded(810,370,18,170,3,'#78533f');
 }else if(bg==='city'){
  ctx.fillStyle='#ffe8a3';ctx.beginPath();ctx.arc(760,100,42,0,7);ctx.fill();
  for(let i=0;i<10;i++){let x=i*105;let h=120+(i*53)%180;ctx.fillStyle=i%2?'#26335f':'#303d70';ctx.fillRect(x,360-h,88,h);for(let yy=375-h;yy<345;yy+=28)for(let xx=x+15;xx<x+75;xx+=28){ctx.fillStyle='#f7d78b';ctx.fillRect(xx,yy,10,13)}}
  ctx.fillStyle='#171d3d';ctx.fillRect(0,360,960,180);
 }else if(bg==='park'||bg==='beach'){
  ctx.fillStyle=bg==='park'?'#78b879':'#e9d29b';ctx.fillRect(0,330,960,210);
  if(bg==='beach'){ctx.fillStyle='#ffe5a0';ctx.beginPath();ctx.arc(770,110,54,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(250,385,90,16,0,0,7);ctx.fill()}
  else{for(let i=0;i<6;i++){let x=60+i*170;ctx.fillStyle='#76543b';ctx.fillRect(x+28,210,22,170);ctx.fillStyle=i%2?'#378b59':'#2d9a63';ctx.beginPath();ctx.arc(x+40,200,65,0,7);ctx.fill()}}
 }else if(bg==='home'){
  ctx.fillStyle='#e8c4a5';ctx.fillRect(0,0,960,380);ctx.fillStyle='#9a6b62';ctx.fillRect(0,380,960,160);
  rounded(90,110,230,165,12,'#8ac7df');ctx.strokeStyle='#fff';ctx.lineWidth=10;ctx.strokeRect(90,110,230,165);
  rounded(520,285,350,120,28,'#9a6074');rounded(550,250,290,90,25,'#d28da1');rounded(565,405,18,70,5,'#60455b');rounded(810,405,18,70,5,'#60455b');
 }else if(bg==='cafe'){
  ctx.fillStyle='#8d5b47';ctx.fillRect(0,0,960,370);ctx.fillStyle='#c58b5d';ctx.fillRect(0,370,960,170);rounded(90,75,260,210,14,'#f4d6a7');rounded(520,270,300,25,10,'#654333');ctx.fillStyle='#654333';ctx.fillRect(565,295,18,110);ctx.fillRect(760,295,18,110);rounded(130,385,250,20,8,'#51392f');
 }else if(bg==='office'){
  ctx.fillStyle='#d9e3ee';ctx.fillRect(0,0,960,375);ctx.fillStyle='#7c8da1';ctx.fillRect(0,375,960,165);rounded(80,70,300,210,10,'#9fd3e7');ctx.strokeStyle='#fff';ctx.lineWidth=9;ctx.strokeRect(80,70,300,210);rounded(500,315,340,24,7,'#6d7889');ctx.fillStyle='#586575';ctx.fillRect(540,339,18,90);ctx.fillRect(785,339,18,90);
 }else if(bg==='library'){
  ctx.fillStyle='#6d4d3a';ctx.fillRect(0,0,960,390);ctx.fillStyle='#bd986c';ctx.fillRect(0,390,960,150);for(let y=65;y<350;y+=95){rounded(55,y,850,12,4,'#4b3328');for(let x=75;x<865;x+=52){ctx.fillStyle=['#b65d58','#527c9c','#d1a34e','#668a68'][Math.floor(x/52+y)%4];ctx.fillRect(x,y-48,35,48)}}
 }else if(bg==='hospital'){
  ctx.fillStyle='#e9f5f2';ctx.fillRect(0,0,960,380);ctx.fillStyle='#a8d2ce';ctx.fillRect(0,380,960,160);rounded(110,95,740,210,18,'#fff');rounded(130,265,700,40,8,'#78b9b2');rounded(180,200,170,75,12,'#b8e0dc');ctx.fillStyle='#e05e6b';ctx.fillRect(455,115,32,105);ctx.fillRect(420,150,102,32);
 }else if(bg==='shop'){
  ctx.fillStyle='#f5d9e5';ctx.fillRect(0,0,960,380);ctx.fillStyle='#b77b9a';ctx.fillRect(0,380,960,160);for(let x=80;x<900;x+=210){rounded(x,105,150,250,10,'#fff0d5');ctx.fillStyle='#c66c91';ctx.fillRect(x+12,180,126,12);ctx.fillStyle='#8e9fc3';ctx.fillRect(x+20,140,35,40);ctx.fillStyle='#e1b65e';ctx.fillRect(x+75,130,42,50)}
 }else{
  ctx.fillStyle='#fff';for(let i=0;i<40;i++){ctx.globalAlpha=.5;ctx.beginPath();ctx.arc((i*191)%960,(i*79)%330,2+(i%3),0,7);ctx.fill()}ctx.globalAlpha=1;
  ctx.fillStyle='#7770d5';ctx.beginPath();ctx.arc(750,150,70,0,7);ctx.fill();ctx.fillStyle='#4e4ca6';ctx.beginPath();ctx.arc(780,130,65,0,7);ctx.fill();
  ctx.fillStyle='#282d75';ctx.fillRect(0,410,960,130);
 }
 if(customBackground)ctx.drawImage(customBackground,0,0,960,540);
}
function character(key,x,base,t,action){
 const c=chars[key];action=c.gesture&&c.gesture!=='scene'?c.gesture:action;const phase=t*9+(key==='b'?Math.PI:key==='c'?Math.PI/2:0),step=action==='walk'||action==='run'?Math.sin(phase):0,stepLift=action==='walk'||action==='run'?Math.max(0,Math.cos(phase))*(action==='run'?24:13):0;
 const bounce=action==='bounce'?Math.abs(Math.sin(t*5+(key==='b'?1:0)))*28:action==='dance'?Math.sin(t*7+(key==='b'?2:0))*14:action==='walk'||action==='run'?Math.abs(Math.sin(phase))*7:Math.sin(t*2+(key==='b'?1:0))*4;
 const lean=action==='dance'?Math.sin(t*7)*.15:action==='walk'?step*.08:Math.sin(t*2)*.025;
 ctx.save();ctx.translate(x,base-bounce);ctx.rotate(lean);
 // Alternating legs and shoes create a visible walking cycle
 ctx.strokeStyle='#303044';ctx.lineWidth=17;ctx.lineCap='round';ctx.beginPath();
 if(action==='walk'||action==='run'){ctx.moveTo(-18,-15);ctx.lineTo(-18-step*25,38-stepLift);ctx.moveTo(18,-15);ctx.lineTo(18+step*25,38-stepLift)}else if(action==='sit'){ctx.moveTo(-18,-15);ctx.lineTo(-18,22);ctx.lineTo(-55,22);ctx.moveTo(18,-15);ctx.lineTo(18,22);ctx.lineTo(55,22)}else{ctx.moveTo(-18,-15);ctx.lineTo(-23,48);ctx.moveTo(18,-15);ctx.lineTo(24,48)}ctx.stroke();
 if(action==='walk'||action==='run'){rounded(-43-step*25,31-stepLift,38,15,8,'#24283a');rounded(8+step*25,31-stepLift,38,15,8,'#24283a')}else if(action==='sit'){rounded(-77,14,38,15,8,'#24283a');rounded(39,14,38,15,8,'#24283a')}else{rounded(-43,39,38,15,8,'#24283a');rounded(8,39,38,15,8,'#24283a')}
 // body and swinging arms
 rounded(-52,-150,104,145,28,c.outfit);
 ctx.strokeStyle=c.skin;ctx.lineWidth=18;ctx.beginPath();ctx.moveTo(-48,-126);ctx.lineTo(action==='highfive'&&key===activeActors[1]?-115:action==='handshake'&&key===activeActors[1]?-105:action==='cheer'?-75:action==='clap'?-8:action==='think'?-12:-72-(action==='walk'||action==='run'?step*22:0),action==='highfive'&&key===activeActors[1]?-155:action==='handshake'&&key===activeActors[1]?-90:action==='cheer'?-205:action==='clap'?-85:action==='think'?-190:-65+(action==='wave'?Math.sin(t*8)*12:0));ctx.moveTo(48,-126);ctx.lineTo(action==='highfive'&&key===activeActors[0]?115:action==='handshake'&&key===activeActors[0]?105:action==='cheer'?75:action==='clap'?8:action==='point'?125:70+(action==='walk'||action==='run'?step*22:0),action==='highfive'&&key===activeActors[0]?-155:action==='handshake'&&key===activeActors[0]?-90:action==='cheer'?-205:action==='clap'?-85:action==='point'?-150:-65);ctx.stroke();
 // neck and head
 rounded(-13,-177,26,34,8,c.skin);
 ctx.fillStyle=c.skin;ctx.beginPath();ctx.ellipse(0,-208,57,66,0,0,7);ctx.fill();
 // ears
 ctx.beginPath();ctx.arc(-55,-207,13,0,7);ctx.arc(55,-207,13,0,7);ctx.fill();
 // hair styles
 ctx.fillStyle=c.hairColor||'#24263a';
 ctx.beginPath();ctx.ellipse(0,-248,59,34,0,Math.PI,Math.PI*2);ctx.fill();
 if(c.look==='wild'){for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*18,-257);ctx.lineTo(i*18-8,-292-Math.abs(i)*3);ctx.lineTo(i*18+12,-260);ctx.fill()}}
 if(c.look==='nerd'){ctx.strokeStyle='#282d43';ctx.lineWidth=5;ctx.beginPath();ctx.arc(-20,-211,16,0,7);ctx.arc(20,-211,16,0,7);ctx.moveTo(-4,-211);ctx.lineTo(4,-211);ctx.stroke()}
 // eyes
 ctx.fillStyle='#252333';ctx.beginPath();ctx.ellipse(-20,-211,5,8,0,0,7);ctx.ellipse(20,-211,5,8,0,0,7);ctx.fill();
 if(c.mood==='surprised'||c.mood==='scared'){ctx.strokeStyle='#5b3540';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,-187,10,0,7);ctx.stroke()}
 else if(c.mood==='sad'){ctx.strokeStyle='#7a3c48';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,-178,17,Math.PI,Math.PI*2);ctx.stroke()}
 else if(c.mood==='angry'){ctx.strokeStyle='#392d38';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-31,-228);ctx.lineTo(-12,-222);ctx.moveTo(12,-222);ctx.lineTo(31,-228);ctx.stroke();ctx.beginPath();ctx.arc(0,-180,15,Math.PI,Math.PI*2);ctx.stroke()}
 else{ctx.strokeStyle='#8c3e51';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,-192,17,.15,Math.PI-.15);ctx.stroke()}
 if(c.mood==='laugh'||action==='talk'){ctx.fillStyle='#71384a';ctx.beginPath();ctx.ellipse(0,-183,10,7+Math.abs(Math.sin(t*9))*5,0,0,7);ctx.fill()}
 // name tag
 rounded(-53,-315,106,27,12,'#11182bdc');ctx.fillStyle='#fff';ctx.font='bold 15px system-ui';ctx.textAlign='center';ctx.fillText(c.name.slice(0,16),0,-296);
 ctx.restore();
}
function draw(t){
 const s=scene();background(s.bg,t);
 const keys=Array.isArray(s.keyframes)?s.keyframes:[],activeKey=keys.filter(k=>Number(k.time)<=t).sort((a,b)=>Number(a.time)-Number(b.time)).pop();
 const action=activeKey?activeKey.action:s.action,basePositions=activeActors.length===1?[480]:activeActors.length===2?[300,665]:activeActors.length===3?[190,480,770]:[145,365,595,815];
 let line;
 line=s.lines.length?s.lines[Math.min(s.lines.length-1,Math.floor(t/(Number(s.duration)/s.lines.length)))]:null;
 const pos={};activeActors.forEach((key,i)=>{pos[key]=(action==='walk'||action==='run')?(activeActors.length===2?(i===0?150+((t*(action==='run'?180:105))%660):810-((t*(action==='run'?180:105))%660)):Math.max(115,Math.min(845,basePositions[i]+Math.sin(t*(action==='run'?3.1:1.8)+i)*115))):basePositions[i]});if((action==='highfive'||action==='handshake')&&activeActors.length>=2){pos[activeActors[0]]=390;pos[activeActors[1]]=570}
 ctx.save();
 const camera=s.camera||'wide',zoom=camera==='close'?1.48:camera==='focus-a'||camera==='focus-b'?1.32:camera==='over'?1.12:1;
 ctx.translate(480,270);ctx.scale(zoom,zoom);ctx.translate(-480, -270);
 if(camera==='focus-a'&&pos.a)ctx.translate(300-pos.a,0);
 if(camera==='focus-b'&&pos.b)ctx.translate(665-pos.b,0);
 activeActors.filter(key=>action==='sit'||chars[key].gesture==='sit'||(line&&line.speaker===key&&line.action==='sit')).forEach(key=>{const x=pos[key];rounded(x-58,395,116,16,7,'#80583f');rounded(x-48,410,12,35,4,'#604431');rounded(x+36,410,12,35,4,'#604431');rounded(x-62,305,12,100,6,'#80583f')});activeActors.forEach(key=>character(key,pos[key],435,t,line&&line.speaker===key?(line.action||'talk'):(action==='sit'?'sit':(action==='talk'?'idle':action))));
 ctx.restore();
 const actionProp=({read:'📖',phone:'📱',sleep:'💤',laugh:'😂'}[action])||s.prop;if(actionProp&&actionProp!=='none'){ctx.font='58px system-ui';ctx.textAlign='center';ctx.fillText(actionProp,850,470)}
 if(line){
  const x=(pos[line.speaker]||480),y=65,w=500,h=105;
  rounded(Math.max(255,Math.min(705,x))-w/2,y,w,h,22,'#ffffffef');ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x-20,y+h-2);ctx.lineTo(x-4,y+h+25);ctx.lineTo(x+18,y+h-2);ctx.fillStyle='#ffffffef';ctx.fill();
  ctx.fillStyle='#28243b';ctx.textAlign='center';ctx.font='bold 20px system-ui';ctx.fillText(chars[line.speaker].name,Math.max(255,Math.min(705,x)),y+29);
  ctx.font='22px system-ui';wrapText(line.text,Math.max(255,Math.min(705,x)),y+62,440,27);
 }
 if(s.filter&&s.filter!=='none'){ctx.save();ctx.globalAlpha=.22;ctx.fillStyle=s.filter==='warm'?'#ff9b42':s.filter==='cool'?'#428bff':s.filter==='mono'?'#777':'#d8b5ff';ctx.fillRect(0,0,960,540);ctx.restore();if(s.filter==='mono'){ctx.save();ctx.globalAlpha=.16;ctx.fillStyle='#222';ctx.fillRect(0,0,960,540);ctx.restore()}}
 if(s.title){rounded(180,445,600,55,15,'#101629d9');ctx.fillStyle='#fff';ctx.font='bold 24px system-ui';ctx.textAlign='center';ctx.fillText(s.title,480,481)}
 if(s.transition==='fade'&&t<.8||s.transition==='soft'&&t<1.2){ctx.save();ctx.globalAlpha=Math.max(0,1-t/(s.transition==='soft'?1.2:.8));ctx.fillStyle='#000';ctx.fillRect(0,0,960,540);ctx.restore()}
 ctx.fillStyle='#ffffffb8';ctx.textAlign='left';ctx.font='bold 17px system-ui';ctx.fillText('CHARTBOOK CARTOON STUDIO',28,34);
 ctx.fillStyle='#fff';ctx.textAlign='right';ctx.font='bold 17px system-ui';ctx.fillText('SCENE '+(current+1),930,34);
}
function wrapText(text,x,y,max,lineH){let words=text.split(' '),line='';for(const word of words){const test=line?line+' '+word:word;if(ctx.measureText(test).width>max&&line){ctx.fillText(line,x,y);line=word;y+=lineH}else line=test}ctx.fillText(line,x,y)}
function tick(now){if(playing){let elapsed=(now-playStart)/1000,acc=0,idx=0;while(idx<scenes.length-1&&elapsed>=acc+Number(scenes[idx].duration)){acc+=Number(scenes[idx].duration);idx++}if(idx!==current){current=idx;syncControls()}draw(elapsed-acc);if(elapsed>=duration()){playing=false;current=scenes.length-1;syncControls();status('Story preview finished. You can replay or export your cartoon.')}}else draw(previewTime);raf=requestAnimationFrame(tick)}
function selectScene(i){current=i;previewTime=0;syncControls();draw(0)}
function updateCharacter(){const c=chars[active];c.name=$('animName').value.trim()||'Character';c.outfit=$('animOutfit').value;c.mood=$('animMood').value;c.skin=$('animSkin').value;c.hairColor=$('animHairColor').value;c.gesture=$('animGesture').value;syncControls()}

function downloadBlob(name,type,data){const u=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1200)}
function ensureAudioMix(){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;if(!audioContext)audioContext=new AC();if(!musicDestination)musicDestination=audioContext.createMediaStreamDestination();return true}
function fillVoices(){if(!('speechSynthesis'in window))return;const keep=$('animVoice').value,voices=speechSynthesis.getVoices();$('animVoice').innerHTML='<option value="">Default device voice</option>'+voices.map((v,i)=>'<option value="'+i+'">'+esc(v.name+' · '+v.lang)+'</option>').join('');$('animVoice').value=keep}
if('speechSynthesis'in window){fillVoices();speechSynthesis.onvoiceschanged=fillVoices}
$('animAddActor').addEventListener('click',()=>{const next=['c','d'].find(k=>!activeActors.includes(k));if(!next)return status('The cast already has four actors.');activeActors.push(next);active=next;syncControls();status(chars[next].name+' joined the cast. Rename and customise this actor.')});
['animSkin','animHairColor'].forEach(id=>$(id).addEventListener('input',updateCharacter));
['animCamera','animFilter','animProp','animTitle','animTransition'].forEach((id,i)=>$(id).addEventListener('input',()=>{scene()[['camera','filter','prop','title','transition'][i]]=$(id).value;draw(0)}));
$('animBackgroundUpload').addEventListener('change',e=>{const file=e.target.files[0];if(!file)return;const image=new Image();image.onload=()=>{customBackground=image;draw(0);status('Your custom background is ready for every scene.')};image.onerror=()=>status('That image could not be loaded.');image.src=URL.createObjectURL(file)});
$('animMusicUpload').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;if(musicUrl)URL.revokeObjectURL(musicUrl);if(musicAudio)musicAudio.pause();musicUrl=URL.createObjectURL(file);musicAudio=new Audio(musicUrl);musicAudio.loop=true;try{if(ensureAudioMix()){const source=audioContext.createMediaElementSource(musicAudio);source.connect(musicDestination);source.connect(audioContext.destination);await audioContext.resume()}await musicAudio.play();status('Music loaded. It will be included in the exported video when audio recording is supported.')}catch(err){status('Music loaded, but browser playback or audio mixing is unavailable.') }});
$('animMusicStop').addEventListener('click',()=>{if(musicAudio)musicAudio.pause();status('Music preview stopped.')});
$('animRecordVoice').addEventListener('click',async()=>{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return status('Microphone recording is not available in this browser.');try{voiceStream=await navigator.mediaDevices.getUserMedia({audio:true});voiceChunks=[];voiceRecorder=new MediaRecorder(voiceStream);voiceRecorder.ondataavailable=e=>{if(e.data.size)voiceChunks.push(e.data)};voiceRecorder.onstop=()=>{voiceStream.getTracks().forEach(t=>t.stop());const recordingBlob=new Blob(voiceChunks,{type:voiceRecorder.mimeType||'audio/webm'});if(voiceUrl)URL.revokeObjectURL(voiceUrl);voiceUrl=URL.createObjectURL(recordingBlob);voiceAudio=new Audio(voiceUrl);if(ensureAudioMix()){const source=audioContext.createMediaElementSource(voiceAudio);source.connect(musicDestination);source.connect(audioContext.destination)}$('animPreviewVoice').disabled=false;$('animRecordVoice').disabled=false;$('animStopVoice').disabled=true;status('Voiceover recorded. Preview it or include it in your exported cartoon.')};voiceRecorder.start();$('animRecordVoice').disabled=true;$('animStopVoice').disabled=false;status('Recording voiceover. Speak clearly, then press Stop recording.')}catch(err){status('Microphone access was not available. Check your browser permission settings.')}});
$('animStopVoice').addEventListener('click',()=>{if(voiceRecorder&&voiceRecorder.state==='recording')voiceRecorder.stop()});
$('animPreviewVoice').addEventListener('click',async()=>{if(!voiceAudio)return;if(audioContext)await audioContext.resume();voiceAudio.currentTime=0;voiceAudio.play().catch(()=>status('Voiceover preview could not be played.'))});
$('animSaveProject').addEventListener('click',()=>{const data={format:'chartbook-animation-project',version:1,chars,activeActors,scenes};downloadBlob('chartbook-animation-project.json','application/json',JSON.stringify(data,null,2));status('Project file saved. Keep it to continue editing later.')});
$('animLoadProject').addEventListener('click',()=>$('animProjectFile').click());
$('animProjectFile').addEventListener('change',e=>{const file=e.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const data=JSON.parse(reader.result);if(data.format!=='chartbook-animation-project'||!Array.isArray(data.scenes)||!data.scenes.length)throw new Error('Invalid project');Object.keys(chars).forEach(k=>{if(data.chars&&data.chars[k])Object.assign(chars[k],data.chars[k])});activeActors.splice(0,activeActors.length,...(Array.isArray(data.activeActors)?data.activeActors.filter(k=>chars[k]).slice(0,4):['a','b']));if(!activeActors.length)activeActors.push('a');scenes.splice(0,scenes.length,...data.scenes.slice(0,8).map(s=>({...s,lines:Array.isArray(s.lines)?s.lines:[]})));current=0;active=activeActors[0];syncControls();draw(0);status('Project loaded successfully.')}catch(err){status('This is not a valid CHARTBOOK animation project.')}e.target.value=''};reader.readAsText(file)});
$('animExportSrt').addEventListener('click',()=>{let offset=0,index=1,out=[];for(const s of scenes){const lines=s.lines||[],slot=Number(s.duration)/Math.max(1,lines.length);lines.forEach((line,i)=>{const start=offset+i*slot,end=Math.min(offset+Number(s.duration),start+slot);const stamp=n=>{const ms=Math.floor((n%1)*1000),sec=Math.floor(n)%60,min=Math.floor(n/60)%60,hr=Math.floor(n/3600);return String(hr).padStart(2,'0')+':'+String(min).padStart(2,'0')+':'+String(sec).padStart(2,'0')+','+String(ms).padStart(3,'0')};out.push(index+++'\n'+stamp(start)+' --> '+stamp(end)+'\n'+chars[line.speaker]?.name+': '+line.text+'\n')});offset+=Number(s.duration)}downloadBlob('chartbook-subtitles.srt','text/plain;charset=utf-8',out.join('\n'));status('Subtitle file exported.')});
document.querySelectorAll('[data-anim-tab]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-anim-tab]').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('[data-anim-panel]').forEach(x=>x.classList.toggle('hidden',x.dataset.animPanel!==b.dataset.animTab))}));
$('animActor').addEventListener('change',e=>{active=e.target.value;syncControls()});
['animName','animOutfit','animMood','animSkin','animHairColor','animGesture'].forEach(id=>$(id).addEventListener('input',updateCharacter));
document.querySelectorAll('[data-avatar]').forEach(b=>b.addEventListener('click',()=>{chars[active].look=b.dataset.avatar;syncControls()}));
document.querySelectorAll('[data-bg]').forEach(b=>b.addEventListener('click',()=>{scene().bg=b.dataset.bg;syncControls()}));
$('animAction').addEventListener('change',e=>scene().action=e.target.value);
$('animDuration').addEventListener('change',e=>{scene().duration=Number(e.target.value);syncControls()});
$('animAddLine').addEventListener('click',()=>{const text=$('animLine').value.trim();if(!text){status('Write a dialogue line first.');return}const speaker=$('animSpeaker').value;scene().lines.push({speaker,text,action:$('animLineAction').value||'talk'});$('animLine').value='';syncControls();status('Dialogue added to Scene '+(current+1)+'.')});
$('animScriptList').addEventListener('click',e=>{const b=e.target.closest('[data-remove-line]');if(b){scene().lines.splice(Number(b.dataset.removeLine),1);syncControls()}});
$('animSpeak').addEventListener('click',()=>{const text=$('animLine').value.trim();if(!text)return status('Write a line to preview the voice.');if(!('speechSynthesis'in window))return status('Voice preview is not available in this browser.');speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text),voices=speechSynthesis.getVoices(),choice=$('animVoice').value;u.rate=Number($('animRate').value);u.pitch=Number($('animPitch').value);if(choice!==''&&voices[Number(choice)])u.voice=voices[Number(choice)];speechSynthesis.speak(u)});
$('animAddScene').addEventListener('click',()=>{if(scenes.length>=20)return status('You can add up to 20 scenes to one movie.');scenes.push({bg:scene().bg,action:'talk',duration:6,lines:[],camera:'wide',filter:'none',prop:'none',title:'',transition:'fade',keyframes:[]});selectScene(scenes.length-1);status('New scene added. Choose its background and add dialogue.')});
$('animDuplicateScene').addEventListener('click',()=>{if(scenes.length>=20)return status('You can add up to 20 scenes to one movie.');const copy=JSON.parse(JSON.stringify(scene()));scenes.splice(current+1,0,copy);selectScene(current+1);status('Scene duplicated. Edit the copy without changing the original.')});
$('animScrub').addEventListener('input',e=>{previewTime=Number(e.target.value);$('animPlayheadLabel').textContent='00:'+String(Math.floor(previewTime/60)).padStart(2,'0')+'.'+String(Math.floor(previewTime%60)).padStart(2,'0');draw(previewTime)});
$('animAddKeyframe').addEventListener('click',()=>{scene().keyframes=Array.isArray(scene().keyframes)?scene().keyframes:[];const time=Number($('animScrub').value);scene().keyframes=scene().keyframes.filter(k=>Math.abs(Number(k.time)-time)>.05);scene().keyframes.push({time,action:$('animAction').value});scene().keyframes.sort((a,b)=>a.time-b.time);syncControls();draw(previewTime);status('Action keyframe added at '+time.toFixed(1)+' seconds.')});
$('animKeyframeTrack').addEventListener('click',e=>{const b=e.target.closest('[data-keyframe]');if(!b)return;const k=scene().keyframes[Number(b.dataset.keyframe)];if(!k)return;previewTime=Number(k.time);$('animScrub').value=String(previewTime);syncControls();draw(previewTime)});
$('animSceneList').addEventListener('click',e=>{const del=e.target.closest('[data-delete-scene]');if(del){e.stopPropagation();if(scenes.length===1)return;scenes.splice(Number(del.dataset.deleteScene),1);current=Math.min(current,scenes.length-1);syncControls();return}const b=e.target.closest('[data-scene]');if(b)selectScene(Number(b.dataset.scene))});
$('animPlay').addEventListener('click',()=>{if(playing)return;playing=true;playStart=performance.now();current=0;syncControls();status('Playing your cartoon story…')});
$('animStop').addEventListener('click',()=>{playing=false;current=0;previewTime=0;syncControls();draw(0)});
function stopStream(stream){stream.getVideoTracks().forEach(t=>t.stop())}
$('animCreate').addEventListener('click',()=>{
 if(recording)return;if(!canvas.captureStream||!window.MediaRecorder)return status('Video export is not supported in this browser. Try an updated Chrome or Edge browser.');
 const stream=canvas.captureStream(30),chunks=[];if(musicDestination){musicDestination.stream.getAudioTracks().forEach(track=>stream.addTrack(track));if(audioContext)audioContext.resume();if(musicAudio){musicAudio.currentTime=0;musicAudio.play().catch(()=>{})}if(voiceAudio){voiceAudio.currentTime=0;voiceAudio.play().catch(()=>{})}}let rec;
 try{rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9'})}catch(e){try{rec=new MediaRecorder(stream)}catch(err){stopStream(stream);return status('This browser cannot record video.')}}
 recording=true;playing=true;current=0;playStart=performance.now();syncControls();
 rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
 rec.onerror=()=>{recording=false;playing=false;stopStream(stream);status('Video export failed. Please try again.')};
 rec.onstop=()=>{recording=false;playing=false;if(musicAudio)musicAudio.pause();if(voiceAudio)voiceAudio.pause();stopStream(stream);blob=new Blob(chunks,{type:rec.mimeType||'video/webm'});if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);$('animResult').src=url;$('animResultWrap').classList.remove('hidden');$('animDownload').disabled=false;$('animShare').disabled=false;$('animUsePost').disabled=false;status('Your cartoon video is ready! Preview, download, share or post it.');current=0;syncControls()};
 rec.start();status('Recording your story… keep this tab open until export finishes.');exportTimer=setTimeout(()=>{if(rec.state==='recording')rec.stop()},duration()*1000);
});
$('animDownload').addEventListener('click',()=>{if(!url)return;const a=document.createElement('a');a.href=url;a.download='chartbook-cartoon-story.webm';a.click()});
$('animShare').addEventListener('click',async()=>{if(!blob)return;const file=new File([blob],'chartbook-cartoon-story.webm',{type:blob.type});try{if(navigator.canShare&&navigator.canShare({files:[file]}))await navigator.share({files:[file],title:'My CHARTBOOK cartoon'});else if(navigator.share)await navigator.share({title:'My CHARTBOOK cartoon',text:'I made a cartoon story with CHARTBOOK!',url:location.href});else status('Download the video and attach it in your social media app.')}catch(e){if(e.name!=='AbortError')status('Sharing was unavailable. Download the video instead.')}});
$('animUsePost').addEventListener('click',()=>{if(!blob)return;const file=new File([blob],'chartbook-cartoon-story.webm',{type:blob.type});const dt=new DataTransfer();dt.items.add(file);$('mediaFile').files=dt.files;$('mediaFile').dispatchEvent(new Event('change',{bubbles:true}));$('postText').value=($('postText').value?$('postText').value+'\n':'')+'🎬 My cartoon story made with CHARTBOOK Animation Studio!';document.querySelector('[data-view="feed"]').click();$('postText').scrollIntoView({behavior:'smooth',block:'center'});status('Your cartoon is attached to the Home post composer. Press Publish post when ready.')});
syncControls();draw(0);raf=requestAnimationFrame(tick);
})();