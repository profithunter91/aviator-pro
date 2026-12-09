import { Redis } from '@upstash/redis';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  try {
    const redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    });
    if (req.method === 'GET') {
      let s = await redis.get('site_settings');
      if (!s) { s = { minDeposit: 50, minStake: 10 }; await redis.set('site_settings', s); }
      if (typeof s === 'string') s = JSON.parse(s);
      return res.status(200).json(s);
    }
    if (req.method === 'POST') {
      const { minDeposit, minStake, adminKey } = req.body || {};
      if (adminKey !== 'admin123') return res.status(401).json({ error: 'Wrong admin key' });
      const settings = { minDeposit: Number(minDeposit) || 50, minStake: Number(minStake) || 10 };
      await redis.set('site_settings', settings);
      return res.status(200).json({ success: true, settings });
    }
  } catch(e){ return res.status(500).json({ error: e.message }); }
}
