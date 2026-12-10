export default function handler(req, res) {
  const CYCLE = 20000; // 5s wait + 12s fly + 3s crash = 20s
  const now = Date.now();
  const roundId = Math.floor(now / CYCLE);
  const timeInRound = now % CYCLE;

  // Crash point - same kwa wote kwa sababu roundId ni moja
  let x = roundId;
  x = (x ^ 61) ^ (x >> 16);
  x = x + (x << 3);
  x = x ^ (x >> 4);
  x = x * 0x27d4eb2d;
  x = x ^ (x >> 15);
  let rand = (x >>> 0) / 4294967295;
  let crashPoint;
  if (rand < 0.30) crashPoint = 1.10 + rand * 2;
  else if (rand < 0.70) crashPoint = 2 + rand * 3;
  else crashPoint = 3 + rand * 7;

  res.status(200).json({
    roundId,
    timeInRound,
    crashPoint: Math.round(crashPoint * 100) / 100,
    serverTime: now
  });
}
