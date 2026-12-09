// ===== AVIATOR KE - SHARED ROUNDS =====
// Round moja kwa simu zote - inategemea muda

let multiplier = 1.00;
let isFlying = false;
let hasCashedOut = false;
let crashPoint = 0;
let gameInterval = null;
let betAmount = 500;
let balance = 1000;
let currentRoundId = 0;
let roundStartTime = 0;

const ROUND_LENGTH = 15000; // 15 sec kila round
const WAIT_TIME = 5000; // 5 sec kusubiri

const multiplierEl = document.getElementById('multiplier');
const betInput = document.getElementById('bet-amount');
const betBtn = document.getElementById('bet-btn');
const cashoutBtn = document.getElementById('cashout-btn');
const balanceEl = document.getElementById('balance');
const statusEl = document.getElementById('status');

// --- HII NDIO SIRI: Round moja = Crash moja kwa wote ---
function getRoundId() {
  return Math.floor(Date.now() / ROUND_LENGTH);
}

function generateCrashPointForRound(roundId) {
  // Hash ya roundId - simu zote zitapata namba moja
  let x = roundId;
  x = (x ^ 61) ^ (x >> 16);
  x = x + (x << 3);
  x = x ^ (x >> 4);
  x = x * 0x27d4eb2d;
  x = x ^ (x >> 15);
  let rand = (x >>> 0) / 4294967295; // 0 hadi 1

  // Kama Aviator halisi
  if (rand < 0.30) return 1.10 + rand * 2; // crash haraka
  if (rand < 0.70) return 2 + rand * 3; // 2x - 5x
  return 3 + rand * 7; // 3x - 10x
}

function syncLoop() {
  const now = Date.now();
  const roundId = getRoundId();
  const timeInRound = now % ROUND_LENGTH;

  // Kama round mpya imeanza
  if (roundId !== currentRoundId) {
    currentRoundId = roundId;
    crashPoint = generateCrashPointForRound(roundId);
    roundStartTime = now - timeInRound;
    hasCashedOut = false;
    isFlying = true;
    multiplier = 1.00;
    if (multiplierEl) multiplierEl.textContent = '1.00x';
    if (statusEl) statusEl.textContent = 'Round ' + roundId + ' - Flying...';
    if (betBtn) betBtn.disabled = true;
  }

  // Hesabu multiplier kutokana na muda uliopita - wote sawa
  const elapsed = timeInRound / 1000; // sekunde
  multiplier = 1 + elapsed * 0.35; // kasi
  multiplier = Math.round(multiplier * 100) / 100;

  if (multiplierEl) multiplierEl.textContent = multiplier.toFixed(2) + 'x';

  // Kama imefika crash point
  if (multiplier >= crashPoint && isFlying) {
    isFlying = false;
    if (statusEl) statusEl.textContent = 'CRASHED @ ' + crashPoint.toFixed(2) + 'x - Round ' + roundId;
    if (statusEl) statusEl.style.color = '#ff4444';
    if (cashoutBtn) cashoutBtn.disabled = true;
  }

  // Kama tuko kwenye muda wa kusubiri round inayofuata
  if (timeInRound > ROUND_LENGTH - WAIT_TIME && !isFlying) {
    if (statusEl) statusEl.textContent = 'Next Round in ' + Math.ceil((ROUND_LENGTH - timeInRound)/1000) + 's...';
  }
}

function startBet() {
  betAmount = parseFloat(betInput.value) || 0;
  if (betAmount < 500) { alert('Min Stake 500'); return; }
  if (betAmount > balance) { alert('Balance haitoshi'); return; }
  balance -= betAmount;
  if (balanceEl) balanceEl.textContent = balance;
  if (statusEl) statusEl.textContent = 'Bet imewekwa - Subiri Crash!';
  if (cashoutBtn) cashoutBtn.disabled = false;
}

function cashout() {
  if (!isFlying || hasCashedOut) return;
  hasCashedOut = true;
  const win = Math.floor(betAmount * multiplier);
  balance += win;
  if (balanceEl) balanceEl.textContent = balance;
  if (statusEl) statusEl.textContent = 'Cashout ' + multiplier.toFixed(2) + 'x - Ushindi ' + win;
  if (statusEl) statusEl.style.color = '#00ff88';
}

if (betBtn) betBtn.addEventListener('click', startBet);
if (cashoutBtn) cashoutBtn.addEventListener('click', cashout);

// Anza loop - inasawazisha kila 50ms
setInterval(syncLoop, 50);
