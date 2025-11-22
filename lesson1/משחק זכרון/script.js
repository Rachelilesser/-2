const grid = document.getElementById('grid');
const timerElement = document.getElementById('timer');
const winnerMessage = document.getElementById('winnerMessage');
const flipSound = document.getElementById('flipSound');
const newGameBtn = document.getElementById('newGameBtn');

let cardsArray = ['🍎','🍌','🍒','🍇','🍉','🥝','🍍','🍑'];
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let matches = 0;
let time = 0;
let timerInterval = null;

// Start a new game
function startGame() {
  // Reset variables
  firstCard = null;
  secondCard = null;
  lockBoard = false;
  matches = 0;
  time = 0;
  timerElement.textContent = `Time: 0s`;
  winnerMessage.style.display = 'none';
  grid.innerHTML = '';

  // Shuffle cards
  let shuffledCards = [...cardsArray, ...cardsArray].sort(() => 0.5 - Math.random());

  // Create cards
  shuffledCards.forEach(symbol => {
    const card = document.createElement('div');
    card.classList.add('card');
    card.innerHTML = `
      <div class="front">${symbol}</div>
      <div class="back"></div>
    `;
    card.addEventListener('click', flipCard);
    grid.appendChild(card);
  });

  // Start timer
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    time++;
    timerElement.textContent = `Time: ${time}s`;
    if (time >= 10) {
      clearInterval(timerInterval);
      lockBoard = true;
      winnerMessage.textContent = "⛔ Time's up! You are disqualified!";
      winnerMessage.style.color = "#f44336";
      winnerMessage.style.display = "block";
      fadeRemainingCards();
    }
  }, 1000);
}

// Flip card
function flipCard() {
  if (lockBoard) return;
  if (this === firstCard) return;

  this.classList.add('flip');
  flipSound.play();

  if (!firstCard) {
    firstCard = this;
    return;
  }

  secondCard = this;
  lockBoard = true;
  checkMatch();
}

// Check match
function checkMatch() {
  const isMatch = firstCard.querySelector('.front').textContent === 
                  secondCard.querySelector('.front').textContent;
  if (isMatch) {
    matches++;
    flyOff(firstCard);
    flyOff(secondCard);
    resetBoard(true);
    if (matches === cardsArray.length) {
      clearInterval(timerInterval);
      winnerMessage.textContent = `🎉 You Won! Time: ${time}s 🎉`;
      winnerMessage.style.color = "#4caf50";
      winnerMessage.style.display = "block";
    }
  } else {
    setTimeout(() => {
      firstCard.classList.remove('flip');
      secondCard.classList.remove('flip');
      resetBoard(false);
    }, 1000);
  }
}

function resetBoard(isMatch) {
  [firstCard, secondCard, lockBoard] = [null, null, false];
}

// Fly off matched cards
function flyOff(card) {
  card.style.transition = 'transform 1s ease-in, opacity 1s ease-in';
  const x = (Math.random() * 200 - 100);
  const y = -window.innerHeight - 100;
  card.style.transform = `translate(${x}px, ${y}px) rotate(${Math.random()*720}deg)`;
  card.style.opacity = 0;
  setTimeout(() => card.remove(), 1000);
}

// Fade remaining cards if time runs out
function fadeRemainingCards() {
  document.querySelectorAll('.card').forEach(card => {
    if (!card.classList.contains('flip')) {
      card.style.transition = 'opacity 1s';
      card.style.opacity = 0.3;
    }
  });
}

// Event listener for new game
newGameBtn.addEventListener('click', startGame);

// Start first game automatically
startGame();
