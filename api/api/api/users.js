// Simple store - Vercel memory + fallback
// Kwa production kubwa, tumia Vercel KV / DB, lakini hii inafanya kazi kwa sasa
let USERS = globalThis.__USERS || (globalThis.__USERS = {});
let DEPOSITS = globalThis.__DEPOSITS || (globalThis.__DEPOSITS = []);
export default function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method==='GET'){
    const phone = req.query.phone;
    if(!phone) return res.status(400).json({error:'phone needed'});
    const u = USERS[phone] || { phone, balance:0, password:'' };
    return res.status(200).json(u);
  }
  if(req.method==='POST'){
    const { phone, password, balance, amount, action } = req.body;
    if(!phone) return res.status(400).json({error:'phone needed'});
    if(!USERS[phone]) USERS[phone] = { phone, balance:0, password:password||'' };
    if(action==='register' && password) USERS[phone].password = password;
    if(action==='set' && balance!==undefined) USERS[phone].balance = Number(balance);
    if(action==='deposit' && amount){ USERS[phone].balance += Number(amount); DEPOSITS.push({phone,amount:Number(amount),time:Date.now()}); globalThis.__DEPOSITS = DEPOSITS; }
    if(action==='credit' && amount) USERS[phone].balance += Number(amount);
    globalThis.__USERS = USERS;
    return res.status(200).json(USERS[phone]);
  }
  return res.status(405).json({error:'Method not allowed'});
}
