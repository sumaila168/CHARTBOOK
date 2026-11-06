(()=>{
  const form=document.getElementById('tiktokWatchForm');
  if(!form)return;
  const input=document.getElementById('tiktokUrl');
  const list=document.getElementById('tiktokVideos');
  const status=document.getElementById('tiktokStatus');
  const KEY='chartbook_tiktok_video_links_v1';
  let videos=[];
  try{const saved=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(saved))videos=saved.filter(x=>x&&/^[0-9]{8,25}$/.test(x.id)&&typeof x.url==='string').slice(0,12)}catch{}
  function videoId(raw){
    let u;try{u=new URL(raw)}catch{return null}
    const host=u.hostname.toLowerCase();
    if(host!=='tiktok.com'&&!host.endsWith('.tiktok.com'))return null;
    const parts=u.pathname.split('/');
    const at=parts.indexOf('video');
    const id=parts[at+1];
    return id&&/^[0-9]{8,25}$/.test(id)?{id,url:'https://www.tiktok.com/@_/video/'+id}:null;
  }
  function render(){
    list.replaceChildren();
    if(!videos.length){const empty=document.createElement('div');empty.className='empty';empty.textContent='Add a public TikTok link to watch it here.';list.append(empty);return}
    videos.forEach((v,index)=>{
      const card=document.createElement('article');card.className='tiktok-video-card';
      const frame=document.createElement('iframe');frame.src='https://www.tiktok.com/embed/v2/'+v.id;frame.title='TikTok video';frame.loading='lazy';frame.allow='autoplay; encrypted-media; picture-in-picture; web-share';frame.referrerPolicy='strict-origin-when-cross-origin';frame.allowFullscreen=true;
      const actions=document.createElement('div');actions.className='tiktok-video-actions';
      const original=document.createElement('a');original.href=v.url;original.target='_blank';original.rel='noopener noreferrer';original.textContent='Open on TikTok ↗';
      const remove=document.createElement('button');remove.type='button';remove.className='quiet-btn';remove.textContent='Remove';remove.addEventListener('click',()=>{videos.splice(index,1);save();render()});
      actions.append(original,remove);card.append(frame,actions);list.append(card);
    });
  }
  function save(){try{localStorage.setItem(KEY,JSON.stringify(videos))}catch{}}
  form.addEventListener('submit',e=>{
    e.preventDefault();const parsed=videoId(input.value.trim());
    if(!parsed){status.textContent='Please paste a standard TikTok video URL containing /video/ and its video number. Short share links are not supported here.';return}
    if(videos.some(v=>v.id===parsed.id)){status.textContent='That video is already in your list.';return}
    if(videos.length>=12){status.textContent='You can keep up to 12 video links in this browser. Remove one to add another.';return}
    videos.unshift(parsed);save();render();input.value='';status.textContent='Video added. If the embed is unavailable, open it on TikTok.';
  });
  render();
})();