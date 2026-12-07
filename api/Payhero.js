export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    const { phone, amount } = req.body || {};
    if (!phone || !amount) return res.status(400).json({ error: 'phone and amount required' });

    let clean = String(phone).replace(/\D/g, '');
    if (clean.startsWith('0')) clean = '254' + clean.slice(1);
    if (clean.startsWith('+')) clean = clean.slice(1);

    const username = process.env.PAYHERO_USERNAME;
    const password = process.env.PAYHERO_PASSWORD;
    const channelId = process.env.PAYHERO_CHANNEL_ID;
    if (!username || !password || !channelId) {
      return res.status(500).json({ error: 'PayHero keys not set in Vercel' });
    }

    const auth = Buffer.from(username + ':' + password).toString('base64');
    const r = await fetch('https://backend.payhero.co.ke/api/v2/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Basic ' + auth },
      body: JSON.stringify({
        amount: Number(amount),
        phone_number: clean,
        channel_id: Number(channelId),
        provider: 'm-pesa',
        external_reference: 'AVIATOR-' + Date.now(),
        callback_url: 'https://aviator-pro-henna.vercel.app/api/payhero-callback'
      })
    });
    const data = await r.text();
    return res.status(r.status).send(data);
  } catch (e) {
    return res.status(500).json({ error: String(e) });
  }
}
