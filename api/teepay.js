export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'POST only' });
  try {
    const { phone, amount, name, email } = req.body;
    if (!phone || !amount) return res.status(400).json({ message: 'Phone and amount required' });

    let cleanPhone = String(phone).replace(/\s/g, '');
    if (cleanPhone.startsWith('0')) cleanPhone = '+255' + cleanPhone.slice(1);
    else if (!cleanPhone.startsWith('+')) cleanPhone = '+' + cleanPhone;

    const r = await fetch('https://api.teepay.me/v1/collections', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.TEEPAY_API_KEY}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'AV-' + Date.now()
      },
      body: JSON.stringify({
        money: {
          amount_minor: String(Math.round(Number(amount) * 100)),
          currency: 'TZS'
        },
        customer: {
          country: 'TZ',
          phone: cleanPhone,
          name: name || 'Aviator Customer',
          email: email || 'customer@aviatorpro.co.tz'
        },
        description: 'Aviator Pro Deposit'
      })
    });

    const data = await r.json();
    if (!r.ok) return res.status(400).json({ message: 'TeePay error', detail: data });
    return res.status(200).json(data);
  } catch (e) {
    return res.status(400).json({ message: 'TeePay error', detail: String(e) });
  }
}
