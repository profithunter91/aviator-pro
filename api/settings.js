import Redis from 'ioredis';

let redis = null;
function getRedis() {
  if (!redis) {
    redis = new Redis(process.env.REDIS_URL, {
      maxRetriesPerRequest: 2,
      lazyConnect: true,
    });
  }
  return redis;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const client = getRedis();
    if (req.method === 'GET') {
      let raw = await client.get('site_settings');
      let settings = raw ? JSON.parse(raw) : null;
      if (!settings) {
        settings = { minDeposit: 50, minStake: 10 };
        await client.set('site_settings', JSON.stringify(settings));
      }
      return res.status(200).json(settings);
    }

    if (req.method === 'POST') {
      const { minDeposit, minStake, adminKey } = req.body || {};
      if (adminKey !== 'admin123') return res.status(401).json({ error: 'Wrong admin key' });
      const settings = { minDeposit: Number(minDeposit) || 50, minStake: Number(minStake) || 10 };
      await client.set('site_settings', JSON.stringify(settings));
      return res.status(200).json({ success: true, settings });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
