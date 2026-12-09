import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.REDIS_URL,
  token: process.env.REDIS_TOKEN,
});

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method === 'GET') {
    let settings = await redis.get('site_settings');
    if (!settings) {
      settings = { minDeposit: 50, minStake: 10 };
      await redis.set('site_settings', settings);
    }
    return res.status(200).json(settings);
  }

  if (req.method === 'POST') {
    const { minDeposit, minStake, adminKey } = req.body || {};
    if (adminKey !== 'admin123') return res.status(401).json({ error: 'Wrong admin key' });
    const settings = {
      minDeposit: Number(minDeposit) || 50,
      minStake: Number(minStake) || 10,
    };
    await redis.set('site_settings', settings);
    return res.status(200).json({ success: true, settings });
  }
}
