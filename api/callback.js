// api/collect.js - OptimaPayBridge - V2 with better error
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { phone, amount } = req.body;
  if (!phone || !amount) return res.status(400).json({ error: 'phone + amount required' });
  if (amount < 500) return res.status(400).json({ error: 'Minimum ni 500 KES' });

  if (!process.env.OPTIMA_API_KEY || !process.env.OPTIMA_API_SECRET) {
    return res.status(500).json({ error: 'API Keys hazijawekwa kwenye Vercel Env Variables. Weka OPTIMA_API_KEY na OPTIMA_API_SECRET kisha Redeploy.' });
  }

  let msisdn = phone.replace(/[^0-9]/g, '');
  if (msisdn.startsWith('0')) msisdn = '254' + msisdn.slice(1);
  const reference = 'AV-' + Date.now();

  try {
    const r = await fetch('https://global.optimapaybridge.co.ke/api/v2/collecto/initiate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${Buffer.from(`${process.env.OPTIMA_API_KEY}:${process.env.OPTIMA_API_SECRET}`).toString('base64')}`,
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
    const text = await r.text();
    let data;
    try { data = JSON.parse(text); } catch { data = { raw: text }; }
    console.log('OPTIMA RESPONSE:', r.status, text);
    if (!r.ok) return res.status(r.status).json({ error: data.message || data.error || data.raw || 'OptimaPay imekataa request', optima: data });
    return res.status(200).json({ ...data, reference });
  } catch (e) {
    console.log('COLLECT ERROR:', e.message);
    return res.status(500).json({ error: 'Trigger request failed: ' + e.message });
  }
}
