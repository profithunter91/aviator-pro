export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { phone, amount } = req.body;
  try {
    const r = await fetch('https://app.payhero.co.ke/api/v2/payments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Basic ' + Buffer.from(process.env.PAYHERO_API_USERNAME + ':' + process.env.PAYHERO_API_PASSWORD).toString('base64')
      },
      body: JSON.stringify({
        amount: Number(amount),
        phone_number: phone,
        channel_id: Number(process.env.PAYHERO_CHANNEL_ID),
        provider: 'm-pesa',
        external_reference: 'AV-' + Date.now(),
        callback_url: 'https://aviator-pro-henna.vercel.app/api/callback'
      })
    });
    const data = await r.json();
    return res.status(r.status).json(data);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
