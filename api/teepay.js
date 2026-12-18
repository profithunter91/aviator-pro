export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'POST only' });

  const { phone, amount, network, country } = req.body;

  let cleanPhone = String(phone).replace(/\s+/g, '').replace(/^\+/, '');
  if (cleanPhone.startsWith('0')) {
    cleanPhone = (country === 'TZ' ? '255' : '254') + cleanPhone.slice(1);
  }

  // Replace this URL with the exact one from Teepay Docs > Collections
  const response = await fetch('https://api.teepay.me/v1/collections', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.TEEPAY_SECRET_KEY}`,
    },
    body: JSON.stringify({
      phone: cleanPhone,
      amount: Number(amount),
      currency: country === 'TZ' ? 'TZS' : 'KES',
      network: network,
      reference: 'AV-' + Date.now(),
      description: 'Aviator Pro Deposit'
    })
  });

  const data = await response.json();
  return res.status(response.status).json(data);
}
