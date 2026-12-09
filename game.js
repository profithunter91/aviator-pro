// ===== AVIATOR KE - BUTTONS FIX + SHARED ROUNDS =====
let multiplier = 1.00;
let isFlying = false;
let hasCashedOut = false;
let crashPoint = 0;
let betAmount = 10;
let betAmount2 = 10;
let balance = 1000;
let currentRoundId = 0;
let myBetPlaced = false;
let myBet2Placed = false;

const WAIT_TIME = 5000;
const CRASH_SHOW_TIME = 3000;
const MAX_FLY_TIME = 12000;
const CYCLE = WAIT_TIME + MAX_FLY_TIME + CRASH_SHOW_TIME;

const multiplierEl = document.getElementById('multiplier');
const statusEl = document.getElementById('status');
const betInput = document.getElementById('bet-amount');
const betInput2 = document.getElementById('bet-amount2');
const betBtn = document.getElementById('bet-btn');
const betBtn2 = document.getElementById('bet-btn2');

function getRoundId() { return Math.floor(Date.now() / CYCLE); }

function generateCrashPointForRound(roundId) {
  let x = roundId;
  x = (x ^ 61) ^ (x >> 16);
  x = x + (x << 3);
  x = x ^ (x >> 4);
  x = x * 0x27d4eb2d;
  x = x ^ (x >> 15);
  let rand = (x >>> 0) / 4294967295;
  if (rand < 0.30) return 1.10 + rand * 2;
  if (rand < 0.70) return 2 + rand * 3;
  return 3 + rand * 7;
}

function syncLoop() {
  const now = Date.now();
  const roundId = getRoundId();
  const timeInRound = now % CYCLE;

  if (roundId !== currentRoundId) {
    currentRoundId = roundId;
    crashPoint = generateCrashPointForRound(roundId);
    hasCashedOut = false;
    isFlying = false;
    myBetPlaced = false;
    myBet2Placed = false;
  }

  // WAITING
  if (timeInRound < WAIT_TIME) {
    isFlying = false;
    multiplier = 1.00;
    if (multiplierEl) multiplierEl.textContent = '1.00x';
    if (statusEl) statusEl.textContent = 'Next Round in ' + Math.ceil((WAIT_TIME - timeInRound)/1000) + 's...';
    // Rudisha buttons kuwa Bet
    if (betBtn && !myBetPlaced) { betBtn.disabled = false; betBtn.innerHTML = 'Bet<br><small>' + (betInput ? betInput.value : '10.00') + ' KES</small>'; betBtn.style.background = '#00c853'; }
    if (betBtn2 && !myBet2Placed) { betBtn2.disabled = false; betBtn2.innerHTML = 'Bet<br><small>' + (betInput2 ? betInput2.value : '10.00') + ' KES</small>'; betBtn2.style.background = '#00c853'; }
    return;
  }

  // FLYING
  const flyTime = (timeInRound - WAIT_TIME) / 1000;
  const crashTime = (crashPoint - 1) / 0.35;

  if (flyTime < crashTime) {
    isFlying = true;
    multiplier = 1 + flyTime * 0.35;
    multiplier = Math.round(multiplier * 100) / 100;
    if (multiplierEl) multiplierEl.textContent = multiplier.toFixed(2) + 'x';
    if (statusEl) statusEl.textContent = 'Flying...';

    // Kama umeweka bet, button inakuwa CASHOUT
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

  // CRASHED - ikae hapo
  isFlying = false;
  multiplier = crashPoint;
  if (multiplierEl) multiplierEl.textContent = crashPoint.toFixed(2) + 'x';
  if (statusEl) statusEl.textContent = 'CRASHED @ ' + crashPoint.toFixed(2) + 'x';
  if (betBtn) { betBtn.disabled = true; betBtn.innerHTML = 'Crashed'; betBtn.style.background = '#555'; }
  if (betBtn2) { betBtn2.disabled = true; betBtn2.innerHTML = 'Crashed'; betBtn2.style.background = '#555'; }
  // Kama hukucashout, umepoteza
  if (myBetPlaced || myBet2Placed) {
    myBetPlaced = false;
    myBet2Placed = false;
  }
}

// BET 1 - Bonyeza mara 1 = Bet, mara 2 wakati inaruka = Cashout
function handleBet1() {
  if (isFlying && myBetPlaced) {
    // CASHOUT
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
  betBtn.disabled = false;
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
setInterval(syncLoop, 50);
