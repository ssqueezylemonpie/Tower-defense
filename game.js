// Game Configuration
const CONFIG = {
    canvas: {
        width: 800,
        height: 600
    },
    path: [
        { x: 0, y: 200 },
        { x: 250, y: 200 },
        { x: 250, y: 400 },
        { x: 550, y: 400 },
        { x: 550, y: 100 },
        { x: 800, y: 100 }
    ],
    towers: {
        basic: {
            name: 'Basic Tower',
            cost: 50,
            damage: 10,
            range: 100,
            fireRate: 1000,
            color: '#00d4ff',
            emoji: '🗼'
        },
        sniper: {
            name: 'Sniper Tower',
            cost: 100,
            damage: 50,
            range: 200,
            fireRate: 2000,
            color: '#ffd60a',
            emoji: '🎯'
        },
        rapid: {
            name: 'Rapid Tower',
            cost: 75,
            damage: 5,
            range: 80,
            fireRate: 300,
            color: '#06ffa5',
            emoji: '⚡'
        }
    },
    enemies: {
        basic: {
            health: 50,
            speed: 1.5,
            reward: 10,
            color: '#ff006e',
            emoji: '👾'
        },
        fast: {
            health: 30,
            speed: 3,
            reward: 15,
            color: '#ff9e00',
            emoji: '💨'
        },
        tank: {
            health: 150,
            speed: 0.8,
            reward: 25,
            color: '#7b2cbf',
            emoji: '🛡️'
        }
    }
};

// Game State
const gameState = {
    gold: 200,
    lives: 20,
    wave: 0,
    isPaused: false,
    isGameOver: false,
    selectedTower: null,
    towers: [],
    enemies: [],
    projectiles: [],
    lastFrame: 0
};

// Canvas Setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = CONFIG.canvas.width;
canvas.height = CONFIG.canvas.height;

// DOM Elements
const goldDisplay = document.getElementById('gold');
const livesDisplay = document.getElementById('lives');
const waveDisplay = document.getElementById('wave');
const startWaveBtn = document.getElementById('startWaveBtn');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');
const gameOverlay = document.getElementById('gameOverlay');
const overlayTitle = document.getElementById('overlayTitle');
const overlayMessage = document.getElementById('overlayMessage');
const finalWave = document.getElementById('finalWave');
const selectedTowerInfo = document.getElementById('selectedTowerInfo');

// Tower Cards
const towerCards = document.querySelectorAll('.tower-card');

// Event Listeners
towerCards.forEach(card => {
    card.addEventListener('click', () => selectTower(card.dataset.tower));
});

canvas.addEventListener('click', (e) => placeTower(e));
startWaveBtn.addEventListener('click', startWave);
pauseBtn.addEventListener('click', togglePause);
restartBtn.addEventListener('click', restartGame);

// Classes
class Tower {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.config = CONFIG.towers[type];
        this.lastFire = 0;
        this.target = null;
    }

    update(timestamp) {
        // Find closest enemy in range
        this.target = null;
        let closestDistance = this.config.range;

        for (const enemy of gameState.enemies) {
            const distance = Math.hypot(enemy.x - this.x, enemy.y - this.y);
            if (distance <= closestDistance) {
                closestDistance = distance;
                this.target = enemy;
            }
        }

        // Fire at target
        if (this.target && timestamp - this.lastFire >= this.config.fireRate) {
            this.fire();
            this.lastFire = timestamp;
        }
    }

    fire() {
        gameState.projectiles.push(new Projectile(
            this.x,
            this.y,
            this.target,
            this.config.damage,
            this.config.color
        ));
    }

    draw() {
        // Draw range circle (when selected)
        if (gameState.selectedTower === this) {
            ctx.save();
            ctx.globalAlpha = 0.2;
            ctx.fillStyle = this.config.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.config.range, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Draw tower
        ctx.save();
        ctx.font = '30px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.config.emoji, this.x, this.y);
        ctx.restore();

        // Draw targeting line
        if (this.target) {
            ctx.save();
            ctx.strokeStyle = this.config.color;
            ctx.globalAlpha = 0.3;
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.target.x, this.target.y);
            ctx.stroke();
            ctx.restore();
        }
    }
}

class Enemy {
    constructor(type, waveMultiplier = 1) {
        this.type = type;
        this.config = CONFIG.enemies[type];
        this.health = this.config.health * waveMultiplier;
        this.maxHealth = this.health;
        this.speed = this.config.speed;
        this.reward = Math.floor(this.config.reward * waveMultiplier);
        this.pathIndex = 0;
        this.x = CONFIG.path[0].x;
        this.y = CONFIG.path[0].y;
        this.progress = 0;
    }

    update() {
        if (this.pathIndex >= CONFIG.path.length - 1) {
            this.reachEnd();
            return;
        }

        const current = CONFIG.path[this.pathIndex];
        const next = CONFIG.path[this.pathIndex + 1];
        const dx = next.x - current.x;
        const dy = next.y - current.y;
        const distance = Math.hypot(dx, dy);
        const dirX = dx / distance;
        const dirY = dy / distance;

        this.x += dirX * this.speed;
        this.y += dirY * this.speed;
        this.progress += this.speed;

        if (this.progress >= distance) {
            this.pathIndex++;
            this.progress = 0;
            this.x = CONFIG.path[this.pathIndex].x;
            this.y = CONFIG.path[this.pathIndex].y;
        }
    }

    takeDamage(damage) {
        this.health -= damage;
        if (this.health <= 0) {
            this.die();
        }
    }

    die() {
        gameState.gold += this.reward;
        updateUI();
        const index = gameState.enemies.indexOf(this);
        if (index > -1) {
            gameState.enemies.splice(index, 1);
        }
    }

    reachEnd() {
        gameState.lives--;
        updateUI();
        const index = gameState.enemies.indexOf(this);
        if (index > -1) {
            gameState.enemies.splice(index, 1);
        }
        
        if (gameState.lives <= 0) {
            endGame();
        }
    }

    draw() {
        // Draw enemy
        ctx.save();
        ctx.font = '25px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.config.emoji, this.x, this.y);
        ctx.restore();

        // Draw health bar
        const barWidth = 30;
        const barHeight = 4;
        const healthPercent = this.health / this.maxHealth;

        ctx.fillStyle = '#333';
        ctx.fillRect(this.x - barWidth / 2, this.y - 20, barWidth, barHeight);

        ctx.fillStyle = healthPercent > 0.5 ? '#06ffa5' : healthPercent > 0.25 ? '#ffd60a' : '#ff006e';
        ctx.fillRect(this.x - barWidth / 2, this.y - 20, barWidth * healthPercent, barHeight);
    }
}

class Projectile {
    constructor(x, y, target, damage, color) {
        this.x = x;
        this.y = y;
        this.target = target;
        this.damage = damage;
        this.color = color;
        this.speed = 8;
    }

    update() {
        if (!this.target || !gameState.enemies.includes(this.target)) {
            return true; // Remove projectile
        }

        const dx = this.target.x - this.x;
        const dy = this.target.y - this.y;
        const distance = Math.hypot(dx, dy);

        if (distance < this.speed) {
            this.target.takeDamage(this.damage);
            return true; // Remove projectile
        }

        const dirX = dx / distance;
        const dirY = dy / distance;
        this.x += dirX * this.speed;
        this.y += dirY * this.speed;

        return false; // Keep projectile
    }

    draw() {
        ctx.save();
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Game Functions
function selectTower(type) {
    gameState.selectedTower = type;
    
    // Update UI
    towerCards.forEach(card => {
        card.classList.toggle('selected', card.dataset.tower === type);
    });

    const config = CONFIG.towers[type];
    selectedTowerInfo.innerHTML = `
        <strong>${config.name}</strong><br>
        Cost: 💰 ${config.cost}<br>
        Damage: ⚔️ ${config.damage}<br>
        Range: 🎯 ${config.range}<br>
        Fire Rate: ⏱️ ${(1000 / config.fireRate).toFixed(2)}/s
    `;
}

function placeTower(e) {
    if (!gameState.selectedTower || gameState.isGameOver) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;

    const config = CONFIG.towers[gameState.selectedTower];

    // Check if player has enough gold
    if (gameState.gold < config.cost) {
        return;
    }

    // Check if placement is on path
    if (isOnPath(x, y, 30)) {
        return;
    }

    // Check if too close to another tower
    for (const tower of gameState.towers) {
        if (Math.hypot(tower.x - x, tower.y - y) < 40) {
            return;
        }
    }

    // Place tower
    gameState.gold -= config.cost;
    gameState.towers.push(new Tower(x, y, gameState.selectedTower));
    updateUI();
}

function isOnPath(x, y, buffer) {
    for (let i = 0; i < CONFIG.path.length - 1; i++) {
        const p1 = CONFIG.path[i];
        const p2 = CONFIG.path[i + 1];
        const distance = pointToLineDistance(x, y, p1.x, p1.y, p2.x, p2.y);
        if (distance < buffer) {
            return true;
        }
    }
    return false;
}

function pointToLineDistance(x, y, x1, y1, x2, y2) {
    const A = x - x1;
    const B = y - y1;
    const C = x2 - x1;
    const D = y2 - y1;

    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    let param = -1;

    if (lenSq !== 0) param = dot / lenSq;

    let xx, yy;

    if (param < 0) {
        xx = x1;
        yy = y1;
    } else if (param > 1) {
        xx = x2;
        yy = y2;
    } else {
        xx = x1 + param * C;
        yy = y1 + param * D;
    }

    const dx = x - xx;
    const dy = y - yy;
    return Math.sqrt(dx * dx + dy * dy);
}

function startWave() {
    if (gameState.enemies.length > 0 || gameState.isGameOver) return;

    gameState.wave++;
    updateUI();

    const waveConfig = generateWave(gameState.wave);
    let spawnDelay = 0;

    waveConfig.forEach(({ type, count, delay }) => {
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                if (!gameState.isGameOver) {
                    const multiplier = 1 + (gameState.wave - 1) * 0.15;
                    gameState.enemies.push(new Enemy(type, multiplier));
                }
            }, spawnDelay + i * delay);
        }
        spawnDelay += count * delay + 1000;
    });

    startWaveBtn.disabled = true;
}

function generateWave(waveNum) {
    const waves = [];
    
    // Basic enemies
    waves.push({ type: 'basic', count: 5 + waveNum * 2, delay: 800 });
    
    // Add fast enemies after wave 2
    if (waveNum >= 2) {
        waves.push({ type: 'fast', count: 3 + waveNum, delay: 600 });
    }
    
    // Add tanks after wave 4
    if (waveNum >= 4) {
        waves.push({ type: 'tank', count: 1 + Math.floor(waveNum / 2), delay: 1500 });
    }
    
    return waves;
}

function togglePause() {
    gameState.isPaused = !gameState.isPaused;
    pauseBtn.textContent = gameState.isPaused ? 'Resume' : 'Pause';
}

function endGame() {
    gameState.isGameOver = true;
    overlayTitle.textContent = 'Game Over!';
    finalWave.textContent = gameState.wave;
    gameOverlay.classList.remove('hidden');
}

function restartGame() {
    gameState.gold = 200;
    gameState.lives = 20;
    gameState.wave = 0;
    gameState.isPaused = false;
    gameState.isGameOver = false;
    gameState.selectedTower = null;
    gameState.towers = [];
    gameState.enemies = [];
    gameState.projectiles = [];
    
    gameOverlay.classList.add('hidden');
    startWaveBtn.disabled = false;
    pauseBtn.textContent = 'Pause';
    
    updateUI();
}

function updateUI() {
    goldDisplay.textContent = gameState.gold;
    livesDisplay.textContent = gameState.lives;
    waveDisplay.textContent = gameState.wave;
    
    if (gameState.enemies.length === 0 && gameState.wave > 0) {
        startWaveBtn.disabled = false;
    }
}

// Game Loop
function gameLoop(timestamp) {
    if (!gameState.lastFrame) gameState.lastFrame = timestamp;
    
    if (!gameState.isPaused && !gameState.isGameOver) {
        // Clear canvas
        ctx.fillStyle = '#0a0e27';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw path
        drawPath();

        // Update and draw enemies
        gameState.enemies.forEach(enemy => {
            enemy.update();
            enemy.draw();
        });

        // Update and draw towers
        gameState.towers.forEach(tower => {
            tower.update(timestamp);
            tower.draw();
        });

        // Update and draw projectiles
        gameState.projectiles = gameState.projectiles.filter(projectile => {
            const shouldRemove = projectile.update();
            if (!shouldRemove) {
                projectile.draw();
            }
            return !shouldRemove;
        });
    } else if (gameState.isPaused) {
        // Still draw everything when paused
        ctx.fillStyle = '#0a0e27';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        drawPath();
        gameState.enemies.forEach(enemy => enemy.draw());
        gameState.towers.forEach(tower => tower.draw());
        gameState.projectiles.forEach(projectile => projectile.draw());
        
        // Draw pause indicator
        ctx.save();
        ctx.fillStyle = 'rgba(0, 212, 255, 0.8)';
        ctx.font = 'bold 40px Orbitron';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
        ctx.restore();
    }

    gameState.lastFrame = timestamp;
    requestAnimationFrame(gameLoop);
}

function drawPath() {
    ctx.save();
    ctx.strokeStyle = '#1f2653';
    ctx.lineWidth = 50;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    ctx.beginPath();
    ctx.moveTo(CONFIG.path[0].x, CONFIG.path[0].y);
    for (let i = 1; i < CONFIG.path.length; i++) {
        ctx.lineTo(CONFIG.path[i].x, CONFIG.path[i].y);
    }
    ctx.stroke();
    
    // Draw path border
    ctx.strokeStyle = '#00d4ff';
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.5;
    ctx.stroke();
    
    ctx.restore();
}

// Start the game
updateUI();
requestAnimationFrame(gameLoop);
