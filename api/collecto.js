export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });

  const { phone, amount, providerCode, description } = req.body;

  let cleanPhone = phone.replace(/\s+/g, '').replace(/^\+/, '');
  if (cleanPhone.startsWith('0')) {
    if (['VODACOM','YAS','AIRTEL','HALOTEL'].includes(providerCode)) {
      cleanPhone = '255' + cleanPhone.slice(1);
    } else {
      cleanPhone = '254' + cleanPhone.slice(1);
    }
  }

  const payload = {
    phone: cleanPhone,
    amount: Number(amount),
    providerCode: providerCode,
    description: description || 'Aviator Pro Deposit',
    reference: 'AVI-' + Date.now(),
  };

  const response = await fetch('https://global.optimapaybridge.co.ke/api/v2/collecto/initiate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'X-API-KEY': process.env.OPTIMA_API_KEY,
      'X-API-SECRET': process.env.OPTIMA_API_SECRET,
    },
    body: JSON.stringify(payload)
  });

  const data = await response.json();
  return res.status(response.status).json(data);
}
