let mult=1,displayed=1,target=1,crash=2,roundId=-1,my1=false,my2=false,bet1=10,bet2=10,balance=0,phone=localStorage.getItem('av_phone')||'';
const WAIT=5000;
const multEl=document.getElementById('mult'),statusEl=document.getElementById('status'),plane=document.getElementById('plane'),canvas=document.getElementById('curve'),ctx=canvas.getContext('2d');
function resize(){canvas.width=canvas.offsetWidth;canvas.height=canvas.offsetHeight}window.addEventListener('resize',resize);resize();
function drawCurve(){
 ctx.clearRect(0,0,canvas.width,canvas.height);
 ctx.strokeStyle='#ff2d55';ctx.lineWidth=3;ctx.beginPath();
 for(let x=0;x<=displayed;x+=0.05){let px=(x/10)*canvas.width;let py=canvas.height-((Math.pow(x,1.4)/Math.pow(10,1.4))*canvas.height*0.9)-10;if(x===0)ctx.moveTo(px,py);else ctx.lineTo(px,py)}ctx.stroke();
 let px=Math.min((displayed/10)*canvas.width,canvas.width-40);let py=canvas.height-((Math.pow(displayed,1.4)/Math.pow(10,1.4))*canvas.height*0.9)-30;
 plane.style.left=px+'px';plane.style.top=py+'px';
}
async function sync(){
 try{
  const r=await fetch('/api/round');const d=await r.json();
  if(d.roundId!==roundId){roundId=d.roundId;my1=false;my2=false;updateBtns()}
  crash=d.crashPoint;
  document.getElementById('historyBar').innerHTML=d.history.map(h=>`<span>${h.toFixed(2)}x</span>`).join('');
  document.getElementById('pred').innerHTML=d.next4.map(n=>`<span>${n.toFixed(2)}x</span>`).join('');
  const t=d.timeInRound;
  if(t<WAIT){target=1;statusEl.textContent='Next round in '+Math.ceil((WAIT-t)/1000)+'s...';return}
  const fly=(t-WAIT)/1000,crashT=(crash-1)/0.18;
  if(fly<crashT){target=1+fly*0.18;statusEl.textContent='Flying...';updateCashout();return}
  target=crash;statusEl.textContent='CRASHED @ '+crash.toFixed(2)+'x';my1=false;my2=false;updateBtns();
 }catch(e){}
}
function updateBtns(){const b1=document.getElementById('bet-btn'),b2=document.getElementById('bet-btn2');if(b1){b1.disabled=false;b1.innerHTML='Bet<br><small>'+bet1+' KES</small>';b1.style.background='#00c853'}if(b2){b2.disabled=false;b2.innerHTML='Bet<br><small>'+bet2+' KES</small>';b2.style.background='#00c853'}}
function updateCashout(){const b1=document.getElementById('bet-btn'),b2=document.getElementById('bet-btn2');if(my1&&b1){b1.innerHTML='Cashout<br><small>'+Math.floor(bet1*displayed)+' KES</small>';b1.style.background='#ff9800'}if(my2&&b2){b2.innerHTML='Cashout<br><small>'+Math.floor(bet2*displayed)+' KES</small>';b2.style.background='#ff9800'}}
async function loadBal(){if(!phone)return;const r=await fetch('/api/users?phone='+phone);const d=await r.json();if(d.balance!==undefined){balance=d.balance;document.getElementById('balance').textContent=balance.toFixed(2);document.getElementById('p-bal').textContent=balance.toFixed(2)}}
async function saveBal(){if(!phone)return;await fetch('/api/users',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({phone,balance,action:'set'})})}
function signup(){phone=document.getElementById('su-phone').value.trim();const pass=document.getElementById('su-pass').value;if(!phone.startsWith('254')){alert('Weka 254...');return}if(pass.length<4){alert('Password min 4');return}localStorage.setItem('av_phone',phone);fetch('/api/users',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({phone,password:pass,action:'register'})}).then(()=>{document.getElementById('auth').classList.remove('open');document.getElementById('p-phone').textContent=phone;loadBal()})}
function logout(){localStorage.removeItem('av_phone');location.reload()}
function toggleDots(){const m=document.getElementById('dotsMenu');m.style.display=m.style.display==='block'?'none':'block'}
function openM(id){document.getElementById(id).classList.add('open')}function closeM(id){document.getElementById(id).classList.remove('open')}
async function doDeposit(){const ph=document.getElementById('dep-phone').value||phone;const amt=Number(document.getElementById('dep-amt').value);if(!ph.startsWith('254')){alert('Weka 254...');return}const r=await fetch('/api/payhero',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({phone:ph,amount:amt})});const d=await r.json();if(r.ok){alert('STK imetumwa kwa '+ph+' - Weka PIN');closeM('dep');await fetch('/api/users',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({phone:ph,amount:amt,action:'deposit'})});setTimeout(loadBal,5000)}else alert('Error: '+JSON.stringify(d))}
async function loadAdmin(){if(document.getElementById('admin-pass').value!=='1234#'){alert('Wrong password');return}document.getElementById('admin-body').style.display='block';const r=await fetch('/api/admin?pass=1234#');const d=await r.json();document.getElementById('a-total').textContent=d.totalDeposits;document.getElementById('a-users').textContent=d.users.length;document.getElementById('userList').innerHTML=d.users.map(u=>`<div style="padding:8px;border-bottom:1px solid #333">${u.phone} - ${u.balance} KES</div>`).join('')}
async function creditUser(){const ph=document.getElementById('credit-phone').value;const amt=Number(document.getElementById('credit-amt').value);await fetch('/api/admin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pass:'1234#',phone:ph,amount:amt})});alert('Credited '+amt+' to '+ph);loadAdmin();loadBal()}
document.getElementById('bet-btn').addEventListener('click',()=>bet(1));document.getElementById('bet-btn2').addEventListener('click',()=>bet(2));
async function bet(n){if(n===1){if(my1){balance+=Math.floor(bet1*displayed);await saveBal();loadBal();my1=false;updateBtns();return}bet1=Number(document.getElementById('bet-amount').value)||10;if(bet1>balance){alert('Balance haitoshi');return}balance-=bet1;await saveBal();loadBal();my1=true}else{if(my2){balance+=Math.floor(bet2*displayed);await saveBal();loadBal();my2=false;updateBtns();return}bet2=Number(document.getElementById('bet-amount2').value)||10;if(bet2>balance){alert('Balance haitoshi');return}balance-=bet2;await saveBal();loadBal();my2=true}}
if(phone){document.getElementById('auth').classList.remove('open');document.getElementById('p-phone').textContent=phone;loadBal()}
setInterval(sync,100);
(function render(){displayed+=(target-displayed)*0.18;mult=displayed;if(multEl)multEl.textContent=displayed.toFixed(2)+'x';drawCurve();requestAnimationFrame(render)})();
