import { TeePay } from '@teepay/sdk';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'POST only' });
  }

  try {
    const { phone, amount, country } = req.body || {};

    if (!phone || !amount) {
      return res.status(400).json({ message: 'Phone and amount required' });
    }

    let cleanPhone = String(phone).replace(/\s+/g, '');
    if (!cleanPhone.startsWith('+')) {
      if (cleanPhone.startsWith('0')) {
        cleanPhone = '+255' + cleanPhone.slice(1);
      } else {
        cleanPhone = '+' + cleanPhone;
      }
    }

    const teepay = new TeePay(process.env.TEEPAY_SECRET_KEY);

    const payment = await teepay.collections.create(
      {
        money: {
          amount_minor: String(Math.round(Number(amount) * 100)),
          currency: 'TZS'
        },
        customer: {
          country: 'TZ',
          phone: cleanPhone,
          name: 'Aviator Customer'
        },
        description: 'Aviator Pro Deposit'
      },
      { idempotencyKey: 'AV-' + Date.now() }
    );

    return res.status(200).json(payment);
  } catch (e) {
    return res.status(400).json({
      message: e.message || 'Teepay error',
      detail: String(e)
    });
  }
}
