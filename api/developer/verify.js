import { admin } from 'hatchable';

export const methods = ['GET'];
export const access = 'public';

export default async function (req, res) {
  const authorized = await admin.check(req);
  return res.status(200).json({ authorized });
}