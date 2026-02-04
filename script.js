const assets = {};

// Path Points - Village Friendly (Grid Aligned for tileset)
const path = [
    { x: 0, y: 440 },
    { x: 320, y: 440 },
    { x: 320, y: 520 },
    { x: 600, y: 520 },
    { x: 600, y: 400 },
    { x: 800, y: 400 }
];

function isPointOnPath(x, y, radius) {
    for (let i = 0; i < path.length - 1; i++) {
        const p1 = path[i];
        const p2 = path[i + 1];
        const L2 = Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2);
        if (L2 === 0) continue;
        let t = ((x - p1.x) * (p2.x - p1.x) + (y - p1.y) * (p2.y - p1.y)) / L2;
        t = Math.max(0, Math.min(1, t));
        const dist = Math.hypot(x - (p1.x + t * (p2.x - p1.x)), y - (p1.y + t * (p2.y - p1.y)));
        if (dist < radius) return true;
    }
    return false;
}

// Tile Types
const TILES = {
    GRASS: 0,
    PATH_H: 1,
    PATH_V: 2,
    CORNER_TL: 3,
    CORNER_TR: 4,
    CORNER_BL: 5,
    CORNER_BR: 6,
    DECO: 7
};

// Map Data: 20x15 grid
const tileMap = Array(15).fill().map(() => Array(20).fill(TILES.GRASS));

// Populate Path in Map
function populateMapPath() {
    // Fill Path
    // Row 11 (y=440)
    for (let x = 0; x <= 8; x++) tileMap[11][x] = TILES.PATH_H;
    // Col 8 (x=320)
    for (let y = 11; y <= 13; y++) tileMap[y][8] = TILES.PATH_V;
    // Row 13 (y=520)
    for (let x = 8; x <= 15; x++) tileMap[13][x] = TILES.PATH_H;
    // Col 15 (x=600)
    for (let y = 10; y <= 13; y++) tileMap[y][15] = TILES.PATH_V;
    // Row 10 (y=400)
    for (let x = 15; x < 20; x++) tileMap[10][x] = TILES.PATH_H;

    // Add Corners
    tileMap[11][8] = TILES.CORNER_BR; // Turns down from right
    tileMap[13][8] = TILES.CORNER_TR; // Turns right from down
    tileMap[13][15] = TILES.CORNER_BL; // Turns up from right
    tileMap[10][15] = TILES.CORNER_TL; // Turns right from up

    // Add some random deco
    for (let i = 0; i < 30; i++) {
        const rx = Math.floor(Math.random() * 20);
        const ry = Math.floor(Math.random() * 15);
        if (tileMap[ry][rx] === TILES.GRASS) tileMap[ry][rx] = TILES.DECO;
    }
}
populateMapPath();

function removeBackground(img) {
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    // Get color of top-left pixel (likely background)
    const tr = data[0], tg = data[1], tb = data[2];

    for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        // If it matches the target color, make it transparent
        // Using a small threshold for compressed images
        if (Math.abs(r - tr) < 30 && Math.abs(g - tg) < 30 && Math.abs(b - tb) < 30) {
            data[i + 3] = 0;
        }
    }
    ctx.putImageData(imageData, 0, 0);
    const newImg = new Image();
    newImg.src = canvas.toDataURL();
    return newImg;
}

function createArcherTower() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    // Clear for transparency
    ctx.clearRect(0, 0, 64, 64);

    // Wooden tower with isometric 3D look
    // Front face
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(16, 28, 32, 24);

    // Left side (darker brown)
    ctx.fillStyle = '#654321';
    ctx.beginPath();
    ctx.moveTo(16, 28);
    ctx.lineTo(10, 24);
    ctx.lineTo(10, 48);
    ctx.lineTo(16, 52);
    ctx.closePath();
    ctx.fill();

    // Right side (lighter brown)
    ctx.fillStyle = '#A0522D';
    ctx.beginPath();
    ctx.moveTo(48, 28);
    ctx.lineTo(54, 24);
    ctx.lineTo(54, 48);
    ctx.lineTo(48, 52);
    ctx.closePath();
    ctx.fill();

    // Roof top face
    ctx.fillStyle = '#8B4513';
    ctx.beginPath();
    ctx.moveTo(16, 28);
    ctx.lineTo(32, 20);
    ctx.lineTo(48, 28);
    ctx.lineTo(32, 36);
    ctx.closePath();
    ctx.fill();

    // Wood planks texture
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 1;
    for (let y = 30; y < 52; y += 4) {
        ctx.beginPath();
        ctx.moveTo(16, y);
        ctx.lineTo(48, y);
        ctx.stroke();
    }

    // Windows for archers
    ctx.fillStyle = '#333';
    ctx.fillRect(22, 35, 6, 8);
    ctx.fillRect(36, 35, 6, 8);

    // Stone base
    ctx.fillStyle = '#888';
    ctx.fillRect(12, 52, 40, 6);
    ctx.strokeStyle = '#555';
    ctx.strokeRect(12, 52, 40, 6);

    const img = new Image();
    img.src = canvas.toDataURL('image/png');
    return img;
}

function createMageTower() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    // Clear canvas for transparency
    ctx.clearRect(0, 0, 64, 64);

    // Stone base with isometric 3D look
    ctx.fillStyle = '#666';
    ctx.fillRect(16, 28, 32, 24);

    // Left side (darker)
    ctx.fillStyle = '#444';
    ctx.beginPath();
    ctx.moveTo(16, 28);
    ctx.lineTo(10, 24);
    ctx.lineTo(10, 48);
    ctx.lineTo(16, 52);
    ctx.closePath();
    ctx.fill();

    // Right side (lighter)
    ctx.fillStyle = '#888';
    ctx.beginPath();
    ctx.moveTo(48, 28);
    ctx.lineTo(54, 24);
    ctx.lineTo(54, 48);
    ctx.lineTo(48, 52);
    ctx.closePath();
    ctx.fill();

    // Top face
    ctx.fillStyle = '#555';
    ctx.beginPath();
    ctx.moveTo(16, 28);
    ctx.lineTo(32, 20);
    ctx.lineTo(48, 28);
    ctx.lineTo(32, 36);
    ctx.closePath();
    ctx.fill();

    // Stone texture (bricks)
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    for (let y = 30; y < 52; y += 6) {
        ctx.beginPath();
        ctx.moveTo(16, y);
        ctx.lineTo(48, y);
        ctx.stroke();
    }

    // Purple crystal on top with glow
    ctx.fillStyle = '#9370DB';
    ctx.beginPath();
    ctx.moveTo(32, 12);
    ctx.lineTo(38, 22);
    ctx.lineTo(26, 22);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#6A4C93';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Crystal glow effect
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#9370DB';
    ctx.fillStyle = 'rgba(147, 112, 219, 0.5)';
    ctx.beginPath();
    ctx.arc(32, 17, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    const img = new Image();
    img.src = canvas.toDataURL('image/png');
    return img;
}

function createOrcEnemy() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    // Clear for transparency
    ctx.clearRect(0, 0, 64, 64);

    // Green orc body with 3D shading
    ctx.fillStyle = '#3a5f3a';
    ctx.beginPath();
    ctx.arc(32, 36, 16, 0, Math.PI * 2);
    ctx.fill();

    // Body highlight
    ctx.fillStyle = '#4a7c4a';
    ctx.beginPath();
    ctx.arc(28, 34, 8, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = '#4a7c4a';
    ctx.beginPath();
    ctx.arc(32, 24, 12, 0, Math.PI * 2);
    ctx.fill();

    // Head highlight
    ctx.fillStyle = '#5a8c5a';
    ctx.beginPath();
    ctx.arc(29, 22, 6, 0, Math.PI * 2);
    ctx.fill();

    // Eyes (red glow)
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(26, 22, 4, 4);
    ctx.fillRect(34, 22, 4, 4);

    // Eye shine
    ctx.fillStyle = '#ff6666';
    ctx.fillRect(27, 23, 2, 2);
    ctx.fillRect(35, 23, 2, 2);

    // Tusks
    ctx.fillStyle = '#fff';
    ctx.fillRect(28, 28, 2, 6);
    ctx.fillRect(34, 28, 2, 6);

    // Armor with metallic shading
    ctx.fillStyle = '#444';
    ctx.fillRect(24, 34, 16, 12);

    ctx.fillStyle = '#666';
    ctx.fillRect(25, 35, 6, 10);

    ctx.strokeStyle = '#888';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 34, 16, 12);

    // Weapon
    ctx.strokeStyle = '#8B4513';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(14, 42);
    ctx.lineTo(20, 36);
    ctx.stroke();

    // Weapon blade
    ctx.fillStyle = '#999';
    ctx.beginPath();
    ctx.moveTo(12, 40);
    ctx.lineTo(16, 36);
    ctx.lineTo(14, 34);
    ctx.lineTo(10, 38);
    ctx.closePath();
    ctx.fill();

    const img = new Image();
    img.src = canvas.toDataURL('image/png');
    return img;
}

function createCannonTower() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, 64, 64);

    // Metal base
    ctx.fillStyle = '#333';
    ctx.fillRect(14, 38, 36, 16);

    // Left side
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.moveTo(14, 38);
    ctx.lineTo(8, 34);
    ctx.lineTo(8, 50);
    ctx.lineTo(14, 54);
    ctx.closePath();
    ctx.fill();

    // Right side
    ctx.fillStyle = '#555';
    ctx.beginPath();
    ctx.moveTo(50, 38);
    ctx.lineTo(56, 34);
    ctx.lineTo(56, 50);
    ctx.lineTo(50, 54);
    ctx.closePath();
    ctx.fill();

    // Cannon barrel (cylindrical)
    ctx.fillStyle = '#ff5722';
    ctx.fillRect(22, 20, 20, 12);

    // Barrel highlight
    ctx.fillStyle = '#ff7043';
    ctx.fillRect(22, 20, 20, 4);

    // Barrel end (circle)
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(42, 26, 6, 0, Math.PI * 2);
    ctx.fill();

    // Inner barrel
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(42, 26, 4, 0, Math.PI * 2);
    ctx.fill();

    const img = new Image();
    img.src = canvas.toDataURL('image/png');
    return img;
}

function createBallistaTower() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, 64, 64);

    // Wood base
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(18, 36, 28, 18);

    // Base sides
    ctx.fillStyle = '#654321';
    ctx.beginPath();
    ctx.moveTo(18, 36);
    ctx.lineTo(14, 33);
    ctx.lineTo(14, 51);
    ctx.lineTo(18, 54);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#A0522D';
    ctx.beginPath();
    ctx.moveTo(46, 36);
    ctx.lineTo(50, 33);
    ctx.lineTo(50, 51);
    ctx.lineTo(46, 54);
    ctx.closePath();
    ctx.fill();

    // Crossbow arms
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(16, 25);
    ctx.lineTo(48, 25);
    ctx.stroke();

    // Bolt
    ctx.strokeStyle = '#00bcd4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(28, 25);
    ctx.lineTo(40, 25);
    ctx.stroke();

    // String
    ctx.strokeStyle = '#888';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(16, 25);
    ctx.lineTo(32, 32);
    ctx.lineTo(48, 25);
    ctx.stroke();

    const img = new Image();
    img.src = canvas.toDataURL('image/png');
    return img;
}

function createLightningTower() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, 64, 64);

    // Metal base
    ctx.fillStyle = '#555';
    ctx.fillRect(16, 32, 32, 22);

    // Base sides
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.moveTo(16, 32);
    ctx.lineTo(10, 28);
    ctx.lineTo(10, 50);
    ctx.lineTo(16, 54);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#777';
    ctx.beginPath();
    ctx.moveTo(48, 32);
    ctx.lineTo(54, 28);
    ctx.lineTo(54, 50);
    ctx.lineTo(48, 54);
    ctx.closePath();
    ctx.fill();

    // Tesla coil top
    ctx.fillStyle = '#ffeb3b';
    ctx.beginPath();
    ctx.arc(32, 20, 10, 0, Math.PI * 2);
    ctx.fill();

    // Lightning effect
    ctx.strokeStyle = '#ffeb3b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(32, 10);
    ctx.lineTo(28, 15);
    ctx.lineTo(30, 15);
    ctx.lineTo(26, 22);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(32, 10);
    ctx.lineTo(36, 15);
    ctx.lineTo(34, 15);
    ctx.lineTo(38, 22);
    ctx.stroke();

    // Glow
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#ffeb3b';
    ctx.fillStyle = 'rgba(255, 235, 59, 0.5)';
    ctx.beginPath();
    ctx.arc(32, 20, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    const img = new Image();
    img.src = canvas.toDataURL('image/png');
    return img;
}

function createIceTower() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, 64, 64);

    // Ice crystal base
    ctx.fillStyle = '#4dd0e1';
    ctx.fillRect(16, 30, 32, 24);

    // Base sides
    ctx.fillStyle = '#00acc1';
    ctx.beginPath();
    ctx.moveTo(16, 30);
    ctx.lineTo(10, 26);
    ctx.lineTo(10, 50);
    ctx.lineTo(16, 54);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#80deea';
    ctx.beginPath();
    ctx.moveTo(48, 30);
    ctx.lineTo(54, 26);
    ctx.lineTo(54, 50);
    ctx.lineTo(48, 54);
    ctx.closePath();
    ctx.fill();

    // Ice spikes
    ctx.fillStyle = '#00e5ff';
    ctx.beginPath();
    ctx.moveTo(32, 10);
    ctx.lineTo(38, 24);
    ctx.lineTo(26, 24);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(22, 20);
    ctx.lineTo(26, 28);
    ctx.lineTo(18, 28);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(42, 20);
    ctx.lineTo(46, 28);
    ctx.lineTo(38, 28);
    ctx.closePath();
    ctx.fill();

    // Ice glow
    ctx.shadowBlur = 8;
    ctx.shadowColor = '#00e5ff';
    ctx.fillStyle = 'rgba(0, 229, 255, 0.3)';
    ctx.beginPath();
    ctx.arc(32, 22, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    const img = new Image();
    img.src = canvas.toDataURL('image/png');
    return img;
}

function createBackground() {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');

    // --- 1. SKY & ATMOSPHERE ---
    const skyGradient = ctx.createLinearGradient(0, 0, 0, 300);
    skyGradient.addColorStop(0, '#3a7bd5'); // Deep blue
    skyGradient.addColorStop(0.5, '#6fa3ef');
    skyGradient.addColorStop(1, '#a1c4fd'); // Soft horizon
    ctx.fillStyle = skyGradient;
    ctx.fillRect(0, 0, 800, 300);

    // Realistic Multi-layered Clouds
    function drawCloud(x, y, scale) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        for (let i = 0; i < 6; i++) {
            ctx.beginPath();
            ctx.arc(x + i * 15 * scale, y + Math.sin(i) * 10 * scale, 20 * scale, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    drawCloud(80, 60, 0.7);
    drawCloud(400, 50, 1.1);
    drawCloud(700, 70, 0.9);

    // --- 2. DISTANT LAYER (Hazy Hills) ---
    ctx.fillStyle = '#718096';
    ctx.beginPath();
    ctx.moveTo(0, 280);
    for (let i = 0; i <= 800; i += 50) {
        ctx.lineTo(i, 230 + Math.sin(i / 100) * 20);
    }
    ctx.lineTo(800, 280);
    ctx.fill();

    // --- 3. MOUNTAINS (High Detail) ---
    function drawMountain(x, height, width, color) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x - width / 2, 260);
        ctx.lineTo(x, 260 - height);
        ctx.lineTo(x + width / 2, 260);
        ctx.fill();

        // Shading & Ridges
        ctx.fillStyle = 'rgba(0,0,0,0.15)';
        ctx.beginPath();
        ctx.moveTo(x, 260 - height);
        ctx.lineTo(x + width / 2, 260);
        ctx.lineTo(x, 260);
        ctx.fill();

        // Snow Cap
        if (height > 100) {
            ctx.fillStyle = '#f7fafc';
            ctx.beginPath();
            ctx.moveTo(x, 260 - height);
            ctx.lineTo(x - 20, 260 - height + 35);
            ctx.lineTo(x - 5, 260 - height + 25);
            ctx.lineTo(x + 5, 260 - height + 35);
            ctx.lineTo(x + 20, 260 - height + 25);
            ctx.closePath();
            ctx.fill();
        }
    }
    drawMountain(150, 140, 300, '#4a5568');
    drawMountain(450, 180, 350, '#2d3748');
    drawMountain(700, 130, 250, '#4a5568');

    // --- 4. THE FOREST LINE (Detailed Pine Trees) ---
    function drawDetailedPine(x, y, scale, color) {
        ctx.fillStyle = color;
        // Draw 3 layers of branches
        for (let i = 0; i < 3; i++) {
            const width = 20 * scale * (1 - i * 0.2);
            const height = 15 * scale;
            const offsetY = i * 12 * scale;
            ctx.beginPath();
            ctx.moveTo(x, y - offsetY - height);
            ctx.lineTo(x - width / 2, y - offsetY);
            ctx.lineTo(x + width / 2, y - offsetY);
            ctx.fill();
        }
        // Small trunk
        ctx.fillStyle = '#2D1B0D';
        ctx.fillRect(x - 2, y, 4, 6);
    }

    // Background small trees (lighter/hazy)
    for (let i = 0; i < 100; i++) {
        const tx = i * 8;
        const scale = 0.5 + Math.random() * 0.5;
        const color = `rgb(40, 70, 50)`;
        drawDetailedPine(tx, 265, scale, color);
    }

    // Foreground rich forest
    for (let i = 0; i < 60; i++) {
        const tx = Math.random() * 800;
        const scale = 0.8 + Math.random() * 0.7;
        const shade = Math.floor(Math.random() * 30);
        const color = `rgb(${15 + shade}, ${45 + shade}, ${25 + shade})`;
        drawDetailedPine(tx, 275, scale, color);
    }

    // --- 5. GROUND & GRASS ---
    const groundGradient = ctx.createLinearGradient(0, 270, 0, 600);
    groundGradient.addColorStop(0, '#2f855a');
    groundGradient.addColorStop(1, '#22543d');
    ctx.fillStyle = groundGradient;
    ctx.fillRect(0, 270, 800, 330);

    // Grass texture - small random patches
    for (let i = 0; i < 300; i++) {
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.fillRect(Math.random() * 800, 270 + Math.random() * 330, 2, 2);
    }

    // --- 6. THE ROAD ---
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Road shadow/edge
    ctx.strokeStyle = '#1a202c';
    ctx.lineWidth = 62;
    ctx.beginPath();
    ctx.moveTo(path[0].x, path[0].y);
    path.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.stroke();

    // Cobblestone Main
    ctx.strokeStyle = '#4a5568';
    ctx.lineWidth = 55;
    ctx.beginPath();
    ctx.moveTo(path[0].x, path[0].y);
    path.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.stroke();

    // Individual Stone Texture
    for (let i = 0; i < path.length - 1; i++) {
        const p1 = path[i];
        const p2 = path[i + 1];
        const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        const steps = Math.floor(dist / 6);
        for (let j = 0; j < steps; j++) {
            const tx = p1.x + (p2.x - p1.x) * (j / steps) + (Math.random() - 0.5) * 35;
            const ty = p1.y + (p2.y - p1.y) * (j / steps) + (Math.random() - 0.5) * 35;
            ctx.fillStyle = ['#718096', '#2d3748', '#a0aec0'][Math.floor(Math.random() * 3)];
            ctx.save();
            ctx.translate(tx, ty);
            ctx.rotate(Math.random() * Math.PI);
            ctx.fillRect(-3, -2, 6, 4);
            ctx.restore();
        }
    }

    // --- 7. TOWN DISTRICTS & STREETS ---
    function drawHouse(x, y, width, height, roofColor, wallColor, type = 'normal') {
        ctx.save();
        // Ground Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.fillRect(x + 4, y + 4, width, height);

        // Walls
        ctx.fillStyle = wallColor;
        ctx.fillRect(x, y, width, height);

        // Timber Framing (Realistic Detail)
        ctx.strokeStyle = '#2D1B0D';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, y, width, height);
        // Vertical and diagonal framing
        ctx.beginPath();
        ctx.moveTo(x + width / 2, y); ctx.lineTo(x + width / 2, y + height);
        ctx.moveTo(x, y + height / 2); ctx.lineTo(x + width, y + height / 2);
        ctx.moveTo(x, y); ctx.lineTo(x + width, y + height);
        ctx.stroke();

        // Roof
        ctx.fillStyle = roofColor;
        if (type === 'hall') {
            ctx.beginPath();
            ctx.moveTo(x - 12, y);
            ctx.lineTo(x + width / 2, y - height * 0.8);
            ctx.lineTo(x + width + 12, y);
            ctx.fill(); ctx.stroke();
            // Clock/Bell Tower
            ctx.fillStyle = wallColor;
            ctx.fillRect(x + width / 2 - 10, y - height * 0.8 - 20, 20, 30);
            ctx.fillStyle = '#f7fafc';
            ctx.beginPath(); ctx.arc(x + width / 2, y - height * 0.8 - 5, 6, 0, Math.PI * 2); ctx.fill();
        } else {
            ctx.beginPath();
            ctx.moveTo(x - 5, y); ctx.lineTo(x + width / 2, y - height * 0.5); ctx.lineTo(x + width + 5, y);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
        }

        // Windows (Glowing)
        ctx.fillStyle = '#FEF3C7';
        ctx.fillRect(x + 6, y + 6, 10, 10);
        ctx.fillRect(x + width - 16, y + 6, 10, 10);
        ctx.strokeRect(x + 6, y + 6, 10, 10);
        ctx.strokeRect(x + width - 16, y + 6, 10, 10);

        ctx.restore();
    }

    // --- 7. TOWN DISTRICTS & STREETS ---
    function drawHouse(x, y, width, height, roofColor, wallColor, type = 'normal') {
        ctx.save();
        // Ground Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.fillRect(x + 4, y + 4, width, height);

        // Walls
        ctx.fillStyle = wallColor;
        ctx.fillRect(x, y, width, height);

        // Timber Framing
        ctx.strokeStyle = '#2D1B0D';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, y, width, height);

        // Vertical and diagonal framing patterns
        ctx.beginPath();
        for (let i = 1; i < 4; i++) {
            ctx.moveTo(x + (width / 4) * i, y);
            ctx.lineTo(x + (width / 4) * i, y + height);
        }
        ctx.moveTo(x, y + height / 2); ctx.lineTo(x + width, y + height / 2);
        ctx.stroke();

        // Roof
        ctx.fillStyle = roofColor;
        if (type === 'hall') {
            ctx.beginPath();
            ctx.moveTo(x - 12, y);
            ctx.lineTo(x + width / 2, y - height * 0.8);
            ctx.lineTo(x + width + 12, y);
            ctx.fill(); ctx.stroke();
            // Clock Tower
            ctx.fillStyle = wallColor;
            ctx.fillRect(x + width / 2 - 10, y - height * 0.8 - 20, 20, 30);
            ctx.fillStyle = '#f7fafc';
            ctx.beginPath(); ctx.arc(x + width / 2, y - height * 0.8 - 5, 6, 0, Math.PI * 2); ctx.fill();
        } else {
            ctx.beginPath();
            ctx.moveTo(x - 5, y); ctx.lineTo(x + width / 2, y - height * 0.5); ctx.lineTo(x + width + 5, y);
            ctx.fill(); ctx.stroke();
        }

        // Glowing Windows
        ctx.fillStyle = '#FEF3C7';
        ctx.fillRect(x + 6, y + 6, 10, 10);
        ctx.fillRect(x + width - 16, y + 6, 10, 10);
        ctx.strokeRect(x + 6, y + 6, 10, 10);
        ctx.strokeRect(x + width - 16, y + 6, 10, 10);

        ctx.restore();
    }

    // Secondary paths/Side-streets
    ctx.strokeStyle = 'rgba(0,0,0,0.1)';
    ctx.lineWidth = 20;
    const paths = [
        { x: 100, y: 300, tx: 100, ty: 440 },
        { x: 500, y: 300, tx: 500, ty: 540 },
        { x: 700, y: 300, tx: 700, ty: 380 },
        { x: 300, y: 540, tx: 300, ty: 600 }
    ];
    paths.forEach(p => {
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.tx, p.ty); ctx.stroke();
    });

    // Generate town layout and track building bounds
    const buildings = [];
    function drawHouseWithBounds(x, y, w, h, rc, wc, t = 'normal') {
        drawHouse(x, y, w, h, rc, wc, t);
        buildings.push({ x, y, w, h });
    }

    drawHouseWithBounds(10, 290, 50, 45, '#742a2a', '#f7fafc');
    drawHouseWithBounds(65, 295, 55, 50, '#975a16', '#edf2f7');
    drawHouseWithBounds(125, 290, 50, 55, '#2D3748', '#f7fafc');
    drawHouseWithBounds(180, 285, 45, 60, '#744210', '#edf2f7');
    drawHouseWithBounds(230, 290, 50, 50, '#975a16', '#f7fafc');
    drawHouseWithBounds(285, 280, 55, 65, '#742a2a', '#edf2f7');
    drawHouseWithBounds(360, 275, 90, 80, '#276749', '#FFF', 'hall');
    drawHouseWithBounds(480, 295, 60, 50, '#975a16', '#f7fafc');
    drawHouseWithBounds(545, 290, 55, 55, '#744210', '#edf2f7');
    drawHouseWithBounds(605, 285, 65, 60, '#2D3748', '#f7fafc');
    drawHouseWithBounds(675, 280, 55, 65, '#742a2a', '#edf2f7');
    drawHouseWithBounds(735, 285, 55, 55, '#975a16', '#edf2f7');

    // Marketplace
    function drawStall(x, y, color) {
        ctx.fillStyle = '#4A2511';
        ctx.fillRect(x, y, 35, 5);
        ctx.fillRect(x + 2, y, 2, 12); ctx.fillRect(x + 31, y, 2, 12);
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.moveTo(x - 5, y - 15); ctx.lineTo(x + 17, y - 25); ctx.lineTo(x + 40, y - 15); ctx.fill();
        buildings.push({ x: x - 5, y: y - 25, w: 45, h: 40 }); // Track stall areas too
    }
    drawStall(180, 480, '#E53E3E');
    drawStall(230, 480, '#3182CE');
    drawStall(360, 480, '#D69E2E');
    drawStall(420, 480, '#38A169');
    drawStall(550, 400, '#805AD5');

    // BETTER TOWNPEOPLE (NPCs)
    function drawNPC(x, y, shirt, pants, hair) {
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.15)';
        ctx.beginPath(); ctx.ellipse(x, y, 4, 2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = pants;
        ctx.fillRect(x - 2, y - 4, 1.8, 5);
        ctx.fillRect(x + 0.2, y - 4, 1.8, 5);
        ctx.fillStyle = shirt;
        ctx.fillRect(x - 3, y - 10, 6, 7);
        ctx.fillStyle = '#FFE4E1';
        ctx.beginPath(); ctx.arc(x, y - 12, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = hair;
        if (Math.random() > 0.5) {
            ctx.beginPath(); ctx.moveTo(x - 4, y - 14); ctx.lineTo(x, y - 18); ctx.lineTo(x + 4, y - 14); ctx.fill();
        } else {
            ctx.beginPath(); ctx.arc(x, y - 14, 3, Math.PI, 0); ctx.fill();
        }
        ctx.restore();
    }

    // Generate crowd with collision detection
    const colors = ['#FC8181', '#63B3ED', '#F6AD55', '#90CDF4', '#FBB6CE', '#68D391', '#FAF089', '#9AE6B4', '#E9D8FD', '#4A5568'];
    const hairs = ['#2D1B0D', '#744210', '#D69E2E', '#4A5568', '#000'];

    function isSafeToPlace(x, y) {
        // Check Path
        if (isPointOnPath(x, y, 35)) return false;
        // Check Buildings
        for (const b of buildings) {
            if (x >= b.x - 5 && x <= b.x + b.w + 5 && y >= b.y - 10 && y <= b.y + b.h + 5) return false;
        }
        return true;
    }

    // Attempt to place people in key areas
    for (let i = 0; i < 150; i++) {
        const x = Math.random() * 800;
        const y = 280 + Math.random() * 320;
        if (isSafeToPlace(x, y)) {
            drawNPC(x, y, colors[Math.floor(Math.random() * colors.length)], '#2D3748', hairs[Math.floor(Math.random() * hairs.length)]);
        }
    }

    // Street Lanterns
    function drawLantern(x, y) {
        ctx.fillStyle = '#2D3748';
        ctx.fillRect(x - 1, y - 25, 2, 25);
        ctx.fillStyle = '#ECC94B';
        ctx.save();
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#ECC94B';
        ctx.beginPath(); ctx.arc(x, y - 25, 4, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }
    drawLantern(310, 425); drawLantern(550, 420); drawLantern(720, 360); drawLantern(80, 520);

    // Well
    ctx.fillStyle = '#4a5568';
    ctx.fillRect(360, 410, 30, 22);
    ctx.fillStyle = '#2D1B0D';
    ctx.beginPath();
    ctx.moveTo(355, 410); ctx.lineTo(375, 390); ctx.lineTo(395, 410);
    ctx.fill();

    // Foreground Foliage
    const trees = [
        { x: 30, y: 520 }, { x: 710, y: 480 }, { x: 580, y: 560 }
    ];
    trees.forEach(tree => {
        ctx.fillStyle = '#2D1B0D';
        ctx.fillRect(tree.x, tree.y, 7, 20);
        const grad = ctx.createRadialGradient(tree.x + 3, tree.y - 8, 2, tree.x + 3, tree.y - 8, 15);
        grad.addColorStop(0, '#48bb78'); grad.addColorStop(1, '#22543d');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(tree.x + 3, tree.y - 8, 16, 0, Math.PI * 2); ctx.fill();
    });

    const img = new Image();
    img.src = canvas.toDataURL('image/png');
    return img;
}

function loadAssets() {
    const assetFiles = {
        tileset: 'assets/tileset.png',
        units1: 'assets/units1.png',
        units2: 'assets/units2.png'
    };

    const promises = Object.entries(assetFiles).map(([name, url]) => {
        return new Promise((resolve) => {
            const img = new Image();
            img.src = url;
            img.onload = () => {
                // Background removal for units
                if (name.startsWith('units')) {
                    try {
                        const cleaned = removeBackground(img);
                        cleaned.onload = () => {
                            assets[name] = cleaned;
                            assetsLoaded++;
                            resolve();
                        };
                        cleaned.onerror = () => {
                            console.warn('Failed to load cleaned image for ' + name + ', using original.');
                            assets[name] = img;
                            assetsLoaded++;
                            resolve();
                        };
                    } catch (e) {
                        console.warn('Background removal failed for ' + name + ' (likely CORS), using original.', e);
                        assets[name] = img;
                        assetsLoaded++;
                        resolve();
                    }
                } else {
                    assets[name] = img;
                    assetsLoaded++;
                    resolve();
                }
            };
            img.onerror = resolve;
        });
    });

    Promise.all(promises).then(() => {
        console.log("All assets cleaned and loaded");
        // Update UI icons with transparent sprites
        updateUIIcons();
        requestAnimationFrame(loop);
    });
}

function updateUIIcons() {
    towerBtns.forEach(btn => {
        const type = btn.dataset.type;
        const icon = btn.querySelector('.tower-icon');
        const stats = TOWER_TYPES[type];
        const sheet = assets[stats.sheet];
        if (icon && sheet) {
            const canvas = document.createElement('canvas');
            const cols = stats.sheet === 'units1' ? 2 : 3;
            const rows = stats.sheet === 'units1' ? 2 : 1;
            const sw = sheet.width / cols;
            const sh = sheet.height / rows;
            canvas.width = sw;
            canvas.height = sh;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(sheet, stats.sprite[0] * sw, stats.sprite[1] * sh, sw, sh, 0, 0, sw, sh);
            try {
                icon.style.backgroundImage = `url(${canvas.toDataURL()})`;
                icon.style.backgroundSize = 'contain';
            } catch (e) {
                console.warn('Could not update UI icon for ' + type, e);
            }
        }
    });
}

let assetsLoaded = 0;
const totalAssets = 3;

// Start loading
loadAssets();

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

// Game Constants
const TILE_SIZE = 40;
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

// Set canvas resolution
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

// Game State
let money = 100;
let lives = 20;
let wave = 1;
let isWaveRunning = false;
let frames = 0;
let enemies = [];
let towers = [];
let projectiles = [];
let activeTowerType = null; // No default selection
let selectedTower = null;

// Game settings
let autoStart = false;
let gameSpeed = 1; // 1x, 1.5x, or 2x

// DOM Elements
const moneyDisplay = document.getElementById('money-display');
const livesDisplay = document.getElementById('lives-display');
const waveDisplay = document.getElementById('wave-display');
const startWaveBtn = document.getElementById('start-wave-btn');
const gameOverOverlay = document.getElementById('game-over-overlay');
const restartBtn = document.getElementById('restart-btn');
const towerBtns = document.querySelectorAll('.tower-btn');
const autoStartBtn = document.getElementById('auto-start-btn');
const speedBtn = document.getElementById('speed-btn');
const saveBtn = document.getElementById('save-btn');
const loadBtn = document.getElementById('load-btn');

// Upgrade UI
const upgradePanel = document.getElementById('upgrade-panel');
const upName = document.getElementById('up-tower-name');
const upDamage = document.getElementById('up-damage');
const upRange = document.getElementById('up-range');
const upSpeed = document.getElementById('up-speed');
const sellBtn = document.getElementById('sell-btn');
const sellValueDisplay = document.getElementById('sell-value');
const closeUpBtn = document.getElementById('close-up-btn');

// Path upgrade elements
const damageUpgradeBtn = document.getElementById('damage-upgrade-btn');
const rangeUpgradeBtn = document.getElementById('range-upgrade-btn');
const speedUpgradeBtn = document.getElementById('speed-upgrade-btn');
const damageLevelDisplay = document.getElementById('damage-level');
const rangeLevelDisplay = document.getElementById('range-level');
const speedLevelDisplay = document.getElementById('speed-level');
const damageCostDisplay = document.getElementById('damage-cost');
const rangeCostDisplay = document.getElementById('range-cost');
const speedCostDisplay = document.getElementById('speed-cost');

// Money popup system
const moneyPopups = [];

// Particle System
const particles = [];
class Particle {
    constructor(x, y, color, speed, size) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.vx = (Math.random() - 0.5) * speed;
        this.vy = (Math.random() - 0.5) * speed;
        this.life = 1.0;
        this.decay = 0.02 + Math.random() * 0.03;
        this.size = size || 3 + Math.random() * 3;
    }
    update() {
        this.x += this.vx * gameSpeed;
        this.y += this.vy * gameSpeed;
        this.life -= this.decay * gameSpeed;
    }
    draw() {
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.size, this.size);
        ctx.globalAlpha = 1.0;
    }
}

function spawnExplosion(x, y, color, count) {
    for (let i = 0; i < (count || 10); i++) {
        particles.push(new Particle(x, y, color, 4));
    }
}

let screenShake = 0;
function addShake(amt) { screenShake = Math.min(screenShake + amt, 10); }


class MoneyPopup {
    constructor(x, y, amount) {
        this.x = x;
        this.y = y;
        this.amount = amount;
        this.life = 60; // frames
        this.opacity = 1;
    }

    update() {
        this.y -= 1; // Float upward
        this.life--;
        this.opacity = this.life / 60;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = '#FFD700';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.font = 'bold 16px Cinzel';
        ctx.strokeText('+$' + this.amount, this.x - 20, this.y);
        ctx.fillText('+$' + this.amount, this.x - 20, this.y);
        ctx.restore();
    }
}

function showMoneyPopup(x, y, amount) {
    moneyPopups.push(new MoneyPopup(x, y, amount));
}

// Path Points
// Path Points - Moved to top
// Tower Types with Limits and Upgrades

// Tower Types with Limits and Upgrades
const TOWER_TYPES = {
    basic: {
        name: 'Archer',
        cost: 50,
        range: 155,
        damage: 25,
        fireRate: 25,
        color: '#f5deb3',
        sheet: 'units1',
        sprite: [0, 0], // Archer
        limit: 10,
        upgradeCost: 100
    },
    sniper: {
        name: 'Mage',
        cost: 120,
        range: 310,
        damage: 100,
        fireRate: 75,
        color: '#9c27b0',
        sheet: 'units1',
        sprite: [1, 0], // Mage
        limit: 5,
        upgradeCost: 250
    },
    cannon: {
        name: 'Cannon',
        cost: 200,
        range: 180,
        damage: 200,
        fireRate: 120,
        color: '#ff5722',
        sheet: 'units1',
        sprite: [0, 1], // Cannon
        limit: 3,
        upgradeCost: 400
    },
    rapid: {
        name: 'Ballista',
        cost: 80,
        range: 135,
        damage: 12,
        fireRate: 8,
        color: '#00bcd4',
        sheet: 'units2',
        sprite: [0, 0], // Ballista
        limit: 8,
        upgradeCost: 150
    },
    lightning: {
        name: 'Tesla',
        cost: 250,
        range: 200,
        damage: 60,
        fireRate: 60,
        color: '#ffeb3b',
        sheet: 'units2',
        sprite: [1, 0], // Tesla
        limit: 4,
        upgradeCost: 500
    },
    ice: {
        name: 'Frost',
        cost: 150,
        range: 170,
        damage: 25,
        fireRate: 35,
        color: '#00e5ff',
        sheet: 'units2',
        sprite: [2, 0], // Frost
        limit: 6,
        upgradeCost: 300
    }
};

let towerCounts = {
    basic: 0,
    sniper: 0,
    cannon: 0,
    rapid: 0,
    lightning: 0,
    ice: 0
};

class Enemy {
    constructor(waveMultiplier) {
        this.pathIndex = 0;
        this.x = path[0].x;
        this.y = path[0].y;
        this.width = 40;
        this.height = 40;

        // Progressive difficulty curve
        // Early game (waves 1-10): HARDER - faster scaling
        // Mid-game (waves 10-50): Slower scaling
        // Late game (50+): Even easier/slower scaling

        let speedScaling, healthScaling;

        if (waveMultiplier <= 10) {
            // Early game: Easier scaling (reduced base from 50 to 30)
            speedScaling = waveMultiplier * 0.35;
            healthScaling = waveMultiplier * 30;
        } else if (waveMultiplier <= 50) {
            // Mid-game: slower scaling
            speedScaling = (10 * 0.35) + ((waveMultiplier - 10) * 0.08);
            healthScaling = (10 * 30) + ((waveMultiplier - 10) * 20);
        } else {
            // Late game (50+): minimal growth
            speedScaling = (10 * 0.35) + (40 * 0.08) + ((waveMultiplier - 50) * 0.03);
            healthScaling = (10 * 30) + (40 * 20) + ((waveMultiplier - 50) * 10);
        }

        this.speed = 1 + speedScaling;
        this.baseSpeed = this.speed;
        this.health = 30 + healthScaling;
        this.maxHealth = this.health;
        this.isDead = false;

        this.animOffset = Math.random() * 100;
        this.updateTarget();
    }

    updateTarget() {
        if (this.pathIndex >= path.length - 1) return;

        const target = path[this.pathIndex + 1];
        const dx = target.x - this.x;
        const dy = target.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        this.vx = (dx / dist) * this.speed;
        this.vy = (dy / dist) * this.speed;
        this.distToNext = dist;
    }

    update() {
        if (!isWaveRunning && enemies.length === 0) return;

        this.x += this.vx * gameSpeed;
        this.y += this.vy * gameSpeed;
        this.distToNext -= this.speed * gameSpeed;

        if (this.distToNext <= 0) {
            this.pathIndex++;
            if (this.pathIndex >= path.length - 1) {
                lives--;
                updateStats();
                this.isDead = true;
                if (lives <= 0) gameOver();
                return;
            }
            this.x = path[this.pathIndex].x;
            this.y = path[this.pathIndex].y;
            this.updateTarget();
        }
    }

    draw() {
        ctx.save();

        // Draw Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath();
        ctx.ellipse(this.x, this.y + 15, 15, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.translate(this.x, this.y);

        const angle = Math.atan2(this.vy, this.vx);
        ctx.rotate(angle + Math.PI / 2);

        // Movement Juice (Squash and Stretch)
        const wobble = Math.sin((frames + this.animOffset) * 0.2) * 0.1;
        ctx.rotate(wobble);

        const scaleX = 1 + Math.sin((frames + this.animOffset) * 0.2) * 0.08;
        const scaleY = 1 - Math.sin((frames + this.animOffset) * 0.2) * 0.08;
        ctx.scale(scaleX, scaleY);

        // Draw Sprite (Orc is at quadrant 1,1 in units1)
        const sheet = assets.units1;
        if (sheet) {
            const SRC_UNIT_SIZE = 120; // Sample a bit larger for units
            const quadW = sheet.width / 2;
            const quadH = sheet.height / 2;
            const sx = 1 * quadW + (quadW - SRC_UNIT_SIZE) / 2;
            const sy = 1 * quadH + (quadH - SRC_UNIT_SIZE) / 2;
            ctx.drawImage(sheet, sx, sy, SRC_UNIT_SIZE, SRC_UNIT_SIZE, -20, -20, 40, 40);
        }

        ctx.restore();

        // HP Bar - Styled
        const barWidth = 34;
        const barHeight = 5;
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(this.x - barWidth / 2 - 1, this.y - 35, barWidth + 2, barHeight + 2);
        ctx.fillStyle = '#ff4b2b';
        ctx.fillRect(this.x - barWidth / 2, this.y - 34, barWidth, barHeight);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(this.x - barWidth / 2, this.y - 34, barWidth * (this.health / this.maxHealth), barHeight);
    }
}

class Tower {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;

        // Clone stats so we can upgrade individual towers
        this.stats = { ...TOWER_TYPES[type] };
        this.baseDamage = this.stats.damage;
        this.baseRange = this.stats.range;
        this.baseFireRate = this.stats.fireRate;

        // Upgrade paths: each can be 0-5
        this.upgrades = {
            damage: 0,    // Path 1: Damage boost
            range: 0,     // Path 2: Range boost  
            speed: 0      // Path 3: Fire rate boost
        };

        this.totalInvestment = this.stats.cost;

        this.cooldown = 0;
        this.range = this.stats.range;
        this.angle = 0;
        this.recoil = 0;
    }

    update() {
        if (this.recoil > 0) this.recoil--;
        if (this.cooldown > 0) this.cooldown -= gameSpeed;

        let target = null;
        let minDist = Infinity;

        for (const enemy of enemies) {
            const dist = Math.hypot(enemy.x - this.x, enemy.y - this.y);
            if (dist <= this.range && dist < minDist) {
                minDist = dist;
                target = enemy;
            }
        }

        if (target) {
            this.angle = Math.atan2(target.y - this.y, target.x - this.x);

            if (this.cooldown <= 0) {
                this.shoot(target);
                this.cooldown = this.stats.fireRate;
                this.recoil = 5;
            }
        }
    }

    shoot(target) {
        if (this.type === 'cannon') {
            projectiles.push(new SplashProjectile(this.x, this.y, target, this.stats.damage, this.stats.color, 60));
        } else if (this.type === 'lightning') {
            projectiles.push(new LightningProjectile(this.x, this.y, target, this.stats.damage, this.stats.color));
        } else {
            projectiles.push(new Projectile(this.x, this.y, target, this.stats.damage, this.stats.color));
        }
        addShake(1);
    }

    // Calculate upgrade cost for a path
    getUpgradeCost(path) {
        const baseCost = this.stats.cost;
        const currentLevel = this.upgrades[path];
        return Math.floor(baseCost * 0.6 * Math.pow(1.4, currentLevel));
    }

    // Check if can upgrade a specific path
    canUpgrade(path) {
        const currentLevel = this.upgrades[path];

        // Max 5 levels per path
        if (currentLevel >= 5) return { canUpgrade: false, reason: 'Max level' };

        // Count total upgrades and active paths
        const totalUpgrades = this.upgrades.damage + this.upgrades.range + this.upgrades.speed;
        const activePaths = [
            this.upgrades.damage > 0 ? 'damage' : null,
            this.upgrades.range > 0 ? 'range' : null,
            this.upgrades.speed > 0 ? 'speed' : null
        ].filter(p => p !== null);

        // Max 5 total upgrades
        if (totalUpgrades >= 5) return { canUpgrade: false, reason: 'Max upgrades (5)' };

        // If trying to upgrade a new path
        if (currentLevel === 0) {
            // Can only have 2 active paths
            if (activePaths.length >= 2) {
                return { canUpgrade: false, reason: 'Max 2 paths' };
            }
        } else {
            // Already upgrading this path
            // Check if this is the primary or secondary path
            const sortedPaths = activePaths.sort((a, b) => this.upgrades[b] - this.upgrades[a]);

            if (activePaths.length === 2) {
                const primaryPath = sortedPaths[0];
                const secondaryPath = sortedPaths[1];

                // If this is the secondary path, max 2 levels
                if (path === secondaryPath && currentLevel >= 2) {
                    return { canUpgrade: false, reason: 'Secondary path max (2)' };
                }

                // If upgrading secondary would make it equal to primary, check constraints
                if (path === secondaryPath && currentLevel + 1 >= this.upgrades[primaryPath]) {
                    // Would become tied or exceed - only allow if primary is at 3+
                    if (this.upgrades[primaryPath] < 3) {
                        return { canUpgrade: false, reason: 'Primary path must be 3+' };
                    }
                }
            }
        }

        // Check money
        const cost = this.getUpgradeCost(path);
        if (money < cost) return { canUpgrade: false, reason: 'Not enough money' };

        return { canUpgrade: true, cost };
    }

    // Upgrade a specific path
    upgradePath(path) {
        const check = this.canUpgrade(path);
        if (!check.canUpgrade) return false;

        const cost = check.cost;
        money -= cost;
        this.totalInvestment += cost;
        this.upgrades[path]++;

        // Apply upgrades
        this.applyUpgrades();

        updateStats();
        updateUpgradeUI();
        return true;
    }

    // Apply all upgrades to stats
    applyUpgrades() {
        // Damage: +30% per level
        this.stats.damage = Math.floor(this.baseDamage * (1 + this.upgrades.damage * 0.3));

        // Range: +15 per level
        this.stats.range = this.baseRange + (this.upgrades.range * 15);
        this.range = this.stats.range;

        // Speed: -15% fire rate per level (faster shooting)
        this.stats.fireRate = Math.floor(this.baseFireRate * Math.pow(0.85, this.upgrades.speed));
    }

    getTotalUpgrades() {
        return this.upgrades.damage + this.upgrades.range + this.upgrades.speed;
    }


    draw() {
        // Calculate visual enhancements based on total upgrades
        const totalUpgrades = this.getTotalUpgrades();
        const levelScale = 1 + totalUpgrades * 0.15; // Grow 15% per upgrade
        const glowIntensity = Math.min(totalUpgrades * 3, 15); // Stronger glow each upgrade
        const shadowSize = 18 + totalUpgrades * 3; // Bigger shadow for bigger tower

        // Draw Range if Selected
        if (selectedTower === this) {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.range, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(212, 175, 55, 0.1)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(212, 175, 55, 0.4)';
            ctx.setLineDash([5, 5]);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        // Draw energy particles around upgraded towers
        if (totalUpgrades > 0) {
            const particleCount = Math.min(totalUpgrades, 5);
            const time = Date.now() / 1000;
            for (let i = 0; i < particleCount; i++) {
                const angle = (time + i * (Math.PI * 2 / particleCount)) % (Math.PI * 2);
                const radius = 30 + Math.sin(time * 2 + i) * 5;
                const px = this.x + Math.cos(angle) * radius;
                const py = this.y + Math.sin(angle) * radius;

                ctx.fillStyle = this.stats.color;
                ctx.globalAlpha = 0.6 + Math.sin(time * 3 + i) * 0.3;
                ctx.beginPath();
                ctx.arc(px, py, 2 + totalUpgrades * 0.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = 1;
            }
        }

        ctx.save();

        // Enhanced Shadow (bigger and darker for higher levels)
        ctx.fillStyle = `rgba(0,0,0,${0.2 + totalUpgrades * 0.05})`;
        ctx.beginPath();
        ctx.ellipse(this.x, this.y + 18, shadowSize, 10 + totalUpgrades * 2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Add glow effect for upgraded towers
        if (totalUpgrades > 0) {
            ctx.shadowBlur = glowIntensity;
            ctx.shadowColor = this.stats.color;

            // Pulsing glow
            const pulse = Math.sin(Date.now() / 200) * 0.3 + 0.7;
            ctx.globalAlpha = pulse * 0.4;
            ctx.fillStyle = this.stats.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y - 10, 35 * levelScale, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        }

        ctx.translate(this.x, this.y);

        if (this.recoil > 0) {
            ctx.translate(0, this.recoil * 0.5);
            ctx.scale(1.1, 0.9);
        }

        // Apply level scaling
        ctx.scale(levelScale, levelScale);

        // Draw Sprite from Sheet with enhanced effects
        const sheet = assets[this.stats.sheet];
        if (sheet) {
            const cols = this.stats.sheet === 'units1' ? 2 : 3;
            const rows = this.stats.sheet === 'units1' ? 2 : 1;
            const quadW = sheet.width / cols;
            const quadH = sheet.height / rows;
            const SRC_TOWER_SIZE = 160; // Towers are usually taller/larger in the sample

            const sx = this.stats.sprite[0] * quadW + (quadW - SRC_TOWER_SIZE) / 2;
            const sy = this.stats.sprite[1] * quadH + (quadH - SRC_TOWER_SIZE) / 2;

            // Add color tint for high-level towers
            if (totalUpgrades >= 3) {
                ctx.globalAlpha = 0.3;
                ctx.fillStyle = this.stats.color;
                ctx.fillRect(-25, -30, 50, 50);
                ctx.globalAlpha = 1;
            }

            ctx.drawImage(sheet, sx, sy, SRC_TOWER_SIZE, SRC_TOWER_SIZE, -25, -30, 50, 50);

            // Draw metallic border for upgraded towers
            if (totalUpgrades >= 2) {
                ctx.strokeStyle = `rgba(255, 215, 0, ${0.4 + totalUpgrades * 0.1})`;
                ctx.lineWidth = 2;
                ctx.strokeRect(-25, -30, 50, 50);
            }
        }

        ctx.restore();

        // Enhanced level indicator
        if (totalUpgrades > 0) {
            ctx.save();
            ctx.fillStyle = '#ffd700';
            ctx.font = 'bold 12px Cinzel';
            ctx.shadowBlur = 8;
            ctx.shadowColor = '#ff8800';
            ctx.textAlign = 'center';

            // Add background for level text
            const levelText = '⭐'.repeat(Math.min(totalUpgrades, 3)) + ' Lv.' + (totalUpgrades + 1);
            ctx.strokeStyle = 'rgba(0,0,0,0.8)';
            ctx.lineWidth = 3;
            ctx.strokeText(levelText, this.x, this.y + 35);
            ctx.fillText(levelText, this.x, this.y + 35);
            ctx.shadowBlur = 0;
            ctx.restore();
        }
    }
}

class Projectile {
    constructor(x, y, target, damage, color) {
        this.x = x;
        this.y = y;
        this.target = target;
        this.damage = damage;
        this.color = color;
        this.speed = 10;
        this.hit = false;
    }

    update() {
        if (this.target.isDead) {
            this.hit = true;
            return;
        }

        const dx = this.target.x - this.x;
        const dy = this.target.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        const effectiveSpeed = this.speed * gameSpeed;

        if (dist <= effectiveSpeed) {
            this.target.health -= this.damage;

            // If it's a frost projectile (blue/cyan), apply slow
            if (this.color === '#00e5ff') {
                this.target.speed = this.target.baseSpeed * 0.6; // 40% slow
                // Reset speed after 1 second
                if (this.target.slowTimer) clearTimeout(this.target.slowTimer);
                this.target.slowTimer = setTimeout(() => {
                    if (!this.target.isDead) this.target.speed = this.target.baseSpeed;
                }, 1000);
            }

            if (this.target.health <= 0) {
                onEnemyKilled(this.target);
            }
            this.hit = true;
        } else {
            this.x += (dx / dist) * effectiveSpeed;
            this.y += (dy / dist) * effectiveSpeed;
        }
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 5;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    }
}

class SplashProjectile extends Projectile {
    constructor(x, y, target, damage, color, radius) {
        super(x, y, target, damage, color);
        this.radius = radius;
        this.speed = 7;
    }
    update() {
        if (this.target.isDead) { this.hit = true; return; }
        const dx = this.target.x - this.x;
        const dy = this.target.y - this.y;
        const dist = Math.hypot(dx, dy);
        const effectiveSpeed = this.speed * gameSpeed;
        if (dist <= effectiveSpeed) {
            spawnExplosion(this.x, this.y, this.color, 15);
            addShake(3);
            enemies.forEach(enemy => {
                const edist = Math.hypot(enemy.x - this.x, enemy.y - this.y);
                if (edist <= this.radius) {
                    enemy.health -= this.damage;
                    if (enemy.health <= 0) {
                        onEnemyKilled(enemy);
                    }
                }
            });
            this.hit = true;
        } else {
            this.x += (dx / dist) * effectiveSpeed;
            this.y += (dy / dist) * effectiveSpeed;
        }
    }
    draw() {
        ctx.save();
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class LightningProjectile extends Projectile {
    constructor(x, y, target, damage, color) {
        super(x, y, target, damage, color);
        this.speed = 15;
        this.points = [];
    }
    update() {
        if (this.target.isDead) { this.hit = true; return; }
        const dx = this.target.x - this.x;
        const dy = this.target.y - this.y;
        const dist = Math.hypot(dx, dy);
        const effectiveSpeed = this.speed * gameSpeed;

        // Generate lightning points
        this.points = [{ x: this.x, y: this.y }];
        let cx = this.x;
        let cy = this.y;
        for (let i = 1; i < 5; i++) {
            cx += dx / 5 + (Math.random() - 0.5) * 20;
            cy += dy / 5 + (Math.random() - 0.5) * 20;
            this.points.push({ x: cx, y: cy });
        }
        this.points.push({ x: this.target.x, y: this.target.y });

        if (dist <= effectiveSpeed * 2) {
            this.target.health -= this.damage;
            if (this.target.health <= 0) {
                onEnemyKilled(this.target);
            }
            this.hit = true;
            spawnExplosion(this.target.x, this.target.y, '#fff', 5);
        } else {
            this.x += (dx / dist) * effectiveSpeed;
            this.y += (dy / dist) * effectiveSpeed;
        }
    }
    draw() {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#00e5ff';
        ctx.beginPath();
        ctx.moveTo(this.points[0]?.x || this.x, this.points[0]?.y || this.y);
        this.points.forEach(p => ctx.lineTo(p.x, p.y));
        ctx.stroke();
        ctx.shadowBlur = 0;
    }
}

// Input Handling
canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    // Check if clicked ON a tower (Interaction)
    let clickedTower = null;
    for (const t of towers) {
        if (Math.hypot(t.x - x, t.y - y) < 30) {
            clickedTower = t;
            break;
        }
    }

    if (clickedTower) {
        selectTower(clickedTower);
        return;
    } else {
        deselectTower();
    }

    // Placing a Tower
    if (!activeTowerType) return;

    // Check Limit
    if (towerCounts[activeTowerType] >= TOWER_TYPES[activeTowerType].limit) {
        // Maybe show a quick message or flash UI
        return;
    }

    const cost = TOWER_TYPES[activeTowerType].cost;
    if (money < cost) return;

    // Check collision
    for (const t of towers) {
        if (Math.hypot(t.x - x, t.y - y) < 40) return;
    }

    // Prevent placement on Path
    if (isPointOnPath(x, y, 40)) {
        addShake(2); // Visual feedback for invalid placement
        return;
    }

    // Prevent placement in sky/mountains (atmosphere)
    if (y < 250) {
        addShake(2);
        return;
    }

    towers.push(new Tower(x, y, activeTowerType));
    towerCounts[activeTowerType]++;
    money -= cost;
    updateStats();
    updateTowerButtons();
    spawnExplosion(x, y, '#fff', 5); // Little dust cloud on place
});

function selectTower(tower) {
    selectedTower = tower;
    upgradePanel.classList.remove('hidden');
    updateUpgradeUI();
}

function deselectTower() {
    selectedTower = null;
    upgradePanel.classList.add('hidden');
}

function updateUpgradeUI() {
    if (!selectedTower) return;

    // Update tower name and stats
    upName.innerText = selectedTower.stats.name;
    upDamage.innerText = selectedTower.stats.damage;
    upRange.innerText = selectedTower.stats.range;
    upSpeed.innerText = Math.round(1000 / selectedTower.stats.fireRate * 10) / 10 + '/s';

    // Sell value (50% of total spent)
    const sellValue = Math.floor(selectedTower.totalInvestment * 0.5);
    sellValueDisplay.innerText = sellValue;

    // Update each path
    updatePathUI('damage', damageUpgradeBtn, damageLevelDisplay, damageCostDisplay);
    updatePathUI('range', rangeUpgradeBtn, rangeLevelDisplay, rangeCostDisplay);
    updatePathUI('speed', speedUpgradeBtn, speedLevelDisplay, speedCostDisplay);
}

function updatePathUI(path, button, levelDisplay, costDisplay) {
    const currentLevel = selectedTower.upgrades[path];
    const check = selectedTower.canUpgrade(path);

    // Update level display
    levelDisplay.innerText = `${currentLevel}/5`;

    // Update cost display
    if (currentLevel >= 5) {
        costDisplay.innerText = 'MAX';
        button.disabled = true;
    } else {
        const cost = selectedTower.getUpgradeCost(path);
        costDisplay.innerText = cost;

        if (check.canUpgrade) {
            button.disabled = false;
            button.title = '';
        } else {
            button.disabled = true;
            button.title = check.reason;
        }
    }
}

// Event listeners for path upgrades
damageUpgradeBtn.addEventListener('click', () => {
    if (selectedTower && selectedTower.upgradePath('damage')) {
        spawnExplosion(selectedTower.x, selectedTower.y, '#ff4444', 8);
    }
});

rangeUpgradeBtn.addEventListener('click', () => {
    if (selectedTower && selectedTower.upgradePath('range')) {
        spawnExplosion(selectedTower.x, selectedTower.y, '#44ff44', 8);
    }
});

speedUpgradeBtn.addEventListener('click', () => {
    if (selectedTower && selectedTower.upgradePath('speed')) {
        spawnExplosion(selectedTower.x, selectedTower.y, '#4444ff', 8);
    }
});

sellBtn.addEventListener('click', () => {
    if (selectedTower) {
        const sellValue = Math.floor(selectedTower.totalInvestment * 0.5);
        money += sellValue;

        // Remove from list
        towers = towers.filter(t => t !== selectedTower);
        towerCounts[selectedTower.type]--;

        showMoneyPopup(selectedTower.x, selectedTower.y, sellValue);
        spawnExplosion(selectedTower.x, selectedTower.y, '#e8d4b0', 10);

        deselectTower();
        updateStats();
        updateTowerButtons();
    }
});

closeUpBtn.addEventListener('click', deselectTower);

towerBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Toggle selection
        if (btn.classList.contains('selected')) {
            btn.classList.remove('selected');
            activeTowerType = null;
        } else {
            // Check if limit reached before selecting? 
            // Better: select it but show it's disabled or just allow selection but fail placement (handled in click)
            // Or better UX: don't select if disabled.
            // But we might want to see stats.

            document.querySelectorAll('.tower-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            activeTowerType = btn.dataset.type;
        }
    });
});

function updateTowerButtons() {
    towerBtns.forEach(btn => {
        const type = btn.dataset.type;
        const count = towerCounts[type];
        const limit = TOWER_TYPES[type].limit;

        // Update limit text
        let limitSpan = btn.querySelector('.tower-limit');
        if (!limitSpan) {
            limitSpan = document.createElement('span');
            limitSpan.className = 'tower-limit';
            btn.appendChild(limitSpan);
        }
        limitSpan.innerText = `${count}/${limit}`;

        if (count >= limit) {
            // Visual cue that limit is reached.
            btn.style.opacity = '0.5';
            if (activeTowerType === type) {
                // Optionally deselect if we just placed the last one
                activeTowerType = null;
                btn.classList.remove('selected');
            }
        } else {
            btn.style.opacity = '1';
        }
    });
}

startWaveBtn.addEventListener('click', () => {
    if (!isWaveRunning && lives > 0) {
        isWaveRunning = true;
        startWaveBtn.disabled = true;
        startWaveBtn.classList.add('disabled');
        startWaveBtn.innerText = "WAVE IN PROGRESS";
        spawnWave();
    }
});

// Auto-start toggle
autoStartBtn.addEventListener('click', () => {
    autoStart = !autoStart;
    autoStartBtn.innerText = autoStart ? 'Auto: ON' : 'Auto: OFF';
    autoStartBtn.classList.toggle('active', autoStart);
});

// Game speed toggle
speedBtn.addEventListener('click', () => {
    if (gameSpeed === 1) {
        gameSpeed = 1.5;
        speedBtn.innerText = 'Speed: 1.5x';
    } else if (gameSpeed === 1.5) {
        gameSpeed = 2;
        speedBtn.innerText = 'Speed: 2x';
    } else {
        gameSpeed = 1;
        speedBtn.innerText = 'Speed: 1x';
    }
    speedBtn.classList.toggle('active', gameSpeed > 1);
});

// Save/Load System
function saveGame() {
    const gameState = {
        money,
        lives,
        wave,
        isWaveRunning,
        autoStart,
        gameSpeed,
        towerCounts,
        towers: towers.map(tower => ({
            x: tower.x,
            y: tower.y,
            type: tower.type,
            upgrades: { ...tower.upgrades },
            totalInvestment: tower.totalInvestment
        }))
    };

    localStorage.setItem('towerDefenseSave', JSON.stringify(gameState));

    // Visual feedback
    saveBtn.innerText = '✅ Saved!';
    saveBtn.classList.add('active');
    setTimeout(() => {
        saveBtn.innerText = '💾 Save';
        saveBtn.classList.remove('active');
    }, 1500);
}

function loadGame() {
    const savedData = localStorage.getItem('towerDefenseSave');
    if (!savedData) {
        loadBtn.innerText = '❌ No Save';
        setTimeout(() => {
            loadBtn.innerText = '📁 Load';
        }, 1500);
        return;
    }

    try {
        const gameState = JSON.parse(savedData);

        // Restore game state
        money = gameState.money;
        lives = gameState.lives;
        wave = gameState.wave;
        isWaveRunning = gameState.isWaveRunning || false;
        autoStart = gameState.autoStart || false;
        gameSpeed = gameState.gameSpeed || 1;
        towerCounts = gameState.towerCounts || {
            basic: 0, sniper: 0, cannon: 0, rapid: 0, lightning: 0, ice: 0
        };

        // Clear existing towers and enemies
        towers = [];
        enemies = [];
        projectiles = [];

        // Restore towers
        if (gameState.towers) {
            gameState.towers.forEach(towerData => {
                const tower = new Tower(towerData.x, towerData.y, towerData.type);
                tower.upgrades = { ...towerData.upgrades };
                tower.totalInvestment = towerData.totalInvestment;
                tower.applyUpgrades();
                towers.push(tower);
            });
        }

        // Update UI
        updateStats();
        updateTowerButtons();
        autoStartBtn.innerText = autoStart ? 'Auto: ON' : 'Auto: OFF';
        autoStartBtn.classList.toggle('active', autoStart);

        if (gameSpeed === 1) {
            speedBtn.innerText = 'Speed: 1x';
        } else if (gameSpeed === 1.5) {
            speedBtn.innerText = 'Speed: 1.5x';
        } else {
            speedBtn.innerText = 'Speed: 2x';
        }
        speedBtn.classList.toggle('active', gameSpeed > 1);

        if (!isWaveRunning) {
            startWaveBtn.disabled = false;
            startWaveBtn.classList.remove('disabled');
            startWaveBtn.innerText = `START WAVE ${wave}`;
        }

        // Visual feedback
        loadBtn.innerText = '✅ Loaded!';
        loadBtn.classList.add('active');
        setTimeout(() => {
            loadBtn.innerText = '📁 Load';
            loadBtn.classList.remove('active');
        }, 1500);

    } catch (error) {
        console.error('Failed to load game:', error);
        loadBtn.innerText = '❌ Error';
        setTimeout(() => {
            loadBtn.innerText = '📁 Load';
        }, 1500);
    }
}

// Auto-save every 30 seconds
setInterval(() => {
    if (lives > 0) {
        saveGame();
    }
}, 30000);

saveBtn.addEventListener('click', saveGame);
loadBtn.addEventListener('click', loadGame);

restartBtn.addEventListener('click', () => {
    location.reload();
});

function spawnWave() {
    let enemiesToSpawn = 5 + (wave * 2);
    let spawned = 0;

    const interval = setInterval(() => {
        enemies.push(new Enemy(wave));
        spawned++;

        if (spawned >= enemiesToSpawn) {
            clearInterval(interval);
            waitForWaveEnd();
        }
    }, 1000);
}

function waitForWaveEnd() {
    const checkInterval = setInterval(() => {
        const aliveEnemies = enemies.filter(e => !e.isDead && e.health > 0);

        if (aliveEnemies.length === 0) {
            clearInterval(checkInterval);
            waveComplete();
        }

        if (lives <= 0) {
            clearInterval(checkInterval);
        }
    }, 500);
}

function waveComplete() {
    if (lives <= 0) return;
    isWaveRunning = false;
    wave++;
    money += 100;
    updateStats();
    startWaveBtn.disabled = false;
    startWaveBtn.classList.remove('disabled');
    startWaveBtn.innerText = "START WAVE " + wave;
}

function onEnemyKilled(enemy) {
    if (!enemy || enemy.isDead) return;
    enemy.isDead = true;

    // Progressive economy system
    const baseMin = 10;
    const baseMax = 20;
    const randomMoney = Math.floor(Math.random() * (baseMax - baseMin + 1)) + baseMin;

    const waveMultiplier = 1 + (wave * 0.10);
    const finalMoney = Math.floor(randomMoney * waveMultiplier);

    money += finalMoney;
    showMoneyPopup(enemy.x, enemy.y, finalMoney);
    updateStats();
}

function updateStats() {
    moneyDisplay.innerText = money;
    livesDisplay.innerText = lives;

    // Show wave number with earnings multiplier
    const waveMultiplier = 1 + (wave * 0.10);
    const multiplierPercent = Math.round((waveMultiplier - 1) * 100);
    waveDisplay.innerText = wave + (multiplierPercent > 0 ? ` (+${multiplierPercent}%)` : '');

    updateUpgradeUI();
    // updateTowerButtons(); // Call this here or where money changes
}

function gameOver() {
    isWaveRunning = false;
    gameOverOverlay.classList.remove('hidden');
}

function drawMap() {
    if (!assets.tileset) {
        ctx.fillStyle = '#2d5a27';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        return;
    }

    // Disable smoothing for crisp pixel art
    ctx.imageSmoothingEnabled = false;

    // The tileset image is likely a large generated block (e.g. 1024px)
    // Instead of sampling 1/3 of the giant image (which looks like a mini-map),
    // we sample a fixed "source tile" size from the center of each of the 9 quadrants.
    const SRC_TILE_SIZE = 64;
    const quadW = assets.tileset.width / 3;
    const quadH = assets.tileset.height / 3;

    for (let r = 0; r < 15; r++) {
        for (let c = 0; c < 20; c++) {
            const tile = tileMap[r][c];
            let qx = 1, qy = 1; // 3x3 Quadrant (col, row)

            switch (tile) {
                case TILES.GRASS: qx = 1; qy = 1; break;
                case TILES.PATH_H: qx = 1; qy = 0; break;
                case TILES.PATH_V: qx = 0; qy = 1; break;
                case TILES.CORNER_TL: qx = 0; qy = 0; break;
                case TILES.CORNER_TR: qx = 2; qy = 0; break;
                case TILES.CORNER_BL: qx = 0; qy = 2; break;
                case TILES.CORNER_BR: qx = 2; qy = 2; break;
                case TILES.DECO: qx = 1; qy = 1; break;
                default: qx = 1; qy = 1;
            }

            // Calculate exact pixel position for the center of that quadrant
            const sx = qx * quadW + (quadW - SRC_TILE_SIZE) / 2;
            const sy = qy * quadH + (quadH - SRC_TILE_SIZE) / 2;

            ctx.drawImage(
                assets.tileset,
                sx, sy, SRC_TILE_SIZE, SRC_TILE_SIZE,
                c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, TILE_SIZE
            );
        }
    }
}

function drawPath() {
    drawMap();
}

function loop() {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    frames++;

    ctx.save();
    if (screenShake > 0) {
        ctx.translate((Math.random() - 0.5) * screenShake, (Math.random() - 0.5) * screenShake);
        screenShake *= 0.9;
        if (screenShake < 0.1) screenShake = 0;
    }

    drawPath();

    towers.forEach(tower => {
        tower.update();
        tower.draw();
    });

    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        if (!enemy.isDead) {
            enemy.update();
            enemy.draw();
        } else {
            spawnExplosion(enemy.x, enemy.y, '#4a7c4a', 15);
            enemies.splice(i, 1);
        }
    }

    for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.update();
        p.draw();

        if (p.hit) {
            projectiles.splice(i, 1);
        }
    }

    // Update and draw particles
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.update();
        p.draw();
        if (p.life <= 0) particles.splice(i, 1);
    }

    // Update and draw money popups
    for (let i = moneyPopups.length - 1; i >= 0; i--) {
        const popup = moneyPopups[i];
        popup.update();
        popup.draw();

        if (popup.life <= 0) {
            moneyPopups.splice(i, 1);
        }
    }

    // Vignette Effect
    const v = ctx.createRadialGradient(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, 100, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, CANVAS_WIDTH);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,0.3)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.restore();

    // Auto-start next wave
    if (autoStart && !isWaveRunning && enemies.length === 0 && lives > 0) {
        // Small delay before auto-starting (1 second)
        if (!window.autoStartTimer) {
            window.autoStartTimer = frames;
        } else if (frames - window.autoStartTimer > 60) {
            isWaveRunning = true;
            startWaveBtn.disabled = true;
            startWaveBtn.classList.add('disabled');
            startWaveBtn.innerText = "WAVE IN PROGRESS";
            spawnWave();
            window.autoStartTimer = null;
        }
    } else if (!autoStart || isWaveRunning || enemies.length > 0) {
        window.autoStartTimer = null;
    }

    requestAnimationFrame(loop);
}

// Initialize game
updateStats();
updateTowerButtons();

// Pre-select the basic tower so players can immediately place defenses
const basicTowerBtn = document.querySelector('.tower-btn[data-type="basic"]');
if (basicTowerBtn) {
    basicTowerBtn.classList.add('selected');
    activeTowerType = 'basic';
}

// Start game loop
loop();
