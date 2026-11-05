import { db } from 'hatchable';
export const access='public';
export const methods=['GET'];
export default async function(req,res){
 const a=String(req.query.name||'').trim().slice(0,40), b=String(req.query.with||'').trim().slice(0,40);
 if(!a||!b)return res.json({messages:[]});
 const {rows}=await db.query('SELECT id,sender_name,recipient_name,body,created_at FROM messages WHERE (sender_name=$1 AND recipient_name=$2) OR (sender_name=$2 AND recipient_name=$1) ORDER BY created_at ASC LIMIT 200',[a,b]);
 res.json({messages:rows});
}