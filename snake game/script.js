const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("bestScore");
const moodEl = document.getElementById("mood");
const overlay = document.getElementById("overlay");
const overlayText = document.getElementById("overlayText");
const startBtn = document.getElementById("startBtn");

const tileCount = 20;
const tileSize = canvas.width / tileCount;
const fruits = ["🍎", "🍌", "🍓", "🍍", "🥝", "🍒", "🍇", "🍉"];
const jokes = [
  "Crunch mode activated!",
  "That fruit never saw it coming.",
  "Certified snack champion.",
  "Longer, faster, sillier.",
  "The snake is now 80% lunch.",
  "Excellent chewing behavior."
];

let snake;
let fruit;
let direction;
let nextDirection;
let score;
let best = Number(localStorage.getItem("fruitMunchBest") || 0);
let running = false;
let gameTimer;
let particles = [];
let floatingTexts = [];

bestEl.textContent = best;
resetGame();
draw();

function resetGame() {
  snake = [
    { x: 9, y: 10 },
    { x: 8, y: 10 },
    { x: 7, y: 10 }
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  particles = [];
  floatingTexts = [];
  scoreEl.textContent = score;
  moodEl.textContent = "Hungry";
  placeFruit();
}

function startGame() {
  resetGame();
  running = true;
  overlay.classList.remove("is-visible");
  clearInterval(gameTimer);
  gameTimer = setInterval(tick, 105);
}

function endGame() {
  running = false;
  clearInterval(gameTimer);
  best = Math.max(best, score);
  localStorage.setItem("fruitMunchBest", best);
  bestEl.textContent = best;
  overlayText.textContent = `Oops! The snake bumped into itself after scoring ${score}. Press start for revenge snacking.`;
  startBtn.textContent = "Play Again";
  overlay.classList.add("is-visible");
  moodEl.textContent = "Dizzy";
  draw();
}

function tick() {
  direction = nextDirection;
  const head = snake[0];
  const newHead = {
    x: wrap(head.x + direction.x),
    y: wrap(head.y + direction.y)
  };

  if (snake.some(part => part.x === newHead.x && part.y === newHead.y)) {
    endGame();
    return;
  }

  snake.unshift(newHead);

  if (newHead.x === fruit.x && newHead.y === fruit.y) {
    score += 10;
    scoreEl.textContent = score;
    moodEl.textContent = score % 40 === 0 ? "Zoomy" : "Munchy";
    burstFruit(fruit.x, fruit.y, fruit.emoji);
    floatingTexts.push({
      text: jokes[Math.floor(Math.random() * jokes.length)],
      x: fruit.x * tileSize + tileSize / 2,
      y: fruit.y * tileSize,
      life: 34
    });
    placeFruit();
  } else {
    snake.pop();
  }

  updateEffects();
  draw();
}

function wrap(value) {
  if (value < 0) return tileCount - 1;
  if (value >= tileCount) return 0;
  return value;
}

function placeFruit() {
  do {
    fruit = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount),
      emoji: fruits[Math.floor(Math.random() * fruits.length)],
      wiggle: Math.random() * Math.PI * 2
    };
  } while (snake.some(part => part.x === fruit.x && part.y === fruit.y));
}

function setDirection(x, y) {
  if (direction.x + x === 0 && direction.y + y === 0) return;
  nextDirection = { x, y };
}

function burstFruit(x, y, emoji) {
  const centerX = x * tileSize + tileSize / 2;
  const centerY = y * tileSize + tileSize / 2;

  for (let i = 0; i < 18; i++) {
    particles.push({
      x: centerX,
      y: centerY,
      vx: (Math.random() - 0.5) * 7,
      vy: (Math.random() - 0.5) * 7,
      size: 5 + Math.random() * 9,
      color: ["#ff5e7d", "#ffc845", "#25b76f", "#62c7ff"][i % 4],
      life: 24
    });
  }

  floatingTexts.push({ text: `${emoji} +10`, x: centerX, y: centerY, life: 26 });
}

function updateEffects() {
  particles = particles
    .map(p => ({ ...p, x: p.x + p.vx, y: p.y + p.vy, vy: p.vy + 0.12, life: p.life - 1 }))
    .filter(p => p.life > 0);

  floatingTexts = floatingTexts
    .map(t => ({ ...t, y: t.y - 1.2, life: t.life - 1 }))
    .filter(t => t.life > 0);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBoard();
  drawFruit();
  drawSnake();
  drawEffects();
}

function drawBoard() {
  ctx.fillStyle = "#f8ffe9";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < tileCount; y++) {
    for (let x = 0; x < tileCount; x++) {
      if ((x + y) % 2 === 0) {
        ctx.fillStyle = "#e7f7cf";
        ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
      }
    }
  }

  ctx.strokeStyle = "rgba(23, 33, 43, 0.16)";
  ctx.lineWidth = 2;
  for (let i = 1; i < tileCount; i++) {
    ctx.beginPath();
    ctx.moveTo(i * tileSize, 0);
    ctx.lineTo(i * tileSize, canvas.height);
    ctx.moveTo(0, i * tileSize);
    ctx.lineTo(canvas.width, i * tileSize);
    ctx.stroke();
  }
}

function drawFruit() {
  const pulse = Math.sin(Date.now() / 150 + fruit.wiggle) * 2;
  const x = fruit.x * tileSize + tileSize / 2;
  const y = fruit.y * tileSize + tileSize / 2 + pulse;

  ctx.save();
  ctx.font = `${tileSize * 0.85}px serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(fruit.emoji, x, y);
  ctx.restore();
}

function drawSnake() {
  snake.forEach((part, index) => {
    const x = part.x * tileSize;
    const y = part.y * tileSize;
    const isHead = index === 0;
    const shade = isHead ? "#25b76f" : index % 2 ? "#6bd65e" : "#a8e34a";

    ctx.fillStyle = shade;
    roundRect(x + 2, y + 2, tileSize - 4, tileSize - 4, 9);
    ctx.fill();
    ctx.strokeStyle = "rgba(23, 33, 43, 0.42)";
    ctx.lineWidth = 2;
    ctx.stroke();

    if (isHead) drawFace(x, y);
  });
}

function drawFace(x, y) {
  const eyeY = y + tileSize * 0.35;
  const leftEye = x + tileSize * 0.33;
  const rightEye = x + tileSize * 0.67;

  ctx.fillStyle = "#fffaf2";
  ctx.beginPath();
  ctx.arc(leftEye, eyeY, 4.5, 0, Math.PI * 2);
  ctx.arc(rightEye, eyeY, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#17212b";
  ctx.beginPath();
  ctx.arc(leftEye + direction.x * 1.5, eyeY + direction.y * 1.5, 2.4, 0, Math.PI * 2);
  ctx.arc(rightEye + direction.x * 1.5, eyeY + direction.y * 1.5, 2.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#17212b";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + tileSize / 2, y + tileSize * 0.62, 6, 0, Math.PI);
  ctx.stroke();
}

function drawEffects() {
  particles.forEach(p => {
    ctx.globalAlpha = p.life / 24;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  floatingTexts.forEach(t => {
    ctx.globalAlpha = Math.min(1, t.life / 12);
    ctx.fillStyle = "#17212b";
    ctx.font = "bold 18px Trebuchet MS, Arial";
    ctx.textAlign = "center";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#fffaf2";
    ctx.strokeText(t.text, t.x, t.y);
    ctx.fillText(t.text, t.x, t.y);
  });
  ctx.globalAlpha = 1;
}

function roundRect(x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
}

document.addEventListener("keydown", event => {
  const keyMap = {
    ArrowUp: [0, -1],
    w: [0, -1],
    ArrowDown: [0, 1],
    s: [0, 1],
    ArrowLeft: [-1, 0],
    a: [-1, 0],
    ArrowRight: [1, 0],
    d: [1, 0]
  };

  if (event.key === " " && !running) {
    startGame();
    return;
  }

  const move = keyMap[event.key];
  if (move) {
    event.preventDefault();
    setDirection(move[0], move[1]);
  }
});

document.querySelectorAll("[data-dir]").forEach(button => {
  button.addEventListener("click", () => {
    const moves = {
      up: [0, -1],
      down: [0, 1],
      left: [-1, 0],
      right: [1, 0]
    };
    const move = moves[button.dataset.dir];
    setDirection(move[0], move[1]);
  });
});

startBtn.addEventListener("click", startGame);
