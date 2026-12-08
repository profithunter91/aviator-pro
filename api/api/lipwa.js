export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    const { phone, amount } = req.body || {};
    if (!phone || !amount) return res.status(400).json({ error: 'phone and amount required' });

    let clean = String(phone).replace(/\D/g, '');
    if (clean.startsWith('0')) clean = '254' + clean.slice(1);

    const apiKey = process.env.LIPWA_API_KEY;
    const shortcode = process.env.LIPWA_SHORTCODE;
    if (!apiKey) return res.status(500).json({ error: 'Lipwa API key not set in Vercel' });

    const r = await fetch('https://api.lipwa.co.ke/api/v1/payments/stk-push', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
      body: JSON.stringify({
        phone_number: clean,
        amount: Number(amount),
        shortcode: shortcode || '',
        external_reference: 'AVIATOR-' + Date.now(),
        callback_url: 'https://aviator-pro-henna.vercel.app/api/lipwa-callback'
      })
    });
    const data = await r.text();
    return res.status(r.status).send(data);
  } catch (e) {
    return res.status(500).json({ error: String(e) });
  }
}
