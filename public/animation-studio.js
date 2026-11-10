(()=> {
const $=id=>document.getElementById(id);
const canvas=$('animCanvas'); if(!canvas)return;
const ctx=canvas.getContext('2d');
const state={start:performance.now(),blob:null,url:null,recording:false};
const palettes={party:['#25114b','#ff4fa3','#ffd166'],space:['#081b35','#36d1dc','#a78bfa'],sunset:['#4b194e','#ff7b54','#ffd166'],meme:['#17202e','#80ed99','#f9c74f']};
const emojis=['😂','🐸','🐱','🐵','🐔','👽','🤖','🦄','🐼','🦖','🍕','🚀'];
function draw(now){
 const t=(now-state.start)/1000, theme=$('animTheme').value, colors=palettes[theme], caption=$('animCaption').value.trim().slice(0,70)||'WHEN THE JOKE HITS 😂', character=$('animCharacter').value;
 const w=canvas.width,h=canvas.height;
 const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,colors[0]);g.addColorStop(1,'#101426');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 for(let i=0;i<22;i++){const x=(i*137+t*35)%(w+40)-20,y=35+(i*71)%h+Math.sin(t*2+i)*13;ctx.globalAlpha=.15;ctx.fillStyle=colors[1];ctx.beginPath();ctx.arc(x,y,5+(i%4)*3,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;
 const bounce=Math.abs(Math.sin(t*4))*26, tilt=Math.sin(t*2.7)*.12;
 ctx.save();ctx.translate(w/2,h*.48-bounce);ctx.rotate(tilt);ctx.font='150px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor=colors[1];ctx.shadowBlur=28;ctx.fillText(character,0,0);ctx.restore();
 ctx.fillStyle=colors[2];ctx.textAlign='center';ctx.font='900 34px system-ui';ctx.shadowColor='#000';ctx.shadowBlur=8;ctx.fillText(caption,w/2,h-72);
 ctx.shadowBlur=0;ctx.fillStyle='#ffffffbb';ctx.font='16px system-ui';ctx.fillText('CHARTBOOK • ANIMATION STUDIO',w/2,h-28);
 if(!state.recording)requestAnimationFrame(draw);
}
function startPreview(){state.start=performance.now();if(!state.recording)requestAnimationFrame(draw)}
['animCaption','animCharacter','animTheme'].forEach(id=>$(id).addEventListener('input',startPreview));
$('animCharacter').innerHTML=emojis.map(e=>'<option>'+e+'</option>').join('');
$('animCharacter').value='😂';
$('animPreviewReset').onclick=startPreview;
function setStatus(msg){$('animStatus').textContent=msg}
function stopTracks(stream){stream.getTracks().forEach(t=>t.stop())}
$('animCreate').onclick=()=>{
 if(!canvas.captureStream||!window.MediaRecorder){setStatus('Video export is not supported in this browser. Try an updated Chrome or Edge browser.');return}
 if(state.recording)return;
 state.recording=true;state.start=performance.now();
 const stream=canvas.captureStream(30),chunks=[];
 let recorder;
 try{recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9'})}catch(e){try{recorder=new MediaRecorder(stream)}catch(err){stopTracks(stream);state.recording=false;setStatus('This browser cannot record the animation.');return}}
 recorder.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
 recorder.onerror=()=>{stopTracks(stream);state.recording=false;setStatus('Could not create the video. Please try again.')};
 recorder.onstop=()=>{
  stopTracks(stream);state.recording=false;
  if(state.url)URL.revokeObjectURL(state.url);
  state.blob=new Blob(chunks,{type:recorder.mimeType||'video/webm'});
  state.url=URL.createObjectURL(state.blob);
  $('animResult').src=state.url;$('animResultWrap').classList.remove('hidden');
  $('animDownload').disabled=false;$('animShare').disabled=false;$('animUsePost').disabled=false;
  setStatus('Your animation is ready! Preview it, download it, or add it to a CHARTBOOK post.');
  startPreview();
 };
 requestAnimationFrame(draw);recorder.start();
 setStatus('Creating your animation… keep this tab open for about 5 seconds.');
 setTimeout(()=>{if(recorder.state==='recording')recorder.stop()},5000);
};
$('animDownload').onclick=()=>{if(!state.url)return;const a=document.createElement('a');a.href=state.url;a.download='chartbook-funny-animation.webm';a.click()};
$('animShare').onclick=async()=>{
 if(!state.blob)return;
 const file=new File([state.blob],'chartbook-funny-animation.webm',{type:state.blob.type});
 try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'My CHARTBOOK animation',text:'Check out this animation I made!'})}
 else if(navigator.share){await navigator.share({title:'My CHARTBOOK animation',text:'I made a funny animation in CHARTBOOK!',url:location.href})}
 else {await navigator.clipboard.writeText(location.href);setStatus('Page link copied. Download the video and attach it when posting on your social apps.')}}
 catch(e){if(e.name!=='AbortError')setStatus('Sharing was not available. Download the video and share it from your device.')}
};
$('animUsePost').onclick=()=>{
 if(!state.blob)return;
 const file=new File([state.blob],'chartbook-funny-animation.webm',{type:state.blob.type});
 const transfer=new DataTransfer();transfer.items.add(file);
 $('mediaFile').files=transfer.files;$('mediaFile').dispatchEvent(new Event('change',{bubbles:true}));
 $('postText').value=($('postText').value?$('postText').value+'\n':'')+'😂 My new animation made with CHARTBOOK Animation Studio!';
 document.querySelector('[data-view="feed"]').click();
 $('postText').scrollIntoView({behavior:'smooth',block:'center'});
 setStatus('Animation attached to your post composer. Press Publish post on the Home page when ready.');
};
startPreview();
})();