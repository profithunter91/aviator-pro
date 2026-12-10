let multiplier = 1.00, isFlying=false, crashPoint=0, betAmount=10, betAmount2=10, balance=1000, currentRoundId=-1, myBetPlaced=false, myBet2Placed=false;
let displayed = 1, targetMultiplier = 1;
const WAIT_TIME=5000;
const multiplierEl=document.getElementById('multiplier'), statusEl=document.getElementById('status'), betInput=document.getElementById('bet-amount'), betInput2=document.getElementById('bet-amount2'), betBtn=document.getElementById('bet-btn'), betBtn2=document.getElementById('bet-btn2');
const balanceEl=document.getElementById('balance');
function updateBalance(){ if(balanceEl) balanceEl.textContent=balance; }
async function syncLoop(){
  try{
    const res=await fetch('/api/round'); const data=await res.json();
    const timeInRound=data.timeInRound; crashPoint=data.crashPoint;
    if(data.roundId!==currentRoundId){currentRoundId=data.roundId;myBetPlaced=false;myBet2Placed=false}
    if(timeInRound<WAIT_TIME){isFlying=false;targetMultiplier=1;if(statusEl)statusEl.textContent='Next Round in '+Math.ceil((WAIT_TIME-timeInRound)/1000)+'s...';if(betBtn){betBtn.disabled=false;betBtn.innerHTML='Bet<br><small>'+(betInput?betInput.value:'10')+' KES</small>';betBtn.style.background='#00c853'}if(betBtn2){betBtn2.disabled=false;betBtn2.innerHTML='Bet<br><small>'+(betInput2?betInput2.value:'10')+' KES</small>';betBtn2.style.background='#00c853'}return}
    const flyTime=(timeInRound-WAIT_TIME)/1000; const crashTime=(crashPoint-1)/0.35;
    if(flyTime<crashTime){isFlying=true;targetMultiplier=1+flyTime*0.35;if(statusEl)statusEl.textContent='Flying...';if(myBetPlaced&&betBtn){betBtn.disabled=false;betBtn.innerHTML='Cashout<br><small>'+Math.floor(betAmount*displayed)+' KES</small>';betBtn.style.background='#ff9800'}if(myBet2Placed&&betBtn2){betBtn2.disabled=false;betBtn2.innerHTML='Cashout<br><small>'+Math.floor(betAmount2*displayed)+' KES</small>';betBtn2.style.background='#ff9800'}return}
    isFlying=false;targetMultiplier=crashPoint;if(statusEl)statusEl.textContent='CRASHED @ '+crashPoint.toFixed(2)+'x';if(betBtn){betBtn.disabled=true;betBtn.innerHTML='Crashed';betBtn.style.background='#555'}if(betBtn2){betBtn2.disabled=true;betBtn2.innerHTML='Crashed';betBtn2.style.background='#555'}myBetPlaced=false;myBet2Placed=false;
  }catch(e){}
}
function handleBet1(){if(isFlying&&myBetPlaced){const win=Math.floor(betAmount*displayed);balance+=win;updateBalance();alert('Cashout '+displayed.toFixed(2)+'x - '+win+' KES');myBetPlaced=false;betBtn.innerHTML='Bet<br><small>'+betAmount+' KES</small>';betBtn.style.background='#00c853';return}betAmount=parseFloat(betInput.value)||10;if(betAmount<10){alert('Min ni 10');return}if(betAmount>balance){alert('Balance haitoshi');return}balance-=betAmount;updateBalance();myBetPlaced=true;betBtn.innerHTML='Waiting...<br><small>'+betAmount+' KES</small>';betBtn.style.background='#ff9800'}
function handleBet2(){if(isFlying&&myBet2Placed){const win=Math.floor(betAmount2*displayed);balance+=win;updateBalance();alert('Cashout '+displayed.toFixed(2)+'x - '+win+' KES');myBet2Placed=false;betBtn2.innerHTML='Bet<br><small>'+betAmount2+' KES</small>';betBtn2.style.background='#00c853';return}betAmount2=parseFloat(betInput2.value)||10;if(betAmount2<10){alert('Min ni 10');return}if(betAmount2>balance){alert('Balance haitoshi');return}balance-=betAmount2;updateBalance();myBet2Placed=true;betBtn2.innerHTML='Waiting...<br><small>'+betAmount2+' KES</small>';betBtn2.style.background='#ff9800'}
if(betBtn)betBtn.addEventListener('click',handleBet1);
if(betBtn2)betBtn2.addEventListener('click',handleBet2);
setInterval(syncLoop,100);
function smoothRender(){displayed+=(targetMultiplier-displayed)*0.15;multiplier=displayed;if(multiplierEl)multiplierEl.textContent=displayed.toFixed(2)+'x';requestAnimationFrame(smoothRender)}smoothRender();
