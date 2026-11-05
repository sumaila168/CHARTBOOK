import { db, events } from 'hatchable';
export const access = 'public';
export default async function(req,res){
 if(req.method==='GET'){const {rows}=await db.query('SELECT id,author_name,body,media_url,media_type,created_at FROM posts ORDER BY created_at DESC LIMIT 60');return res.json({posts:rows});}
 if(req.method!=='POST') return res.status(405).json({error:'Method not allowed'});
 const d=req.body||{}; const name=String(d.author_name||d.sender_name||'Guest').trim().slice(0,40)||'Guest';
 if(d.action==='post'){
  const body=String(d.body||'').trim().slice(0,2000), url=String(d.media_url||'').slice(0,2000), type=String(d.media_type||'').slice(0,40);
  if(!body&&!url)return res.status(400).json({error:'Add a caption or media first'});
  const {rows}=await db.query('INSERT INTO posts(author_name,body,media_url,media_type) VALUES($1,$2,$3,$4) RETURNING id,author_name,body,media_url,media_type,created_at',[name,body,url||null,type||null]);
  await events.publish('chartbook','feed_changed',{id:rows[0].id});return res.json({post:rows[0]});
 }
 if(d.action==='message'){
  const to=String(d.recipient_name||'').trim().slice(0,40), body=String(d.body||'').trim().slice(0,1500);
  if(!to||!body)return res.status(400).json({error:'Choose a recipient and write a message'});
  const {rows}=await db.query('INSERT INTO messages(sender_name,recipient_name,body) VALUES($1,$2,$3) RETURNING id,sender_name,recipient_name,body,created_at',[name,to,body]);
  await events.publish('chartbook','message_changed',{id:rows[0].id});return res.json({message:rows[0]});
 }
 if(d.action==='report'){
  await db.query('INSERT INTO reports(item_type,item_id,reason,details) VALUES($1,$2,$3,$4)',[String(d.item_type||'post').slice(0,30),String(d.item_id||'').slice(0,80),String(d.reason||'Other').slice(0,80),String(d.details||'').slice(0,1000)]);
  return res.json({ok:true});
 }
 if(d.action==='signal'){
  const code=String(d.room_code||'').slice(0,10), signal=d.signal||{};
  if(!code||!['join','offer','answer','candidate','leave'].includes(signal.type))return res.status(400).json({error:'Invalid call signal'});
  await events.publish('chartbook','signal',{room_code:code,from:String(d.from||'').slice(0,80),signal});return res.json({ok:true});
 }
 if(d.action==='room'){
  const title=String(d.room_title||'Open conversation').trim().slice(0,80)||'Open conversation', code=crypto.randomUUID().replaceAll('-','').slice(0,10).toUpperCase();
  const {rows}=await db.query('INSERT INTO call_rooms(room_code,title,created_by) VALUES($1,$2,$3) RETURNING room_code,title,created_by,created_at',[code,title,name]);
  await events.publish('chartbook','room_changed',{room_code:code});return res.json({room:rows[0]});
 }
 return res.status(400).json({error:'Unknown action'});
}