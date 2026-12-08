export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { phone, amount, providerCode } = req.body || {};
    if (!phone || !amount || !providerCode) {
      return res.status(400).json({ success: false, message: 'Missing phone, amount or providerCode' });
    }

    let cleanPhone = String(phone).replace(/\D/g, '');
    if (cleanPhone.startsWith('0')) cleanPhone = '255' + cleanPhone.slice(1);

    const response = await fetch('https://global.optimapaybridge.co.ke/api/v2/collecto/initiate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-API-KEY': process.env.OPTIMAPAY_API_KEY,
        'X-API-SECRET': process.env.OPTIMAPAY_API_SECRET,
      },
      body: JSON.stringify({
        phone: cleanPhone,
        amount: Number(amount),
        providerCode: providerCode,
        reference: 'AV-' + Date.now(),
        description: 'Aviator Pro Deposit',
        callback_url: 'https://aviator-pro-henna.vercel.app/api/callback'
      })
    });

    const data = await response.json().catch(() => ({}));
    return res.status(response.status).json(data);

  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}
