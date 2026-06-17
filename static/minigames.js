// MINIGAMES VARIABLES
let gameTimer = null;
let gameScore = 0;
let gameActive = false;

let flappyActive = false;
let flappyCanvas = null;
let flappyCtx = null;
let flappyFrameId = null;
let flappyBird = null;
let flappyPipes = [];
let flappyScore = 0;

let simonActive = false;
let simonSequence = [];
let simonUserSequence = [];
let simonRound = 0;
let simonPlayingSequence = false;

let mandalaCanvas = null;
let mandalaCtx = null;
let mandalaActiveColor = '#ff4757';

const GAME_SNACKS = [
    '/static/img/Comida/snack_cookie.svg',
    '/static/img/Comida/snack_donut.svg',
    '/static/img/Comida/snack_dumpling.svg',
    '/static/img/Comida/snack_pizza.svg',
    '/static/img/Comida/snack_lollipop.svg'
];

const SIMON_COLORS = ['green', 'red', 'yellow', 'blue'];

// === CATCHER ===
function spawnSnack() {
    const arena = document.getElementById('game-arena');
    if (!arena || !gameActive) return;
    arena.innerHTML = '';

    const target = document.createElement('button');
    target.className = 'game-target';
    
    const randomSnack = GAME_SNACKS[Math.floor(Math.random() * GAME_SNACKS.length)];
    target.innerHTML = `<img src="${randomSnack}" alt="snack">`;

    target.style.top = `${Math.random() * 75 + 5}%`;
    target.style.left = `${Math.random() * 80 + 5}%`;

    target.addEventListener('click', () => {
        if (!gameActive) return;
        gameScore += 1;
        state.coins += 1;
        updateStatus('fun', 6);
        updateStatus('energy', -2);
        updateStatusBars();
        showToast('+1 Moneda 🪙');
        trackQuestProgress('score');
        spawnSnack();
    });

    arena.appendChild(target);
}

function startMinigame() {
    if (gameActive) return;
    if (state.status.energy < 20) {
        showToast("¡Yogui no tiene energía para jugar! Déjalo descansar ⚡");
        return;
    }
    gameActive = true;
    gameScore = 0;
    
    document.getElementById('start-game-btn').style.display = 'none';
    document.getElementById('game-arena').style.display = 'block';
    
    const info = document.getElementById('game-info-txt');
    info.textContent = `Atrapado: ${gameScore} | Tiempo: ${GAME_DURATION}s`;

    spawnSnack();

    let timeLeft = GAME_DURATION;
    gameTimer = setInterval(() => {
        timeLeft -= 1;
        info.textContent = `Atrapado: ${gameScore} | Tiempo: ${timeLeft}s`;

        if (timeLeft <= 0) {
            stopMinigame();
        }
    }, 1000);
}

function stopMinigame() {
    clearInterval(gameTimer);
    gameActive = false;
    
    const arena = document.getElementById('game-arena');
    if (arena) {
        arena.style.display = 'none';
        arena.innerHTML = '';
    }

    const startBtn = document.getElementById('start-game-btn');
    if (startBtn) startBtn.style.display = 'block';

    const info = document.getElementById('game-info-txt');
    if (info) info.textContent = `¡Juego terminado! Puntos: ${gameScore} 🎮`;

    const result = document.getElementById('game-result');
    if (result) {
        const bonus = Math.floor(gameScore * 0.5);
        state.coins += bonus;
        saveState();
        updateStatusBars();
        result.textContent = `¡Felicidades! Ganaste un bonus de +${bonus} monedas.`;
        setTimeout(() => { result.textContent = ''; }, 4000);
    }
}

// === FLAPPY ===
function initFlappyCanvas() {
    flappyCanvas = document.getElementById('flappy-canvas');
    if (!flappyCanvas) return;
    flappyCtx = flappyCanvas.getContext('2d');
    
    flappyBird = { x: 60, y: flappyCanvas.height / 2, radius: 14, velocity: 0, gravity: 0.4, jump: -5.5 };
    flappyPipes = [];
    flappyScore = 0;
    flappyActive = false;

    document.getElementById('start-flappy-btn').style.display = 'block';
    document.getElementById('flappy-result').textContent = '';
    drawFlappyState();
}

function startFlappyGame() {
    if (flappyActive) return;
    if (state.status.energy < 15) {
        showToast("¡Yogui no tiene energía para volar! Déjalo descansar ⚡");
        return;
    }
    flappyActive = true;
    flappyScore = 0;
    flappyPipes = [];
    
    document.getElementById('start-flappy-btn').style.display = 'none';
    const info = document.getElementById('flappy-info-txt');
    info.textContent = `Puntos: ${flappyScore}`;

    flappyCanvas.removeEventListener('click', flappyJump);
    flappyCanvas.addEventListener('click', flappyJump);
    flappyCanvas.removeEventListener('touchstart', flappyJump);
    flappyCanvas.addEventListener('touchstart', flappyJump);

    flappyLoop();
}

function flappyJump(e) {
    if (e) e.preventDefault();
    if (!flappyActive) return;
    flappyBird.velocity = flappyBird.jump;
}

function flappyLoop() {
    if (!flappyActive) return;

    flappyBird.velocity += flappyBird.gravity;
    flappyBird.y += flappyBird.velocity;

    if (flappyPipes.length === 0 || flappyPipes[flappyPipes.length - 1].x < flappyCanvas.width - 150) {
        const gapHeight = 90;
        const minHeight = 35;
        const maxHeight = flappyCanvas.height - gapHeight - minHeight;
        const topHeight = Math.floor(Math.random() * (maxHeight - minHeight)) + minHeight;
        
        flappyPipes.push({ x: flappyCanvas.width, topHeight, bottomY: topHeight + gapHeight, width: 40, speed: 2, passed: false });
    }

    for (let i = flappyPipes.length - 1; i >= 0; i--) {
        const pipe = flappyPipes[i];
        pipe.x -= pipe.speed;

        if (!pipe.passed && pipe.x + pipe.width < flappyBird.x) {
            pipe.passed = true;
            flappyScore++;
            document.getElementById('flappy-info-txt').textContent = `Puntos: ${flappyScore}`;
        }

        if (
            flappyBird.x + flappyBird.radius > pipe.x &&
            flappyBird.x - flappyBird.radius < pipe.x + pipe.width &&
            (flappyBird.y - flappyBird.radius < pipe.topHeight || flappyBird.y + flappyBird.radius > pipe.bottomY)
        ) {
            gameOverFlappy();
            return;
        }

        if (pipe.x + pipe.width < 0) flappyPipes.splice(i, 1);
    }

    if (flappyBird.y + flappyBird.radius > flappyCanvas.height || flappyBird.y - flappyBird.radius < 0) {
        gameOverFlappy();
        return;
    }

    drawFlappyState();
    flappyFrameId = requestAnimationFrame(flappyLoop);
}

function drawFlappyState() {
    // Sky
    flappyCtx.fillStyle = '#70c5ce';
    flappyCtx.fillRect(0, 0, flappyCanvas.width, flappyCanvas.height);

    // Pixel Clouds
    flappyCtx.fillStyle = 'rgba(255,255,255,0.7)';
    flappyCtx.fillRect(80, 40, 60, 20);
    flappyCtx.fillRect(100, 30, 40, 40);
    flappyCtx.fillRect(120, 50, 40, 20);

    // Pipes (Pixel Art style)
    flappyPipes.forEach(pipe => {
        // Main pipe body
        flappyCtx.fillStyle = '#2ecc71';
        flappyCtx.fillRect(pipe.x, 0, pipe.width, pipe.topHeight);
        flappyCtx.fillRect(pipe.x, pipe.bottomY, pipe.width, flappyCanvas.height - pipe.bottomY);
        
        // Borders
        flappyCtx.fillStyle = '#000000';
        // Top pipe border
        flappyCtx.fillRect(pipe.x - 2, 0, 4, pipe.topHeight); // Left line
        flappyCtx.fillRect(pipe.x + pipe.width - 2, 0, 4, pipe.topHeight); // Right line
        flappyCtx.fillRect(pipe.x - 4, pipe.topHeight - 15, pipe.width + 8, 15); // Top Pipe cap black
        
        // Pipe Cap Inner Green
        flappyCtx.fillStyle = '#27ae60';
        flappyCtx.fillRect(pipe.x - 2, pipe.topHeight - 13, pipe.width + 4, 11);

        // Bottom pipe border
        flappyCtx.fillStyle = '#000000';
        flappyCtx.fillRect(pipe.x - 2, pipe.bottomY, 4, flappyCanvas.height - pipe.bottomY);
        flappyCtx.fillRect(pipe.x + pipe.width - 2, pipe.bottomY, 4, flappyCanvas.height - pipe.bottomY);
        flappyCtx.fillRect(pipe.x - 4, pipe.bottomY, pipe.width + 8, 15); // Bottom Pipe cap black
        
        // Bottom Pipe Cap Inner Green
        flappyCtx.fillStyle = '#27ae60';
        flappyCtx.fillRect(pipe.x - 2, pipe.bottomY + 2, pipe.width + 4, 11);
    });

    // 8-bit Bird (Square style)
    const birdSize = 20; // 20x20 pixel block
    const bx = flappyBird.x - birdSize / 2;
    const by = flappyBird.y - birdSize / 2;

    // Bird Border
    flappyCtx.fillStyle = '#000000';
    flappyCtx.fillRect(bx - 2, by - 2, birdSize + 4, birdSize + 4);

    // Bird Body
    flappyCtx.fillStyle = '#f1c40f';
    flappyCtx.fillRect(bx, by, birdSize, birdSize);

    // Bird Eye
    flappyCtx.fillStyle = '#ffffff';
    flappyCtx.fillRect(bx + 10, by + 4, 6, 6);
    flappyCtx.fillStyle = '#000000';
    flappyCtx.fillRect(bx + 12, by + 6, 4, 4);

    // Bird Wing
    flappyCtx.fillStyle = '#ffffff';
    flappyCtx.fillRect(bx - 6, by + 8, 10, 6);
    flappyCtx.fillStyle = '#000000';
    flappyCtx.fillRect(bx - 8, by + 6, 14, 10);
    flappyCtx.fillStyle = '#ffffff';
    flappyCtx.fillRect(bx - 6, by + 8, 10, 6);
    
    // Beak
    flappyCtx.fillStyle = '#000000';
    flappyCtx.fillRect(bx + 16, by + 12, 10, 6);
    flappyCtx.fillStyle = '#e67e22';
    flappyCtx.fillRect(bx + 18, by + 14, 8, 4);
}

function gameOverFlappy() {
    flappyActive = false;
    cancelAnimationFrame(flappyFrameId);
    document.getElementById('start-flappy-btn').style.display = 'block';
    const bonus = flappyScore * 2;
    state.coins += bonus;
    updateStatus('fun', 15);
    updateStatus('energy', -10);
    if (!state.achievements.firstGame) unlockAchievement('firstGame');
    saveState();
    updateStatusBars();
    const result = document.getElementById('flappy-result');
    result.textContent = `¡Fin de la partida! Puntos: ${flappyScore} | Bonus: +${bonus} 🪙`;
    setTimeout(() => { result.textContent = ''; }, 5000);
}

function stopFlappyGame() {
    flappyActive = false;
    cancelAnimationFrame(flappyFrameId);
    const startBtn = document.getElementById('start-flappy-btn');
    if (startBtn) startBtn.style.display = 'block';
}

// === SIMON ===
function initSimonGame() {
    simonSequence = [];
    simonUserSequence = [];
    simonRound = 0;
    simonActive = false;
    simonPlayingSequence = false;
    document.getElementById('simon-log-dots').innerHTML = '';
    document.getElementById('simon-result').textContent = 'Presiona Jugar para iniciar.';
    document.getElementById('start-simon-btn').style.display = 'block';
    disableSimonButtons();
}

function disableSimonButtons() {
    SIMON_COLORS.forEach(color => {
        const btn = document.getElementById(`simon-${color}`);
        if (btn) btn.disabled = true;
    });
}

function enableSimonButtons() {
    SIMON_COLORS.forEach(color => {
        const btn = document.getElementById(`simon-${color}`);
        if (btn) btn.disabled = false;
    });
}

function startSimonGame() {
    if (simonActive) return;
    if (state.status.energy < 15) {
        showToast("¡Yogui no tiene energía para jugar! Déjalo descansar ⚡");
        return;
    }
    simonActive = true;
    simonRound = 1;
    simonSequence = [];
    document.getElementById('start-simon-btn').style.display = 'none';
    document.getElementById('simon-result').textContent = '¡Presta atención a la secuencia!';
    nextSimonRound();
}

function nextSimonRound() {
    simonUserSequence = [];
    document.getElementById('simon-log-dots').innerHTML = '';
    
    let randomColor = SIMON_COLORS[Math.floor(Math.random() * SIMON_COLORS.length)];
    // Prevent same color 3 times in a row
    if (simonSequence.length >= 2) {
        let prev1 = simonSequence[simonSequence.length - 1];
        let prev2 = simonSequence[simonSequence.length - 2];
        while (randomColor === prev1 && randomColor === prev2) {
            randomColor = SIMON_COLORS[Math.floor(Math.random() * SIMON_COLORS.length)];
        }
    }
    
    simonSequence.push(randomColor);
    playSimonSequence();
}

function playSimonSequence() {
    simonPlayingSequence = true;
    disableSimonButtons();
    let i = 0;
    
    // Increase speed as rounds go up
    let speed = Math.max(300, 800 - (simonRound * 40));
    
    const interval = setInterval(() => {
        flashSimonButton(simonSequence[i]);
        i++;
        if (i >= simonSequence.length) {
            clearInterval(interval);
            setTimeout(() => {
                simonPlayingSequence = false;
                enableSimonButtons();
                document.getElementById('simon-result').textContent = '¡Tu turno!';
            }, speed * 0.8);
        }
    }, speed);
}

function flashSimonButton(color) {
    const btn = document.getElementById(`simon-${color}`);
    if (!btn) return;
    btn.classList.add('active-light');
    setTimeout(() => { btn.classList.remove('active-light'); }, 400);
}

function handleSimonInput(color) {
    if (!simonActive || simonPlayingSequence) return;
    flashSimonButton(color);
    simonUserSequence.push(color);
    addSimonLogDot(color);

    const index = simonUserSequence.length - 1;
    if (simonUserSequence[index] !== simonSequence[index]) {
        gameOverSimon();
        return;
    }
    if (simonUserSequence.length === simonSequence.length) {
        simonRound++;
        document.getElementById('simon-result').textContent = '¡Excelente! Siguiente ronda...';
        disableSimonButtons();
        setTimeout(nextSimonRound, 1200);
    }
}

function addSimonLogDot(color) {
    const logContainer = document.getElementById('simon-log-dots');
    if (!logContainer) return;
    const dot = document.createElement('div');
    dot.className = `simon-dot color-${color}`;
    logContainer.appendChild(dot);
}

function gameOverSimon() {
    simonActive = false;
    disableSimonButtons();
    document.getElementById('start-simon-btn').style.display = 'block';
    const bonus = (simonRound - 1) * 3;
    state.coins += bonus;
    updateStatus('fun', 12);
    updateStatus('energy', -8);
    if (!state.achievements.firstGame) unlockAchievement('firstGame');
    saveState();
    updateStatusBars();
    document.getElementById('simon-result').textContent = `¡Fin! Ronda: ${simonRound - 1} | Bonus: +${bonus} 🪙`;
}

function stopSimonGame() {
    simonActive = false;
    disableSimonButtons();
    const startBtn = document.getElementById('start-simon-btn');
    if (startBtn) startBtn.style.display = 'block';
}

function setupSimonListeners() {
    SIMON_COLORS.forEach(color => {
        const btn = document.getElementById(`simon-${color}`);
        if (btn) btn.addEventListener('click', () => handleSimonInput(color));
    });
    const resetBtn = document.getElementById('reset-simon-btn');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            stopSimonGame();
            initSimonGame();
            showToast("Juego Simón Dice reiniciado.");
        });
    }
}

// === MANDALA ===
function initMandalaCanvas() {
    mandalaCanvas = document.getElementById('mandala-canvas');
    if (!mandalaCanvas) return;
    mandalaCtx = mandalaCanvas.getContext('2d');
    
    const colors = document.querySelectorAll('.palette-color');
    colors.forEach(c => {
        c.removeEventListener('click', selectMandalaColor);
        c.addEventListener('click', selectMandalaColor);
    });

    mandalaCanvas.removeEventListener('click', handleMandalaClick);
    mandalaCanvas.addEventListener('click', handleMandalaClick);
    
    drawMandala();
}

function selectMandalaColor(e) {
    const target = e.currentTarget;
    document.querySelectorAll('.palette-color').forEach(c => c.classList.remove('active'));
    target.classList.add('active');
    mandalaActiveColor = target.getAttribute('data-color');
}

function drawMandala() {
    if (!mandalaCanvas || !mandalaCtx) return;
    const xc = mandalaCanvas.width / 2;
    const yc = mandalaCanvas.height / 2;

    mandalaCtx.clearRect(0, 0, mandalaCanvas.width, mandalaCanvas.height);
    mandalaCtx.fillStyle = '#ffffff';
    mandalaCtx.fillRect(0, 0, mandalaCanvas.width, mandalaCanvas.height);

    const r0 = 25;
    const r1 = 60;
    const r2 = 95;
    const r3 = 130;
    
    // Draw intricate lotus/geometric pattern
    mandalaCtx.lineWidth = 2;
    mandalaCtx.lineJoin = 'round';
    
    // Helper to draw a filled/stroked sector
    const drawSector = (radiusIn, radiusOut, s, total, regionId, isPetal) => {
        const startAngle = s * (Math.PI * 2 / total);
        const endAngle = (s + 1) * (Math.PI * 2 / total);
        const color = state.mandalaColors[regionId] || '#ffffff';
        
        mandalaCtx.fillStyle = color;
        mandalaCtx.beginPath();
        if (isPetal) {
            // Draw pointed petals instead of arcs
            const midAngle = (startAngle + endAngle) / 2;
            mandalaCtx.moveTo(xc + radiusIn * Math.cos(startAngle), yc + radiusIn * Math.sin(startAngle));
            mandalaCtx.lineTo(xc + radiusOut * Math.cos(midAngle), yc + radiusOut * Math.sin(midAngle));
            mandalaCtx.lineTo(xc + radiusIn * Math.cos(endAngle), yc + radiusIn * Math.sin(endAngle));
            mandalaCtx.arc(xc, yc, radiusIn, endAngle, startAngle, true);
        } else {
            mandalaCtx.arc(xc, yc, radiusOut, startAngle, endAngle);
            mandalaCtx.arc(xc, yc, radiusIn, endAngle, startAngle, true);
        }
        mandalaCtx.closePath();
        mandalaCtx.fill();
        mandalaCtx.strokeStyle = '#1e293b';
        mandalaCtx.stroke();
    };

    // Center
    mandalaCtx.fillStyle = state.mandalaColors['centro'] || '#ffffff';
    mandalaCtx.beginPath();
    mandalaCtx.arc(xc, yc, r0, 0, Math.PI * 2);
    mandalaCtx.fill();
    mandalaCtx.stroke();

    // Rings (12 sectors for more complexity)
    const sectors = 12;
    for (let s = 0; s < sectors; s++) {
        drawSector(r0, r1, s, sectors, `anillo1_s${s}`, true);  // Petals
        drawSector(r1, r2, s, sectors, `anillo2_s${s}`, false); // Classic ring
        drawSector(r2, r3, s, sectors, `anillo3_s${s}`, true);  // Outer petals
    }
}

function handleMandalaClick(e) {
    const rect = mandalaCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const xc = mandalaCanvas.width / 2;
    const yc = mandalaCanvas.height / 2;
    const dx = x - xc;
    const dy = y - yc;
    const d = Math.sqrt(dx * dx + dy * dy);

    const r0 = 25; const r1 = 60; const r2 = 95; const r3 = 130;
    if (d > r3) return;

    let theta = Math.atan2(dy, dx);
    if (theta < 0) theta += Math.PI * 2;
    
    // 12 sectors now
    const sector = Math.floor(theta / (Math.PI * 2 / 12));

    let region = '';
    if (d <= r0) region = 'centro';
    else if (d <= r1) region = `anillo1_s${sector}`;
    else if (d <= r2) region = `anillo2_s${sector}`;
    else if (d <= r3) region = `anillo3_s${sector}`;

    if (region) {
        state.mandalaColors[region] = mandalaActiveColor;
        saveState();
        drawMandala();
    }
}

function saveMandala() {
    if (!mandalaCanvas) return;
    const link = document.createElement('a');
    link.download = `mandala_yogui_${Date.now()}.png`;
    link.href = mandalaCanvas.toDataURL('image/png');
    link.click();
    
    if (!state.achievements.mandalaSaved) unlockAchievement('mandalaSaved');
    updateStatus('fun', 10);
    saveState();
    updateStatusBars();
    showToast("¡Mandala guardado con éxito! 🎨 +10 Diversión");
}

function resetMandala() {
    state.mandalaColors = {};
    saveState();
    drawMandala();
    showToast("Mandala limpio.");
}
