// Synced rounds - same for all phones + Predictor
function seededRand(seed){
  let x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}
function crashForRound(roundId){
  const r = seededRand(roundId * 999 + 7);
  // Betika style distribution
  if(r < 0.35) return 1 + r * 1.5; // 1.00 - 1.52
  if(r < 0.75) return 1.5 + (r - 0.35) * 8; // 1.5 - 4.7
  return 4.7 + (r - 0.75) * 25; // 4.7 - 10+
}
export default function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  const ROUND_LEN = 17000; // 5s wait + 12s max fly
  const now = Date.now();
  const roundId = Math.floor(now / ROUND_LEN);
  const timeInRound = now % ROUND_LEN;
  const crashPoint = crashForRound(roundId);
  // History - last 12 rounds
  const history = [];
  for(let i=1;i<=12;i++) history.push(Math.round(crashForRound(roundId-i)*100)/100);
  // Predictor - next 4 rounds (server seed)
  const next4 = [];
  for(let i=1;i<=4;i++) next4.push(Math.round(crashForRound(roundId+i)*100)/100);
  return res.status(200).json({ roundId, timeInRound, crashPoint: Math.round(crashPoint*100)/100, history, next4 });
}
