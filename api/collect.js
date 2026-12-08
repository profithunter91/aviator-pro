export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { phone, amount, providerCode } = req.body;
  if (!phone || !amount || !providerCode) return res.status(400).json({ error: 'Missing phone/amount/provider' });
  try {
    const r = await fetch(`${process.env.OPTIMA_BASE_URL || 'https://global.optimapaybridge.co.ke/api/v2'}/collecto/initiate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-KEY': process.env.OPTIMA_API_KEY,
        'X-API-SECRET': process.env.OPTIMA_API_SECRET,
      },
      body: JSON.stringify({ phone, amount: Number(amount), providerCode }),
    });
    const text = await r.text();
    return res.status(r.status).json({ optima_status: r.status, optima_raw: text });
  } catch (e) {
    return res.status(500).json({ error: 'Fetch failed: ' + e.message });
  }
}
