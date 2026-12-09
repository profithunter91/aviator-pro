<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Deposit - Aviator Pro Kenya</title>
<style>
body{background:#0f0f0f;color:#fff;font-family:Arial;text-align:center;padding:20px}
h2{color:#ffcc00}
label{font-size:13px;color:#ccc}
input{width:92%;padding:13px;margin:8px 0;border-radius:10px;border:none;font-size:16px}
button{background:#ffcc00;padding:15px;width:92%;border:none;border-radius:10px;font-weight:bold;font-size:17px;cursor:pointer}
#msg{margin-top:15px;font-size:14px;word-break:break-word}
a{color:#ffcc00}
.ke{color:#22ff66;font-size:13px}
</style>
</head>
<body>
<h2>💰 DEPOSIT</h2>
<p class="ke">KENYA ONLY 🇰🇪 - M-Pesa Kenya</p>
<p><a href="index.html">← Back Home</a></p>
<label>Phone Number - M-Pesa Kenya</label><br>
<input id="phone" placeholder="e.g. 0712345678" type="tel"><br>
<label>Amount (Min 10 KES)</label><br>
<input id="amount" placeholder="e.g. 100" type="number"><br>
<button onclick="doPay()">Deposit</button>
<p id="msg"></p>
<script>
async function doPay(){
  let phone=document.getElementById('phone').value.trim();
  let amount=document.getElementById('amount').value.trim();
  let msg=document.getElementById('msg');
  if(!phone||!amount){msg.innerText='Weka namba na amount';return;}
  if(Number(amount)<10){msg.innerText='Minimum ni 10 KES';return;}
  msg.innerText='Tafadhali subiri... Angalia simu yako kwa STK...';
  try{
    const r=await fetch('/api/collect',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({phone,amount:Number(amount)})});
    const j=await r.json();
    msg.innerText=JSON.stringify(j);
    if(j.success||j.status==='pending'){msg.innerText='✅ STK imetumwa! Ingiza M-Pesa PIN.';}
  }catch(e){msg.innerText='Error: '+e.message;}
}
</script>
</body>
</html>
