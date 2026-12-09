// api/collect.js - OptimaPayBridge - Backend
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { phone, amount } = req.body;
  if (!phone || !amount) return res.status(400).json({ error: 'phone + amount required' });
  if (amount < 500) return res.status(400).json({ error: 'Minimum ni 500 KES' });

  let msisdn = phone.replace(/[^0-9]/g, '');
  if (msisdn.startsWith('0')) msisdn = '254' + msisdn.slice(1);

  const reference = 'AV-' + Date.now();

  const r = await fetch('https://global.optimapaybridge.co.ke/api/v2/collecto/initiate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.OPTIMA_API_KEY}`,
      'X-API-Key': process.env.OPTIMA_API_KEY,
      'X-API-Secret': process.env.OPTIMA_API_SECRET
    },
    body: JSON.stringify({
      phone: msisdn,
      amount: Number(amount),
      reference: reference,
      description: 'Aviator Deposit',
      callback_url: 'https://aviator-pro-henna.vercel.app/api/callback'
    })
  });
  const data = await r.json();
  return res.status(r.status).json({ ...data, reference });
}
