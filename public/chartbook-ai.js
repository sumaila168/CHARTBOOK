(()=>{'use strict';
const $=id=>document.getElementById(id);
const form=$('chartbookAiForm'),input=$('chartbookAiInput'),messages=$('chartbookAiMessages'),status=$('chartbookAiStatus'),send=$('chartbookAiSend');
if(!form||!input||!messages||!send)return;
let busy=false;
function addMessage(text,role='assistant',isError=false){const node=document.createElement('div');node.className='ai-message '+role+(isError?' error':'');node.textContent=text;messages.appendChild(node);messages.scrollTop=messages.scrollHeight;return node;}
function setBusy(value){busy=value;send.disabled=value;input.disabled=value;send.textContent=value?'Thinking…':'Send ↗';}
async function ask(message){
 if(busy||!message.trim())return;
 addMessage(message,'user');input.value='';status.textContent='CHARTBOOK AI is preparing a reply…';setBusy(true);
 try{
  const response=await fetch('/api/ai-chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||'The assistant could not answer right now.');
  addMessage(data.reply||'No reply was returned.','assistant');status.textContent='Reply ready';
 }catch(error){addMessage(error.message||'Connection problem. Please try again.','assistant',true);status.textContent='Could not complete that request';}
 finally{setBusy(false);input.focus();}
}
form.addEventListener('submit',event=>{event.preventDefault();ask(input.value.trim());});
document.querySelectorAll('[data-ai-prompt]').forEach(button=>button.addEventListener('click',()=>{input.value=button.dataset.aiPrompt;input.focus();}));
$('chartbookAiClear')?.addEventListener('click',()=>{messages.replaceChildren();addMessage('Hello! I’m CHARTBOOK AI. Ask me about learning, ideas, writing, technology or your next creative project.','assistant');status.textContent='Chat cleared on this device';});
input.addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();form.requestSubmit();}});
})();