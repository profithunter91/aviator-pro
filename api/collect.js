export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { phone, amount, providerCode } = req.body;
  if (!phone || !amount || !providerCode) return res.status(400).json({ error: 'Missing phone/amount/provider' });
  try {
    const r = await fetch(`${process.env.OPTIMA_BASE_URL}/collecto/initiate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-KEY': process.env.OPTIMA_API_KEY,
        'X-API-SECRET': process.env.OPTIMA_API_SECRET,
      },
      body: JSON.stringify({ phone, amount: Number(amount), providerCode }),
    });
    const data = await r.json();
    return res.status(r.status).json(data);
  } catch (e) {
    return res.status(500).json({ error: 'Gateway error' });
  }
}
