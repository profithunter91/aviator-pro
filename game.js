// ===== AVIATOR KE - GAME.JS =====
// NDEGE IMETOLEWA - Inabaki multiplier tu
// Minimum Deposit 400 / Stake 500 / Speed Haraka

let multiplier = 1.00;
let isFlying = false;
let hasCashedOut = false;
let crashPoint = 0;
let gameInterval = null;
let betAmount = 500;
let balance = 1000;
let gameHistory = [];

const MIN_STAKE = 500;
const MIN_DEPOSIT = 400;

// --- Elements - NDEGE HAIPO HAPA TENA ---
const multiplierEl = document.getElementById('multiplier');
const betInput = document.getElementById('bet-amount');
const betBtn = document.getElementById('bet-btn');
const cashoutBtn = document.getElementById('cashout-btn');
const balanceEl = document.getElementById('balance');
const statusEl = document.getElementById('status');

// --- Start Game ---
function startGame() {
  if (isFlying) return;

  betAmount = parseFloat(betInput.value) || 0;

  if (betAmount < MIN_STAKE) {
    alert(`Minimum Stake ni ${MIN_STAKE}`);
    return;
  }

  if (betAmount > balance) {
    alert('Balance haitoshi. Minimum Deposit ni 400');
    return;
  }

  balance -= betAmount;
  updateBalance();

  multiplier = 1.00;
  isFlying = true;
  hasCashedOut = false;
  crashPoint = generateCrashPoint();

  statusEl.textContent = 'Flying...';
  statusEl.style.color = '#fff';
  betBtn.disabled = true;
  cashoutBtn.disabled = false;
  betBtn.textContent = 'Inaruka...';

  // SPEED HARAKA
  gameInterval = setInterval(updateGame, 60);
}

function updateGame() {
  multiplier += 0.025;
  multiplier = Math.round(multiplier * 100) / 100;

  multiplierEl.textContent = multiplier.toFixed(2) + 'x';

  // Color inabadilika multiplier ikipanda
  if (multiplier > 2) multiplierEl.style.color = '#ffcc00';
  if (multiplier > 5) multiplierEl.style.color = '#ff4444';

  // Crash
  if (multiplier >= crashPoint) {
    crashGame();
  }
}

function generateCrashPoint() {
  const r = Math.random();
  if (r < 0.3) return 1.10 + Math.random() * 1;
  if (r < 0.7) return 2 + Math.random() * 3;
  return 3 + Math.random() * 7;
}

function cashout() {
  if (!isFlying || hasCashedOut) return;
  hasCashedOut = true;

  const win = Math.floor(betAmount * multiplier);
  balance += win;
  updateBalance();

  statusEl.textContent = `Ume-cashout ${multiplier.toFixed(2)}x - Ushindi ${win}`;
  statusEl.style.color = '#00ff88';

  stopGame();
}

function crashGame() {
  stopGame();
  statusEl.textContent = `Imecrash ${crashPoint.toFixed(2)}x - Umepoteza ${betAmount}`;
  statusEl.style.color = '#ff4444';
  gameHistory.unshift(crashPoint.toFixed(2) + 'x');
  if (gameHistory.length > 10) gameHistory.pop();
}

function stopGame() {
  clearInterval(gameInterval);
  isFlying = false;
  betBtn.disabled = false;
  cashoutBtn.disabled = true;
  betBtn.textContent = 'BET';

  setTimeout(() => {
    multiplier = 1.00;
    multiplierEl.textContent = '1.00x';
    multiplierEl.style.color = '#fff';
    statusEl.textContent = 'Weka BET kuanza tena';
  }, 2000);
}

function updateBalance() {
  if (balanceEl) balanceEl.textContent = balance.toFixed(0);
}

function deposit(amount) {
  if (amount < MIN_DEPOSIT) {
    alert(`Minimum Deposit ni ${MIN_DEPOSIT}`);
    return false;
  }
  balance += amount;
  updateBalance();
  return true;
}

// --- Events ---
if (betBtn) betBtn.addEventListener('click', startGame);
if (cashoutBtn) cashoutBtn.addEventListener('click', cashout);

window.addEventListener('load', () => {
  updateBalance();
  if (statusEl) statusEl.textContent = 'Weka BET kuanza';
});
