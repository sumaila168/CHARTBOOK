import { storage } from 'hatchable';
export const access='public';
export const methods=['POST'];
export default async function(req,res){
 const f=(req.files||[])[0];
 if(!f)return res.status(400).json({error:'Choose a photo, video or audio file'});
 const type=String(f.contentType||'').toLowerCase();
 if(!['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','audio/mpeg','audio/mp4','audio/ogg','audio/webm','audio/wav'].includes(type))return res.status(415).json({error:'This media format is not supported'});
 if(f.buffer.length>30*1024*1024)return res.status(413).json({error:'Files must be 30 MB or smaller'});
 const ext=(String(f.filename||'media').split('.').pop()||'bin').replace(/[^a-z0-9]/gi,'').slice(0,8);
 const url=await storage.put('chartbook/'+crypto.randomUUID()+'.'+ext,f.buffer,type);
 res.json({url,media_type:type});
}