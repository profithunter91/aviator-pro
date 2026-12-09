// TEST - Buttons zinafanya?
console.log("game.js imepakiwa");

const b1 = document.getElementById('bet-btn');
const b2 = document.getElementById('bet-btn2');

if (b1) {
  b1.disabled = false;
  b1.addEventListener('click', () => {
    alert('BET 1 INAFANYA! 🎉');
  });
}

if (b2) {
  b2.disabled = false;
  b2.addEventListener('click', () => {
    alert('BET 2 INAFANYA! 🎉');
  });
}
