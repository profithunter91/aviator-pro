export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const { phone, amount } = req.body || {};
    if (!phone || !amount) return res.status(400).json({ success: false, message: 'Missing phone or amount' });
    let cleanPhone = String(phone).replace(/\D/g, '');
    if (cleanPhone.startsWith('254')) cleanPhone = '0' + cleanPhone.slice(3);
    if (!cleanPhone.startsWith('0')) cleanPhone = '0' + cleanPhone;
    const response = await fetch('https://global.optimapaybridge.co.ke/api/v2/collecto/initiate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-API-KEY': process.env.OPTIMA_API_KEY,
        'X-API-SECRET': process.env.OPTIMA_API_SECRET,
      },
      body: JSON.stringify({
        payment_account_id: 42,
        phone: cleanPhone,
        amount: Number(amount),
        reference: 'AV-' + Date.now()
      })
    });
    const data = await response.json().catch(() => ({}));
    return res.status(response.status).json(data);
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}
