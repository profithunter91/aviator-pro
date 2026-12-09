export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    let { phone, amount } = req.body || {};
    if (!phone || !amount) return res.status(400).json({ error: 'Phone na amount zinahitajika' });

    phone = String(phone).replace(/\s+/g, '');
    if (phone.startsWith('0')) phone = '254' + phone.slice(1);
    if (phone.startsWith('+')) phone = phone.slice(1);
    amount = Math.round(Number(amount));

    const username = process.env.PAYHERO_USERNAME;
    const password = process.env.PAYHERO_PASSWORD;
    const channelId = process.env.PAYHERO_CHANNEL_ID;

    if (!username || !password || !channelId) {
      return res.status(500).json({ error: 'Weka PAYHERO_USERNAME, PAYHERO_PASSWORD na PAYHERO_CHANNEL_ID kwenye Vercel' });
    }

    // Code inatengeneza Basic Token yenyewe - hutakiwi ku-encode
    const basicToken = Buffer.from(username + ':' + password).toString('base64');
    const external_reference = 'AVI-' + Date.now();

    const phRes = await fetch('https://backend.payhero.co.ke/api/v2/payments', {
      method: 'POST',
      headers: {
        'Authorization': 'Basic ' + basicToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amount,
        phone_number: phone,
        channel_id: Number(channelId),
        provider: 'm-pesa',
        external_reference: external_reference,
        callback_url: 'https://aviator-pro-henna.vercel.app/api/payhero-callback'
      }),
    });

    const text = await phRes.text();
    let data = {};
    try { data = JSON.parse(text); } catch { data = { raw: text }; }
    console.log('PAYHERO:', phRes.status, text.slice(0, 500));

    if (!phRes.ok) {
      return res.status(phRes.status).json({ error: data.message || data.error || ('PayHero error ' + phRes.status), payhero: data });
    }

    return res.status(200).json({ success: true, message: 'STK Push imetumwa', reference: external_reference, payhero: data });

  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
