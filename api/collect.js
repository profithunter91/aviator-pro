// api/collect.js - OptimaPayBridge V4 - FIX double /api/v2 + headers
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { phone, amount } = req.body;
  if (!phone || !amount) return res.status(400).json({ error: 'phone + amount required' });
  if (amount < 500) return res.status(400).json({ error: 'Minimum ni 500 KES' });

  const KEY = process.env.OPTIMA_API_KEY;
  const SECRET = process.env.OPTIMA_API_SECRET;
  const ACCOUNT_ID = process.env.OPTIMAPAY_ACCOUNT_ID;
  let BASE = (process.env.OPTIMA_BASE_URL || 'https://global.optimapaybridge.co.ke/api/v2').replace(/\/$/, '');

  if (!KEY || !SECRET) {
    return res.status(500).json({ error: 'API Keys hazijawekwa kwenye Vercel. Weka OPTIMA_API_KEY na OPTIMA_API_SECRET kisha Redeploy.' });
  }

  let msisdn = phone.replace(/[^0-9]/g, '');
  if (msisdn.startsWith('0')) msisdn = '254' + msisdn.slice(1);
  const reference = 'AV-' + Date.now();

  // FIX: kama BASE tayari ina /api/v2, usiiongeze tena
  const url = BASE.endsWith('/api/v2') ? `${BASE}/collecto/initiate` : `${BASE}/api/v2/collecto/initiate`;

  const payload = {
    phone: msisdn,
    amount: Number(amount),
    reference: reference,
    description: 'Aviator Deposit',
    callback_url: 'https://aviator-pro-henna.vercel.app/api/callback'
  };
  if (ACCOUNT_ID) payload.account_id = ACCOUNT_ID;

  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-KEY': KEY,
        'X-API-SECRET': SECRET
      },
      body: JSON.stringify(payload)
    });
    const text = await r.text();
    // Kama Optima imerudisha HTML (error page), usiionyeshe kwa user, tuma message safi
    if (text.trim().startsWith('<')) {
      console.log('OPTIMA HTML ERROR:', r.status, text.slice(0, 500));
      return res.status(r.status).json({ error: `OptimaPay imerudisha error ${r.status}. Endpoint au account haija-activate. Check dashboard yako kama KYC ni Active.` });
    }
    let data;
    try { data = JSON.parse(text); } catch { data = { raw: text }; }
    console.log('OPTIMA:', r.status, text);
    if (!r.ok) return res.status(r.status).json({ error: data.message || data.error || 'OptimaPay imekataa request', optima: data });
    return res.status(200).json({ ...data, reference });
  } catch (e) {
    return res.status(500).json({ error: 'Trigger request failed: ' + e.message });
  }
}
