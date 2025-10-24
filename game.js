const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const finalScoreElement = document.getElementById('final-score');

canvas.width = 800;
canvas.height = 600;

const game = {
    state: 'start',
    score: 0,
    lives: 3,
    player: {
        x: canvas.width / 2 - 40,
        y: canvas.height - 80,
        width: 80,
        height: 60,
        speed: 8,
        dx: 0
    },
    fallingObjects: [],
    spawnTimer: 0,
    spawnRate: 60,
    keys: {
        left: false,
        right: false
    }
};

class FallingObject {
    constructor() {
        this.width = 40;
        this.height = 40;
        this.x = Math.random() * (canvas.width - this.width);
        this.y = -this.height;
        this.speed = 2 + Math.random() * 3;
        this.type = Math.random() < 0.7 ? 'star' : 'bomb';
    }

    update() {
        this.y += this.speed;
    }

    draw() {
        ctx.font = '40px Arial';
        ctx.fillText(this.type === 'star' ? '⭐' : '💣', this.x, this.y + this.height);
    }

    isOffScreen() {
        return this.y > canvas.height;
    }
}

function drawPlayer() {
    ctx.font = '60px Arial';
    ctx.fillText('🧺', game.player.x, game.player.y + game.player.height);
}

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#1a1a2e');
    gradient.addColorStop(1, '#16213e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    for (let i = 0; i < 50; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const size = Math.random() * 2;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function updatePlayer() {
    game.player.x += game.player.dx;

    if (game.player.x < 0) {
        game.player.x = 0;
    }

    if (game.player.x + game.player.width > canvas.width) {
        game.player.x = canvas.width - game.player.width;
    }
}

function spawnObject() {
    game.spawnTimer++;
    if (game.spawnTimer > game.spawnRate) {
        game.fallingObjects.push(new FallingObject());
        game.spawnTimer = 0;
        
        if (game.score > 50 && game.spawnRate > 30) {
            game.spawnRate -= 1;
        }
    }
}

function updateObjects() {
    for (let i = game.fallingObjects.length - 1; i >= 0; i--) {
        const obj = game.fallingObjects[i];
        obj.update();

        if (checkCollision(game.player, obj)) {
            if (obj.type === 'star') {
                game.score += 10;
                updateScore();
            } else {
                game.lives--;
                updateLives();
                if (game.lives <= 0) {
                    gameOver();
                }
            }
            game.fallingObjects.splice(i, 1);
            continue;
        }

        if (obj.isOffScreen()) {
            if (obj.type === 'star') {
                game.lives--;
                updateLives();
                if (game.lives <= 0) {
                    gameOver();
                }
            }
            game.fallingObjects.splice(i, 1);
        }
    }
}

function checkCollision(player, obj) {
    return player.x < obj.x + obj.width &&
           player.x + player.width > obj.x &&
           player.y < obj.y + obj.height &&
           player.y + player.height > obj.y;
}

function updateScore() {
    scoreElement.textContent = game.score;
}

function updateLives() {
    const hearts = '❤️'.repeat(Math.max(0, game.lives));
    livesElement.textContent = hearts || '💔';
}

function gameOver() {
    game.state = 'gameover';
    finalScoreElement.textContent = game.score;
    gameOverScreen.classList.remove('hidden');
}

function resetGame() {
    game.score = 0;
    game.lives = 3;
    game.fallingObjects = [];
    game.spawnTimer = 0;
    game.spawnRate = 60;
    game.player.x = canvas.width / 2 - 40;
    updateScore();
    updateLives();
}

function startGame() {
    resetGame();
    game.state = 'playing';
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    gameLoop();
}

function drawObjects() {
    game.fallingObjects.forEach(obj => obj.draw());
}

function gameLoop() {
    if (game.state !== 'playing') return;

    drawBackground();
    updatePlayer();
    spawnObject();
    updateObjects();
    drawPlayer();
    drawObjects();

    requestAnimationFrame(gameLoop);
}

function keyDown(e) {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        game.keys.left = true;
        game.player.dx = -game.player.speed;
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        game.keys.right = true;
        game.player.dx = game.player.speed;
    }
}

function keyUp(e) {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        game.keys.left = false;
        if (!game.keys.right) {
            game.player.dx = 0;
        }
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        game.keys.right = false;
        if (!game.keys.left) {
            game.player.dx = 0;
        }
    }
}

document.addEventListener('keydown', keyDown);
document.addEventListener('keyup', keyUp);

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);

drawBackground();
drawPlayer();
