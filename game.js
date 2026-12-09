// ===== SHARED ROUNDS - DISPLAY YA ZAMANI INABAKI =====
let multiplier = 1.00;
let isFlying = false;
let hasCashedOut = false;
let crashPoint = 0;
let betAmount = 500;
let balance = 1000;
let currentRoundId = 0;

const WAIT_TIME = 5000; // 5 sec kupumzika
const CRASH_SHOW_TIME = 3000; // 3 sec ikae kwa crash
const MAX_FLY_TIME = 12000;
const CYCLE = WAIT_TIME + MAX_FLY_TIME + CRASH_SHOW_TIME;

const multiplierEl = document.getElementById('multiplier');
const betInput = document.getElementById('bet-amount');
const betBtn = document.getElementById('bet-btn');
const cashoutBtn = document.getElementById('cashout-btn');
const balanceEl = document.getElementById('balance');
const statusEl = document.getElementById('status');

function getRoundId() {
  return Math.floor(Date.now() / CYCLE);
}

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
  }

  // WAITING - 5 sec
  if (timeInRound < WAIT_TIME) {
    isFlying = false;
    multiplier = 1.00;
    if (multiplierEl) multiplierEl.textContent = '1.00x';
    if (statusEl) statusEl.textContent = 'Next Round in ' + Math.ceil((WAIT_TIME - timeInRound)/1000) + 's...';
    if (betBtn) { betBtn.disabled = false; betBtn.textContent = 'BET'; }
    if (cashoutBtn) cashoutBtn.disabled = true;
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
    if (betBtn) { betBtn.disabled = true; betBtn.textContent = 'Inaruka...'; }
    return;
  }

  // CRASHED - ikae hapo 3 sec, isiruke 1.00x
  isFlying = false;
  multiplier = crashPoint;
  if (multiplierEl) multiplierEl.textContent = crashPoint.toFixed(2) + 'x';
  if (statusEl) statusEl.textContent = 'CRASHED @ ' + crashPoint.toFixed(2) + 'x';
  if (cashoutBtn) cashoutBtn.disabled = true;
  if (betBtn) { betBtn.disabled = true; betBtn.textContent = 'Subiri...'; }
}

function startBet() {
  betAmount = parseFloat(betInput.value) || 0;
  if (betAmount < 500) { alert('Min Stake 500'); return; }
  if (betAmount > balance) { alert('Balance haitoshi'); return; }
  balance -= betAmount;
  if (balanceEl) balanceEl.textContent = balance;
  if (cashoutBtn) cashoutBtn.disabled = false;
}

function cashout() {
  if (!isFlying || hasCashedOut) return;
  hasCashedOut = true;
  const win = Math.floor(betAmount * multiplier);
  balance += win;
  if (balanceEl) balanceEl.textContent = balance;
  if (statusEl) statusEl.textContent = 'Cashout ' + multiplier.toFixed(2) + 'x - Ushindi ' + win;
}

if (betBtn) betBtn.addEventListener('click', startBet);
if (cashoutBtn) cashoutBtn.addEventListener('click', cashout);
setInterval(syncLoop, 50);
