export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    const { phone, amount } = req.body || {};
    if (!phone || !amount) return res.status(400).json({ error: 'phone and amount required' });

    let clean = String(phone).replace(/\D/g, '');
    if (clean.startsWith('0')) clean = '254' + clean.slice(1);
    clean = '+' + clean;

    const apiKey = process.env.LIPWA_API_KEY;
    const channelId = process.env.LIPWA_CHANNEL_ID;
    if (!apiKey) return res.status(500).json({ error: 'Lipwa API key not set' });
    if (!channelId) return res.status(500).json({ error: 'Lipwa Channel ID not set' });

    const r = await fetch('https://pay.lipwa.app/api/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
      body: JSON.stringify({
        amount: Number(amount),
        phone_number: clean,
        channel_id: channelId,
        api_ref: 'AVIATOR-' + Date.now(),
        callback_url: 'https://aviator-pro-henna.vercel.app/api/lipwa-callback'
      })
    });
    const data = await r.text();
    return res.status(r.status).send(data);
  } catch (e) {
    return res.status(500).json({ error: String(e) });
  }
}
