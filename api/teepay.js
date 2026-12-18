export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'POST only' });

  const { phone, amount, country } = req.body;

  let cleanPhone = String(phone).replace(/\s+/g, '');
  if (!cleanPhone.startsWith('+')) {
    if (cleanPhone.startsWith('0')) cleanPhone = '+255' + cleanPhone.slice(1);
    else cleanPhone = '+' + cleanPhone;
  }

  const amountMinor = Math.round(Number(amount) * 100); // 500 -> 50000

  const response = await fetch('https://api.teepay.me/v1/collections', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.TEEPAY_SECRET_KEY}`,
      'Idempotency-Key': 'AV-' + Date.now()
    },
    body: JSON.stringify({
      money: { amount_minor: String(amountMinor), currency: country === 'TZ' ? 'TZS' : 'KES' },
      customer: { country: country || 'TZ', phone: cleanPhone, name: 'Aviator Pro Customer' },
      description: 'Aviator Pro Deposit'
    })
  });

  const data = await response.json();
  return res.status(response.status).json(data);
}
