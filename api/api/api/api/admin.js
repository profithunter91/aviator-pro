export default function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  const ADMIN_PASS = '1234#';
  const USERS = globalThis.__USERS || {};
  const DEPOSITS = globalThis.__DEPOSITS || [];
  if(req.method==='GET'){
    if(req.query.pass!==ADMIN_PASS) return res.status(401).json({error:'Wrong pass'});
    const users = Object.values(USERS);
    const totalDeposits = DEPOSITS.reduce((s,d)=>s+d.amount,0);
    return res.status(200).json({ totalDeposits, users, deposits: DEPOSITS });
  }
  if(req.method==='POST'){
    const { pass, phone, amount } = req.body;
    if(pass!==ADMIN_PASS) return res.status(401).json({error:'Wrong pass'});
    if(!globalThis.__USERS) globalThis.__USERS = {};
    if(!globalThis.__USERS[phone]) globalThis.__USERS[phone] = { phone, balance:0, password:'' };
    globalThis.__USERS[phone].balance += Number(amount);
    return res.status(200).json(globalThis.__USERS[phone]);
  }
  return res.status(405).json({error:'Method not allowed'});
}
