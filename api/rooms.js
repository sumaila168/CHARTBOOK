import { db } from 'hatchable';
export const access='public';
export const methods=['GET'];
export default async function(req,res){
 const {rows}=await db.query('SELECT room_code,title,created_by,created_at FROM call_rooms WHERE active=TRUE ORDER BY created_at DESC LIMIT 30');
 res.json({rooms:rows});
}