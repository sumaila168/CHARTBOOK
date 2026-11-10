(()=>{
const $=id=>document.getElementById(id), canvas=$('animCanvas');if(!canvas)return;
const ctx=canvas.getContext('2d');
const palettes={classroom:['#8dc7e8','#f4d7a1','#49627b'],city:['#111b42','#ed8bc7','#222c52'],park:['#9dd9a5','#e9f3c6','#4e9b65'],home:['#e9b8a0','#f5d9b9','#b96d70'],space:['#171b55','#8a7cf3','#343b85'],beach:['#78c9e6','#ffe1a4','#e9a85e']};
const names={classroom:'Classroom',city:'City night',park:'Park',home:'Living room',space:'Space',beach:'Beach'};
const chars={a:{name:'Alex',look:'cool',outfit:'#8b5cf6',mood:'happy'},b:{name:'Jamie',look:'happy',outfit:'#ec4899',mood:'surprised'}};
const scenes=[{bg:'classroom',action:'talk',duration:6,lines:[{speaker:'a',text:'I studied all night… but forgot the exam was tomorrow!'}]}];
let current=0,active='a',playing=false,playStart=0,raf=0,blob=null,url=null,recording=false,exportTimer=null;
const scene=()=>scenes[current], duration=()=>scenes.reduce((n,s)=>n+Number(s.duration),0);
function status(s){$('animStatus').textContent=s}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function syncControls(){
 const c=chars[active];$('animActor').value=active;$('animName').value=c.name;$('animOutfit').value=c.outfit;$('animMood').value=c.mood;
 document.querySelectorAll('[data-avatar]').forEach(b=>b.classList.toggle('selected',b.dataset.avatar===c.look));
 $('animSpeaker').innerHTML=['a','b'].map(k=>'<option value="'+k+'">'+esc(chars[k].name)+'</option>').join('');
 $('animSceneTitle').textContent='Scene '+(current+1)+' · '+names[scene().bg];
 $('animTime').textContent='Scene '+(current+1)+' of '+scenes.length;
 $('animScriptList').innerHTML=scene().lines.length?scene().lines.map((l,i)=>'<div class="anim-script-line"><b>'+esc(chars[l.speaker].name)+'</b><span>'+esc(l.text)+'</span><button type="button" data-remove-line="'+i+'" aria-label="Remove dialogue">×</button></div>').join(''):'<p class="small muted">No dialogue yet. Add a line to start the conversation.</p>';
 document.querySelectorAll('[data-bg]').forEach(b=>b.classList.toggle('selected',b.dataset.bg===scene().bg));
 $('animAction').value=scene().action;$('animDuration').value=String(scene().duration);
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
 }else{
  ctx.fillStyle='#fff';for(let i=0;i<40;i++){ctx.globalAlpha=.5;ctx.beginPath();ctx.arc((i*191)%960,(i*79)%330,2+(i%3),0,7);ctx.fill()}ctx.globalAlpha=1;
  ctx.fillStyle='#7770d5';ctx.beginPath();ctx.arc(750,150,70,0,7);ctx.fill();ctx.fillStyle='#4e4ca6';ctx.beginPath();ctx.arc(780,130,65,0,7);ctx.fill();
  ctx.fillStyle='#282d75';ctx.fillRect(0,410,960,130);
 }
}
function character(key,x,base,t,action){
 const phase=t*9+(key==='b'?Math.PI:0),step=action==='walk'?Math.sin(phase):0,stepLift=action==='walk'?Math.max(0,Math.cos(phase))*13:0;
 const bounce=action==='bounce'?Math.abs(Math.sin(t*5+(key==='b'?1:0)))*28:action==='dance'?Math.sin(t*7+(key==='b'?2:0))*14:action==='walk'?Math.abs(Math.sin(phase))*5:Math.sin(t*2+(key==='b'?1:0))*4;
 const lean=action==='dance'?Math.sin(t*7)*.15:action==='walk'?step*.08:Math.sin(t*2)*.025;
 ctx.save();ctx.translate(x,base-bounce);ctx.rotate(lean);
 // Alternating legs and shoes create a visible walking cycle
 ctx.strokeStyle='#303044';ctx.lineWidth=17;ctx.lineCap='round';ctx.beginPath();
 if(action==='walk'){ctx.moveTo(-18,-15);ctx.lineTo(-18-step*25,38-stepLift);ctx.moveTo(18,-15);ctx.lineTo(18+step*25,38-stepLift)}else{ctx.moveTo(-18,-15);ctx.lineTo(-23,48);ctx.moveTo(18,-15);ctx.lineTo(24,48)}ctx.stroke();
 if(action==='walk'){rounded(-43-step*25,31-stepLift,38,15,8,'#24283a');rounded(8+step*25,31-stepLift,38,15,8,'#24283a')}else{rounded(-43,39,38,15,8,'#24283a');rounded(8,39,38,15,8,'#24283a')}
 // body and swinging arms
 rounded(-52,-150,104,145,28,c.outfit);
 ctx.strokeStyle='#e9ae88';ctx.lineWidth=18;ctx.beginPath();ctx.moveTo(-48,-126);ctx.lineTo(-72-(action==='walk'?step*22:0),-65+(action==='wave'?Math.sin(t*8)*12:0));ctx.moveTo(48,-126);ctx.lineTo(70+(action==='walk'?step*22:0),-65);ctx.stroke();
 // neck and head
 rounded(-13,-177,26,34,8,'#e9ae88');
 ctx.fillStyle='#f1bd98';ctx.beginPath();ctx.ellipse(0,-208,57,66,0,0,7);ctx.fill();
 // ears
 ctx.beginPath();ctx.arc(-55,-207,13,0,7);ctx.arc(55,-207,13,0,7);ctx.fill();
 // hair styles
 ctx.fillStyle=c.look==='wild'?'#d84c83':c.look==='nerd'?'#342b37':c.look==='happy'?'#633c2d':'#24263a';
 ctx.beginPath();ctx.ellipse(0,-248,59,34,0,Math.PI,Math.PI*2);ctx.fill();
 if(c.look==='wild'){for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*18,-257);ctx.lineTo(i*18-8,-292-Math.abs(i)*3);ctx.lineTo(i*18+12,-260);ctx.fill()}}
 if(c.look==='nerd'){ctx.strokeStyle='#282d43';ctx.lineWidth=5;ctx.beginPath();ctx.arc(-20,-211,16,0,7);ctx.arc(20,-211,16,0,7);ctx.moveTo(-4,-211);ctx.lineTo(4,-211);ctx.stroke()}
 // eyes
 ctx.fillStyle='#252333';ctx.beginPath();ctx.ellipse(-20,-211,5,8,0,0,7);ctx.ellipse(20,-211,5,8,0,0,7);ctx.fill();
 if(c.mood==='surprised'){ctx.strokeStyle='#5b3540';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,-187,10,0,7);ctx.stroke()}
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
 const action=s.action;
 // Walk each character across the set in opposite directions, looping smoothly
 const walkA=action==='walk'?150+((t*105)%660):300;
 const walkB=action==='walk'?810-((t*105)%660):665;
 character('a',walkA,435,t,action);character('b',walkB,435,t,action);
 const line=s.lines.length?s.lines[Math.floor(t/2.8)%s.lines.length]:null;
 if(line){
  const x=line.speaker==='a'?360:600,y=70,w=500,h=105;
  rounded(x-w/2,y,w,h,22,'#ffffffef');ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x-20,y+h-2);ctx.lineTo(x-4,y+h+25);ctx.lineTo(x+18,y+h-2);ctx.fillStyle='#ffffffef';ctx.fill();
  ctx.fillStyle='#28243b';ctx.textAlign='center';ctx.font='bold 20px system-ui';ctx.fillText(chars[line.speaker].name, x,y+29);
  ctx.font='22px system-ui';wrapText(line.text,x,y+62,440,27);
 }
 ctx.fillStyle='#ffffffb8';ctx.textAlign='left';ctx.font='bold 17px system-ui';ctx.fillText('CHARTBOOK CARTOON STUDIO',28,34);
 ctx.fillStyle='#fff';ctx.textAlign='right';ctx.font='bold 17px system-ui';ctx.fillText('SCENE '+(current+1),930,34);
}
function wrapText(text,x,y,max,lineH){let words=text.split(' '),line='';for(const word of words){const test=line?line+' '+word:word;if(ctx.measureText(test).width>max&&line){ctx.fillText(line,x,y);line=word;y+=lineH}else line=test}ctx.fillText(line,x,y)}
function tick(now){if(playing){let elapsed=(now-playStart)/1000,acc=0,idx=0;while(idx<scenes.length-1&&elapsed>=acc+Number(scenes[idx].duration)){acc+=Number(scenes[idx].duration);idx++}if(idx!==current){current=idx;syncControls()}draw(elapsed-acc);if(elapsed>=duration()){playing=false;current=scenes.length-1;syncControls();status('Story preview finished. You can replay or export your cartoon.')}}else draw(now/1000);raf=requestAnimationFrame(tick)}
function selectScene(i){current=i;syncControls();draw(0)}
function updateCharacter(){const c=chars[active];c.name=$('animName').value.trim()||'Character';c.outfit=$('animOutfit').value;c.mood=$('animMood').value;syncControls()}
document.querySelectorAll('[data-anim-tab]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-anim-tab]').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('[data-anim-panel]').forEach(x=>x.classList.toggle('hidden',x.dataset.animPanel!==b.dataset.animTab))}));
$('animActor').addEventListener('change',e=>{active=e.target.value;syncControls()});
['animName','animOutfit','animMood'].forEach(id=>$(id).addEventListener('input',updateCharacter));
document.querySelectorAll('[data-avatar]').forEach(b=>b.addEventListener('click',()=>{chars[active].look=b.dataset.avatar;syncControls()}));
document.querySelectorAll('[data-bg]').forEach(b=>b.addEventListener('click',()=>{scene().bg=b.dataset.bg;syncControls()}));
$('animAction').addEventListener('change',e=>scene().action=e.target.value);
$('animDuration').addEventListener('change',e=>{scene().duration=Number(e.target.value);syncControls()});
$('animAddLine').addEventListener('click',()=>{const text=$('animLine').value.trim();if(!text){status('Write a dialogue line first.');return}const speaker=$('animSpeaker').value;scene().lines.push({speaker,text});$('animLine').value='';syncControls();status('Dialogue added to Scene '+(current+1)+'.')});
$('animScriptList').addEventListener('click',e=>{const b=e.target.closest('[data-remove-line]');if(b){scene().lines.splice(Number(b.dataset.removeLine),1);syncControls()}});
$('animSpeak').addEventListener('click',()=>{const text=$('animLine').value.trim();if(!text)return status('Write a line to preview the voice.');if(!('speechSynthesis'in window))return status('Voice preview is not available in this browser.');speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.rate=1;u.pitch=1.05;speechSynthesis.speak(u)});
$('animAddScene').addEventListener('click',()=>{if(scenes.length>=8)return status('You can add up to 8 scenes to one cartoon.');scenes.push({bg:scene().bg,action:'talk',duration:6,lines:[]});selectScene(scenes.length-1);status('New scene added. Choose its background and add dialogue.')});
$('animSceneList').addEventListener('click',e=>{const del=e.target.closest('[data-delete-scene]');if(del){e.stopPropagation();if(scenes.length===1)return;scenes.splice(Number(del.dataset.deleteScene),1);current=Math.min(current,scenes.length-1);syncControls();return}const b=e.target.closest('[data-scene]');if(b)selectScene(Number(b.dataset.scene))});
$('animPlay').addEventListener('click',()=>{if(playing)return;playing=true;playStart=performance.now();current=0;syncControls();status('Playing your cartoon story…')});
$('animStop').addEventListener('click',()=>{playing=false;current=0;syncControls();draw(0)});
function stopStream(stream){stream.getTracks().forEach(t=>t.stop())}
$('animCreate').addEventListener('click',()=>{
 if(recording)return;if(!canvas.captureStream||!window.MediaRecorder)return status('Video export is not supported in this browser. Try an updated Chrome or Edge browser.');
 const stream=canvas.captureStream(30),chunks=[];let rec;
 try{rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9'})}catch(e){try{rec=new MediaRecorder(stream)}catch(err){stopStream(stream);return status('This browser cannot record video.')}}
 recording=true;playing=true;current=0;playStart=performance.now();syncControls();
 rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
 rec.onerror=()=>{recording=false;playing=false;stopStream(stream);status('Video export failed. Please try again.')};
 rec.onstop=()=>{recording=false;playing=false;stopStream(stream);blob=new Blob(chunks,{type:rec.mimeType||'video/webm'});if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);$('animResult').src=url;$('animResultWrap').classList.remove('hidden');$('animDownload').disabled=false;$('animShare').disabled=false;$('animUsePost').disabled=false;status('Your cartoon video is ready! Preview, download, share or post it.');current=0;syncControls()};
 rec.start();status('Recording your story… keep this tab open until export finishes.');exportTimer=setTimeout(()=>{if(rec.state==='recording')rec.stop()},duration()*1000);
});
$('animDownload').addEventListener('click',()=>{if(!url)return;const a=document.createElement('a');a.href=url;a.download='chartbook-cartoon-story.webm';a.click()});
$('animShare').addEventListener('click',async()=>{if(!blob)return;const file=new File([blob],'chartbook-cartoon-story.webm',{type:blob.type});try{if(navigator.canShare&&navigator.canShare({files:[file]}))await navigator.share({files:[file],title:'My CHARTBOOK cartoon'});else if(navigator.share)await navigator.share({title:'My CHARTBOOK cartoon',text:'I made a cartoon story with CHARTBOOK!',url:location.href});else status('Download the video and attach it in your social media app.')}catch(e){if(e.name!=='AbortError')status('Sharing was unavailable. Download the video instead.')}});
$('animUsePost').addEventListener('click',()=>{if(!blob)return;const file=new File([blob],'chartbook-cartoon-story.webm',{type:blob.type});const dt=new DataTransfer();dt.items.add(file);$('mediaFile').files=dt.files;$('mediaFile').dispatchEvent(new Event('change',{bubbles:true}));$('postText').value=($('postText').value?$('postText').value+'\n':'')+'🎬 My cartoon story made with CHARTBOOK Animation Studio!';document.querySelector('[data-view="feed"]').click();$('postText').scrollIntoView({behavior:'smooth',block:'center'});status('Your cartoon is attached to the Home post composer. Press Publish post when ready.')});
syncControls();draw(0);raf=requestAnimationFrame(tick);
})();