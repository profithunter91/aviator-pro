export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(200).end();
  const { phone, amount, plan } = req.body;
  const response = await fetch('https://pay.lipwa.app/api/payments', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.LIPWA_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      phone: phone,
      amount: amount,
      reference: plan + '-' + Date.now()
    })
  });
  const data = await response.json();
  return res.json({ success: true, paymentId: data.id || data.payment_id, raw: data });
}
