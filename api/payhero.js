export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { phone, amount } = req.body;
  if (!phone || !amount) return res.status(400).json({ error: 'Missing phone/amount' });

  // PayHero credentials ziko kwenye Vercel Env, sio hapa
  const username = process.env.PAYHERO_API_USERNAME;
  const password = process.env.PAYHERO_API_PASSWORD;
  const channelId = process.env.PAYHERO_CHANNEL_ID || '14777';
  const auth = Buffer.from(`${username}:${password}`).toString('base64');

  try {
    const r = await fetch('https://backend.payhero.co.ke/api/v2/payments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${auth}`
      },
      body: JSON.stringify({
        amount: Number(amount),
        phone_number: phone,
        channel_id: Number(channelId),
        provider: 'm-pesa',
        external_reference: 'AV-' + Date.now(),
        customer_name: phone,
        callback_url: 'https://aviator-pro-henna.vercel.app/api/payhero-callback'
      })
    });
    const text = await r.text();
    return res.status(r.status).json({ payhero_status: r.status, payhero_raw: text });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
