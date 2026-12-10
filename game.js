// ===== AVIATOR KE - SYNCED GAME.JS =====
let multiplier = 1.00;
let isFlying = false;
let crashPoint = 0;
let betAmount = 10;
let betAmount2 = 10;
let balance = 1000;
let currentRoundId = -1;
let myBetPlaced = false;
let myBet2Placed = false;

const WAIT_TIME = 5000;
const MAX_FLY_TIME = 12000;

const multiplierEl = document.getElementById('multiplier');
const statusEl = document.getElementById('status');
const betInput = document.getElementById('bet-amount');
const betInput2 = document.getElementById('bet-amount2');
const betBtn = document.getElementById('bet-btn');
const betBtn2 = document.getElementById('bet-btn2');

async function syncLoop() {
  try {
    const res = await fetch('/api/round');
    const data = await res.json();
    const timeInRound = data.timeInRound;
    crashPoint = data.crashPoint;

    if (data.roundId !== currentRoundId) {
      currentRoundId = data.roundId;
      myBetPlaced = false;
      myBet2Placed = false;
    }

    if (timeInRound < WAIT_TIME) {
      isFlying = false;
      multiplier = 1.00;
      if (multiplierEl) multiplierEl.textContent = '1.00x';
      if (statusEl) statusEl.textContent = 'Next Round in ' + Math.ceil((WAIT_TIME - timeInRound)/1000) + 's...';
      if (betBtn) { betBtn.disabled = false; betBtn.innerHTML = 'Bet<br><small>' + (betInput ? betInput.value : '10.00') + ' KES</small>'; betBtn.style.background = '#00c853'; }
      if (betBtn2) { betBtn2.disabled = false; betBtn2.innerHTML = 'Bet<br><small>' + (betInput2 ? betInput2.value : '10.00') + ' KES</small>'; betBtn2.style.background = '#00c853'; }
      return;
    }

    const flyTime = (timeInRound - WAIT_TIME) / 1000;
    const crashTime = (crashPoint - 1) / 0.35;

    if (flyTime < crashTime) {
      isFlying = true;
      // Smooth - usiruke
let target = 1 + flyTime * 0.35;
multiplier = multiplier + (target - multiplier) * 0.3;
      multiplier = Math.round(multiplier * 100) / 100;
      if (multiplierEl) multiplierEl.textContent = multiplier.toFixed(2) + 'x';
      if (statusEl) statusEl.textContent = 'Flying...';
      if (myBetPlaced && betBtn) {
        betBtn.disabled = false;
        betBtn.innerHTML = 'Cashout<br><small>' + Math.floor(betAmount * multiplier) + ' KES</small>';
        betBtn.style.background = '#ff9800';
      }
      if (myBet2Placed && betBtn2) {
        betBtn2.disabled = false;
        betBtn2.innerHTML = 'Cashout<br><small>' + Math.floor(betAmount2 * multiplier) + ' KES</small>';
        betBtn2.style.background = '#ff9800';
      }
      return;
    }

    isFlying = false;
    if (multiplierEl) multiplierEl.textContent = crashPoint.toFixed(2) + 'x';
    if (statusEl) statusEl.textContent = 'CRASHED @ ' + crashPoint.toFixed(2) + 'x';
    if (betBtn) { betBtn.disabled = true; betBtn.innerHTML = 'Crashed'; betBtn.style.background = '#555'; }
    if (betBtn2) { betBtn2.disabled = true; betBtn2.innerHTML = 'Crashed'; betBtn2.style.background = '#555'; }
    myBetPlaced = false;
    myBet2Placed = false;
  } catch(e) {}
}

function handleBet1() {
  if (isFlying && myBetPlaced) {
    const win = Math.floor(betAmount * multiplier);
    balance += win;
    alert('Cashout ' + multiplier.toFixed(2) + 'x - Ushindi ' + win + ' KES');
    myBetPlaced = false;
    betBtn.innerHTML = 'Bet<br><small>' + betAmount + ' KES</small>';
    betBtn.style.background = '#00c853';
    return;
  }
  betAmount = parseFloat(betInput.value) || 10;
  if (betAmount < 10) { alert('Min ni 10'); return; }
  if (betAmount > balance) { alert('Balance haitoshi'); return; }
  balance -= betAmount;
  myBetPlaced = true;
  betBtn.innerHTML = 'Waiting...<br><small>' + betAmount + ' KES</small>';
  betBtn.style.background = '#ff9800';
}

function handleBet2() {
  if (isFlying && myBet2Placed) {
    const win = Math.floor(betAmount2 * multiplier);
    balance += win;
    alert('Cashout ' + multiplier.toFixed(2) + 'x - Ushindi ' + win + ' KES');
    myBet2Placed = false;
    betBtn2.innerHTML = 'Bet<br><small>' + betAmount2 + ' KES</small>';
    betBtn2.style.background = '#00c853';
    return;
  }
  betAmount2 = parseFloat(betInput2.value) || 10;
  if (betAmount2 < 10) { alert('Min ni 10'); return; }
  if (betAmount2 > balance) { alert('Balance haitoshi'); return; }
  balance -= betAmount2;
  myBet2Placed = true;
  betBtn2.innerHTML = 'Waiting...<br><small>' + betAmount2 + ' KES</small>';
  betBtn2.style.background = '#ff9800';
}

if (betBtn) betBtn.addEventListener('click', handleBet1);
if (betBtn2) betBtn2.addEventListener('click', handleBet2);
setInterval(syncLoop, 100);
