// api/callback.js - OptimaPay webhook
export default async function handler(req, res) {
  console.log('OPTIMA CALLBACK:', JSON.stringify(req.body));
  return res.status(200).json({ ok: true });
}
