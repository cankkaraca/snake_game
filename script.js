'use strict';

// --- Sabitler ve Ayarlar ---
const CANVAS_BORDER_COLOR = '#2a2a3d';
const CANVAS_BG_COLOR = '#161623';
const SNAKE_COLOR = '#00ff88';
const SNAKE_HEAD_COLOR = '#00cc6a';
const FOOD_COLOR = '#ff0055';

const GAME_SPEED = 100; // Milisaniye (Daha düşük = Daha hızlı)
const GRID_SIZE = 20; 

// --- DOM Elementleri ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('highScore');
const gameOverScreen = document.getElementById('gameOverScreen');
const startScreen = document.getElementById('startScreen');
const finalScoreText = document.getElementById('finalScoreText');
const restartBtn = document.getElementById('restartBtn');

// --- Oyun Durumu (State) ---
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let changingDirection = false;
let gameEnded = false;
let gameRunning = false;
let dx = GRID_SIZE; // Yatay hız
let dy = 0;         // Dikey hız

// Yılanın başlangıç konumu
let snake = [
    {x: 200, y: 200},
    {x: 180, y: 200},
    {x: 160, y: 200},
    {x: 140, y: 200}
];

// Yem konumu
let foodX;
let foodY;

// --- Başlatma ---
highScoreEl.innerText = highScore; // Rekoru ekrana yaz
createFood();
document.addEventListener('keydown', handleKeydown);
restartBtn.addEventListener('click', resetGame);
draw(); // İlk kareyi çiz

// --- Ana Oyun Döngüsü ---
function main() {
    if (gameEnded) return;

    changingDirection = false;

    setTimeout(function onTick() {
        clearCanvas();
        advanceSnake();
        checkFoodCollision();
        
        if (checkGameOver()) {
            endGame();
            return;
        }
        
        drawFood();
        drawSnake();
        
        // Döngü devam eder
        main();
    }, GAME_SPEED);
}

// --- Çizim Fonksiyonları ---
function clearCanvas() {
    ctx.fillStyle = CANVAS_BG_COLOR;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawSnake() {
    snake.forEach((part, index) => {
        // Kafa rengi farklı, gövde farklı
        ctx.fillStyle = index === 0 ? SNAKE_HEAD_COLOR : SNAKE_COLOR;
        
        // Hafif bir gölge efekti (Neon hissi için)
        ctx.shadowBlur = 10;
        ctx.shadowColor = SNAKE_COLOR;
        
        ctx.fillRect(part.x, part.y, GRID_SIZE - 2, GRID_SIZE - 2);
        
        // Gölgeyi sıfırla (Diğer çizimleri etkilemesin)
        ctx.shadowBlur = 0;
    });
}

function drawFood() {
    ctx.fillStyle = FOOD_COLOR;
    ctx.shadowBlur = 15;
    ctx.shadowColor = FOOD_COLOR;
    // Yemi kare değil daire yapalım (Daha estetik)
    ctx.beginPath();
    ctx.arc(foodX + GRID_SIZE/2, foodY + GRID_SIZE/2, GRID_SIZE/2 - 2, 0, 2 * Math.PI);
    ctx.fill();
    ctx.shadowBlur = 0;
}

// --- Mantık Fonksiyonları ---
function advanceSnake() {
    const head = {x: snake[0].x + dx, y: snake[0].y + dy};
    snake.unshift(head);
    // Eğer yem yenmediyse kuyruğu sil (hareket efekti)
    // Yem yendiyse pop yapmayız, böylece yılan uzar.
    if (!checkFoodCollision()) {
        snake.pop();
    }
}

function checkFoodCollision() {
    if (snake[0].x === foodX && snake[0].y === foodY) {
        score += 10;
        scoreEl.innerText = score;
        createFood();
        return true;
    }
    return false;
}

function checkGameOver() {
    const head = snake[0];
    
    // Duvar kontrolü
    const hitLeftWall = head.x < 0;
    const hitRightWall = head.x >= canvas.width;
    const hitTopWall = head.y < 0;
    const hitBottomWall = head.y >= canvas.height;

    // Kendine çarpma kontrolü
    let hitSelf = false;
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            hitSelf = true;
            break;
        }
    }

    return hitLeftWall || hitRightWall || hitTopWall || hitBottomWall || hitSelf;
}

function endGame() {
    gameEnded = true;
    gameRunning = false;
    
    // Rekor kontrolü
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        highScoreEl.innerText = highScore;
    }

    finalScoreText.innerText = "Skorun: " + score;
    gameOverScreen.classList.remove('hidden');
}

function createFood() {
    // Rastgele koordinat üret (Grid sistemine uygun)
    foodX = randomTen(0, canvas.width - GRID_SIZE);
    foodY = randomTen(0, canvas.height - GRID_SIZE);

    // Yem yılanın üzerine gelmesin
    snake.forEach(function isFoodOnSnake(part) {
        if (part.x == foodX && part.y == foodY) createFood();
    });
}

function randomTen(min, max) {
    return Math.round((Math.random() * (max - min) + min) / GRID_SIZE) * GRID_SIZE;
}

function resetGame() {
    score = 0;
    scoreEl.innerText = score;
    snake = [
        {x: 200, y: 200},
        {x: 180, y: 200},
        {x: 160, y: 200},
        {x: 140, y: 200}
    ];
    dx = GRID_SIZE;
    dy = 0;
    gameEnded = false;
    gameRunning = true; // Hemen başlat
    
    gameOverScreen.classList.add('hidden');
    startScreen.classList.add('hidden');
    
    createFood();
    main();
}

// --- Kontroller ---
function handleKeydown(event) {
    // Oyun başlamadıysa herhangi bir tuşla başlat
    if (!gameRunning && !gameEnded) {
        gameRunning = true;
        startScreen.classList.add('hidden');
        main();
    }

    // Hızlı basımlarda hatayı önle
    if (changingDirection) return;
    changingDirection = true;

    const keyPressed = event.keyCode;
    const LEFT_KEY = 37;
    const RIGHT_KEY = 39;
    const UP_KEY = 38;
    const DOWN_KEY = 40;

    const goingUp = dy === -GRID_SIZE;
    const goingDown = dy === GRID_SIZE;
    const goingRight = dx === GRID_SIZE;
    const goingLeft = dx === -GRID_SIZE;

    if (keyPressed === LEFT_KEY && !goingRight) {
        dx = -GRID_SIZE;
        dy = 0;
    }
    if (keyPressed === UP_KEY && !goingDown) {
        dx = 0;
        dy = -GRID_SIZE;
    }
    if (keyPressed === RIGHT_KEY && !goingLeft) {
        dx = GRID_SIZE;
        dy = 0;
    }
    if (keyPressed === DOWN_KEY && !goingUp) {
        dx = 0;
        dy = GRID_SIZE;
    }
}

// İlk çizim (Oyun başlamadan önce yılanı gösterir)
function draw() {
    clearCanvas();
    drawSnake();
}