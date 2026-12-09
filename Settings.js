import { Redis } from '@upstash/redis';

// Vercel Redis inaweza kuweka majina tofauti - tunajaribu yote
const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || process.env.REDIS_REST_URL || process.env.REDIS_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || process.env.REDIS_TOKEN || process.env.REDIS_REST_TOKEN;

const redis = new Redis({ url, token });

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    if (req.method === 'GET') {
      let settings = await redis.get('site_settings');
      if (!settings) {
        settings = { minDeposit: 50, minStake: 10 };
        await redis.set('site_settings', settings);
      }
      // Kama ni string, badilisha kuwa object
      if (typeof settings === 'string') settings = JSON.parse(settings);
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

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    return res.status(500).json({ error: e.message, urlExists: !!url, tokenExists: !!token });
  }
}
