// api/collect.js - OptimaPayBridge V3 - uses all 4 env vars
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { phone, amount } = req.body;
  if (!phone || !amount) return res.status(400).json({ error: 'phone + amount required' });
  if (amount < 500) return res.status(400).json({ error: 'Minimum ni 500 KES' });

  const KEY = process.env.OPTIMA_API_KEY;
  const SECRET = process.env.OPTIMA_API_SECRET;
  const ACCOUNT_ID = process.env.OPTIMAPAY_ACCOUNT_ID;
  const BASE = (process.env.OPTIMA_BASE_URL || 'https://global.optimapaybridge.co.ke').replace(/\/$/, '');

  if (!KEY || !SECRET) {
    return res.status(500).json({ error: 'API Keys hazijawekwa. Weka OPTIMA_API_KEY na OPTIMA_API_SECRET kisha Redeploy.' });
  }

  let msisdn = phone.replace(/[^0-9]/g, '');
  if (msisdn.startsWith('0')) msisdn = '254' + msisdn.slice(1);
  const reference = 'AV-' + Date.now();

  const payload = {
    phone: msisdn,
    amount: Number(amount),
    reference: reference,
    description: 'Aviator Deposit',
    callback_url: 'https://aviator-pro-henna.vercel.app/api/callback'
  };
  if (ACCOUNT_ID) {
    payload.account_id = ACCOUNT_ID;
    payload.accountId = ACCOUNT_ID;
  }

  try {
    const r = await fetch(`${BASE}/api/v2/collecto/initiate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${Buffer.from(`${KEY}:${SECRET}`).toString('base64')}`,
        'X-API-Key': KEY,
        'X-API-Secret': SECRET
      },
      body: JSON.stringify(payload)
    });
    const text = await r.text();
    let data;
    try { data = JSON.parse(text); } catch { data = { raw: text }; }
    console.log('OPTIMA:', r.status, text);
    if (!r.ok) return res.status(r.status).json({ error: data.message || data.error || data.raw || 'OptimaPay imekataa request', optima: data });
    return res.status(200).json({ ...data, reference });
  } catch (e) {
    return res.status(500).json({ error: 'Trigger request failed: ' + e.message });
  }
}
