// === UI & TOAST ===
function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('active');
    setTimeout(() => { toast.classList.remove('active'); }, 3000);
}

// === PANELS & MENU ===
function initPanelController() {
    const overlay = document.getElementById('overlay');
    const overlayBg = document.getElementById('overlay-bg');
    const navButtons = document.querySelectorAll('.nav-btn');
    const panels = document.querySelectorAll('.panel');
    const closeButtons = document.querySelectorAll('[data-close]');

    function openPanel(panelId) {
        panels.forEach((p) => p.classList.remove('active'));
        const targetPanel = document.getElementById(`panel-${panelId}`);
        if (targetPanel) {
            overlay.classList.add('active');
            targetPanel.classList.add('active');
            
            if (panelId === 'kitchen') renderKitchenPanel();
            if (panelId === 'play') {
                document.getElementById('play-hub-menu').style.display = 'grid';
                document.getElementById('game-catcher-area').style.display = 'none';
                document.getElementById('game-flappy-area').style.display = 'none';
                document.getElementById('game-simon-area').style.display = 'none';
                document.getElementById('game-mandala-area').style.display = 'none';
                document.getElementById('back-to-hub-btn').style.display = 'none';
                document.getElementById('play-panel-title').textContent = '🎮 Jugar con Yogui';
                if (gameActive) stopMinigame();
                if (flappyActive) stopFlappyGame();
                if (simonActive) stopSimonGame();
            }
            if (panelId === 'shop') {
                const tabBtns = document.querySelectorAll('.tab-btn');
                tabBtns.forEach((b) => b.classList.remove('active'));
                const foodTab = document.querySelector('[data-tab="shop-food"]');
                if (foodTab) foodTab.classList.add('active');
                const shopFood = document.getElementById('shop-food');
                if (shopFood) shopFood.style.display = 'grid';
                renderShopPanel();
            }
            if (panelId === 'achievements') {
                const tabBtns = document.getElementById('panel-achievements').querySelectorAll('.tab-btn');
                tabBtns.forEach((b) => b.classList.remove('active'));
                const questsTab = document.querySelector('[data-tab="tab-quests"]');
                if (questsTab) questsTab.classList.add('active');
                document.getElementById('tab-quests').style.display = 'block';
                document.getElementById('tab-achievements').style.display = 'none';
                renderQuestsPanel();
                renderAchievementsPanel();
            }
        }
    }

    function closeAllPanels() {
        overlay.classList.remove('active');
        panels.forEach((p) => p.classList.remove('active'));
        if (gameActive) stopMinigame();
        if (flappyActive) stopFlappyGame();
        if (simonActive) stopSimonGame();
    }

    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const panelId = btn.getAttribute('data-panel');
            openPanel(panelId);
        });
    });

    closeButtons.forEach(btn => btn.addEventListener('click', closeAllPanels));
    overlayBg.addEventListener('click', closeAllPanels);

    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(tabBtn => {
        tabBtn.addEventListener('click', () => {
            const parentPanel = tabBtn.closest('.panel');
            const siblingBtns = parentPanel.querySelectorAll('.tab-btn');
            siblingBtns.forEach((b) => b.classList.remove('active'));
            tabBtn.classList.add('active');
            
            const tabTarget = tabBtn.getAttribute('data-tab');
            if (tabTarget === 'shop-food') {
                document.getElementById('shop-food').style.display = 'grid';
            } else if (tabTarget === 'tab-quests' || tabTarget === 'tab-achievements') {
                document.getElementById('tab-quests').style.display = tabTarget === 'tab-quests' ? 'block' : 'none';
                document.getElementById('tab-achievements').style.display = tabTarget === 'tab-achievements' ? 'block' : 'none';
                if (tabTarget === 'tab-quests') renderQuestsPanel();
                if (tabTarget === 'tab-achievements') renderAchievementsPanel();
            }
        });
    });
}

function initGameHubController() {
    const playCards = document.querySelectorAll('.play-card');
    const backBtn = document.getElementById('back-to-hub-btn');
    const hubMenu = document.getElementById('play-hub-menu');
    const title = document.getElementById('play-panel-title');

    function showHub() {
        hubMenu.style.display = 'grid';
        document.getElementById('game-catcher-area').style.display = 'none';
        document.getElementById('game-flappy-area').style.display = 'none';
        document.getElementById('game-simon-area').style.display = 'none';
        document.getElementById('game-mandala-area').style.display = 'none';
        backBtn.style.display = 'none';
        title.textContent = '🎮 Jugar con Yogui';

        if (gameActive) stopMinigame();
        if (flappyActive) stopFlappyGame();
        if (simonActive) stopSimonGame();
    }

    playCards.forEach(card => {
        card.addEventListener('click', () => {
            const game = card.getAttribute('data-game');
            hubMenu.style.display = 'none';
            backBtn.style.display = 'block';

            if (game === 'catcher') {
                document.getElementById('game-catcher-area').style.display = 'block';
                title.textContent = '🍉 Atrapa la Merienda';
            } else if (game === 'flappy') {
                document.getElementById('game-flappy-area').style.display = 'block';
                title.textContent = '🐦 Flappy Bird';
                initFlappyCanvas();
            } else if (game === 'simon') {
                document.getElementById('game-simon-area').style.display = 'block';
                title.textContent = '🟢 Simón Dice';
                initSimonGame();
            } else if (game === 'mandala') {
                document.getElementById('game-mandala-area').style.display = 'block';
                title.textContent = '🎨 Mandala para Colorear';
                initMandalaCanvas();
            }
        });
    });

    if (backBtn) backBtn.addEventListener('click', showHub);
}

// === STATUS BARS ===
function clamp(value) { return Math.max(0, Math.min(value, 100)); }

function updateStatusBars() {
    const setWidth = (id, val) => {
        const fill = document.getElementById(id);
        if (fill) fill.style.width = `${clamp(val)}%`;
    };
    
    setWidth('bar-hunger', state.status.hunger);
    setWidth('bar-fun', state.status.fun);
    setWidth('bar-energy', state.status.energy);
    setWidth('bar-affection', state.status.affection);

    if (state.status.hunger >= 100 && state.status.fun >= 100 && state.status.energy >= 100 && state.status.affection >= 100) {
        if (!state.achievements.allStats100) unlockAchievement('allStats100');
    }

    const coinCount = document.getElementById('coin-count');
    if (coinCount) coinCount.textContent = state.coins;

    renderQuestState();
    saveState();
}

function updateStatus(key, amount) {
    state.status[key] = clamp(state.status[key] + amount);
    if (key === 'affection' && amount > 0) trackQuestProgress('affection');
    updateStatusBars();
    updateYoguiSprite();
}

function degradeStatuses() {
    updateStatus('hunger', -1);
    updateStatus('fun', -2);
    updateStatus('energy', -1);
    updateStatus('affection', -1);
    refreshDialogue();
}

function refreshDialogue() {
    const currentMood = getMood();
    if (currentMood === 'sleepy') {
        const dialogueText = document.getElementById('dialogue-text');
        if (dialogueText) dialogueText.textContent = 'Zzz... 😴';
        return;
    }
    if (tempExpressionOverride) return;

    const now = new Date();
    fetch(`/api/dialogue?mood=${currentMood}&hour=${now.getHours()}`)
        .then((res) => res.json())
        .then((payload) => {
            const dialogueText = document.getElementById('dialogue-text');
            if (dialogueText) {
                dialogueText.style.opacity = 0;
                setTimeout(() => {
                    dialogueText.textContent = payload.dialogue;
                    dialogueText.style.opacity = 1;
                }, 150);
            }
        })
        .catch(() => {
            const dialogueText = document.getElementById('dialogue-text');
            if (dialogueText) dialogueText.textContent = '¡Qué alegre estar contigo hoy, Mai! 🧸';
        });
}

// === SHOP & KITCHEN ===
function getInventoryCounts(type = null) {
    return state.itemsOwned.reduce((counts, id) => {
        const item = gameItems.find((entry) => entry.id === id);
        if (!item || (type && item.type !== type)) return counts;
        counts[id] = (counts[id] || 0) + 1;
        return counts;
    }, {});
}

function renderShopPanel() {
    const foodList = document.getElementById('shop-food');
    if (!foodList) return;
    foodList.innerHTML = '';
    const inventoryCounts = getInventoryCounts('food');

    gameItems.forEach((item) => {
        if (item.type === 'food') {
            const card = document.createElement('div');
            card.className = 'item-card';
            const canAfford = state.coins >= item.cost;
            const ownedCount = inventoryCounts[item.id] || 0;
            card.innerHTML = `
                <img src="/static/${item.sprite}" class="item-sprite" alt="${item.name}">
                <div class="item-info">
                    <h4>${item.name}</h4>
                    <p>${item.description}</p>
                    <div class="item-meta">
                        <span class="item-price">${item.cost} Yogui-Coins</span>
                        <span class="item-count">Tienes ${ownedCount}</span>
                    </div>
                </div>
                <button class="btn-action" ${!canAfford ? 'disabled' : ''}>Comprar</button>
            `;
            card.querySelector('button').addEventListener('click', () => buyItem(item.id));
            foodList.appendChild(card);
        }
    });
}

function buyItem(itemId) {
    const item = gameItems.find(itm => itm.id === itemId);
    if (!item || state.coins < item.cost) return;

    fetch('/api/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId })
    })
    .then(res => res.json())
    .then(data => {
        if (!data.success) { showToast('¡Error de compra!'); return; }
        state.coins -= item.cost;
        state.itemsOwned.push(item.id);
        if (!state.achievements.buyItem) unlockAchievement('buyItem');
        saveState();
        updateStatusBars();
        renderShopPanel();
        showToast(`Compraste ${item.name} 🛍️`);
    })
    .catch(() => showToast('Error al procesar la compra.'));
}

function renderKitchenPanel() {
    const container = document.getElementById('kitchen-body');
    if (!container) return;
    container.innerHTML = '';

    const ownedFood = getInventoryCounts('food');
    const ownedFoodIds = Object.keys(ownedFood);

    if (ownedFoodIds.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p style="margin-bottom:12px;">No tienes comida en tu despensa. Visita la tienda de Yogui.</p>
                <button class="btn-action" onclick="document.getElementById('nav-shop').click()">Ir a la Tienda</button>
            </div>
        `;
        return;
    }

    ownedFoodIds.forEach(id => {
        const item = gameItems.find(itm => itm.id === id);
        if (!item) return;

        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
            <img src="/static/${item.sprite}" class="item-sprite" alt="${item.name}">
            <div class="item-info">
                <h4>${item.name}</h4>
                <p>${item.description}</p>
                <div class="item-count">Cantidad: ${ownedFood[id]}</div>
            </div>
            <div class="item-actions">
                <button class="btn-action btn-feed">Alimentar</button>
                <button class="btn-action btn-gift">Regalar (+5)</button>
            </div>
        `;
        const buttons = card.querySelectorAll('button');
        buttons[0].addEventListener('click', () => {
            const idx = state.itemsOwned.indexOf(id);
            if (idx > -1) state.itemsOwned.splice(idx, 1);
            updateStatus('hunger', 25);
            updateStatus('affection', 8);
            updateStatus('energy', 10);
            showToast(`Alimentaste a Yogui con ${item.name} 🧸 Yum!`);
            refreshDialogue();
            renderKitchenPanel();
        });
        buttons[1].addEventListener('click', () => {
            const idx = state.itemsOwned.indexOf(id);
            if (idx > -1) state.itemsOwned.splice(idx, 1);
            state.coins += 5;
            saveState();
            updateStatusBars();
            showToast(`Regalaste un snack. Obtienes 5 monedas.`);
            renderKitchenPanel();
        });
        container.appendChild(card);
    });
}

function canClaimReward() {
    if (!state.lastClaimDate) return true;
    const today = new Date().toISOString().slice(0, 10);
    return state.lastClaimDate !== today;
}

function claimDailyReward() {
    if (!canClaimReward()) {
        showToast('Ya reclamaste tu recompensa diaria de hoy. Vuelve mañana, Mai ❤️');
        return;
    }
    fetch('/api/reward')
        .then(res => res.json())
        .then(data => {
            state.coins += data.coins;
            state.lastClaimDate = new Date().toISOString().slice(0, 10);
            state.dayCount += 1;
            updateStatus('affection', 10);
            showToast(`¡Recibiste +${data.coins} monedas! 🎁`);
            refreshDialogue();
            updateStatusBars();
        })
        .catch(() => showToast('No se pudo conectar con el servidor.'));
}

// === ACHIEVEMENTS & QUESTS ===
const ACHIEVEMENTS_DATA = {
    firstGame: { title: "¡Primer Vuelo!", description: "Completa una partida de minijuego.", badge: "🏆" },
    lightOut: { title: "A Dormir, Oso", description: "Apaga la luz de la habitación (Legado).", badge: "💤" },
    allStats100: { title: "Perfectamente Cuidado", description: "Logra que todas las estadísticas lleguen al 100%.", badge: "💜" },
    buyItem: { title: "Cliente de Honor", description: "Compra cualquier artículo en la tienda.", badge: "🛍️" },
    mandalaSaved: { title: "Artista Nacional", description: "Colorea y guarda un diseño del Mandala.", badge: "🎨" }
};

function renderAchievementsPanel() {
    const container = document.getElementById('achievements-body');
    if (!container) return;
    container.innerHTML = '';
    Object.keys(ACHIEVEMENTS_DATA).forEach(key => {
        const item = ACHIEVEMENTS_DATA[key];
        const unlocked = state.achievements && state.achievements[key] === true;
        const card = document.createElement('div');
        card.className = `achievement-card ${unlocked ? 'unlocked' : ''}`;
        card.innerHTML = `
            <div class="achievement-badge">${item.badge}</div>
            <div class="achievement-details">
                <h4>${item.title}</h4>
                <p>${item.description}</p>
            </div>
            <div class="achievement-status">${unlocked ? 'Completado' : 'Bloqueado'}</div>
        `;
        container.appendChild(card);
    });
}

function unlockAchievement(key) {
    if (!state.achievements || state.achievements[key] === true) return;
    state.achievements[key] = true;
    state.coins += 25;
    saveState();
    updateStatusBars();
    showToast(`🏆 ¡Logro Desbloqueado: ${ACHIEVEMENTS_DATA[key].title}! +25 🪙`);
}

function renderQuestsPanel() {
    const container = document.getElementById('quests-body');
    if (!container) return;
    container.innerHTML = '';
    if (!currentQuest) {
        container.innerHTML = '<p>No hay misiones disponibles por hoy.</p>';
        return;
    }
    const card = document.createElement('div');
    card.className = 'quest-card';
    let currentVal = 0, targetVal = 1;
    if (currentQuest.id === 'catch-snacks') { currentVal = gameScore; targetVal = 8; }
    else if (currentQuest.id === 'love-note') { currentVal = state.questProgress; targetVal = 2; }
    const pct = Math.min(100, Math.floor((currentVal / targetVal) * 100));
    card.innerHTML = `
        <h4>${currentQuest.title}</h4>
        <p>${currentQuest.description}</p>
        <div class="quest-prog-lbl"><span>Progreso</span><span>${currentVal}/${targetVal} (${pct}%)</span></div>
        <div class="stat-rail" style="margin-bottom:12px; height:12px;"><div class="stat-fill" style="width:${pct}%; background:#10b981;"></div></div>
        <div style="font-weight:800; color:#ea580c; font-size:0.9rem;">Recompensa: ${currentQuest.reward} Yogui-Coins 🪙</div>
    `;
    container.appendChild(card);
}

function renderQuestState() {
    if (!currentQuest || state.questCompleted) return;
    if (currentQuest.id === 'catch-snacks' && gameScore >= 8) completeQuest();
}

function trackQuestProgress(type, extra = null) {
    if (!currentQuest || state.questCompleted) return;
    if (currentQuest.id === 'catch-snacks' && type === 'score' && gameScore >= 8) completeQuest();
    else if (currentQuest.id === 'love-note' && type === 'affection') {
        state.questProgress += 1;
        if (state.questProgress >= 2) completeQuest();
    }
}

function completeQuest() {
    if (!currentQuest || state.questCompleted) return;
    state.questCompleted = true;
    state.coins += currentQuest.reward;
    saveState();
    updateStatusBars();
    showToast(`¡Misión completada! +${currentQuest.reward} 🪙`);
}

// === PARTICLES & BACKGROUND ===
let canvas = null, ctx = null, particles = [], animFrameId = null;
let lastParticleTime = 0;

function getTimePhase(hour) {
    if (hour >= 6 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 18) return 'day';
    if (hour >= 18 && hour < 21) return 'evening';
    return 'night';
}

function updateTimeSystem() {
    const now = new Date();
    const hrs = String(now.getHours()).padStart(2, '0');
    const mins = String(now.getMinutes()).padStart(2, '0');
    const timeHud = document.getElementById('hud-time');
    if (timeHud) timeHud.textContent = `${hrs}:${mins}`;
    const phase = getTimePhase(now.getHours());
    document.body.className = `theme-${phase}`;
    initOrUpdateParticles(phase);
}

function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

function initOrUpdateParticles(phase) {
    particles = [];
    const maxParticles = phase === 'night' ? 60 : 40;
    for (let i = 0; i < maxParticles; i++) {
        particles.push({
            x: Math.random() * canvas.width, y: Math.random() * canvas.height,
            size: Math.random() * 3 + 1, speedY: -(Math.random() * 0.8 + 0.2), speedX: (Math.random() * 0.4 - 0.2),
            alpha: Math.random() * 0.5 + 0.3, color: getParticleColor(phase)
        });
    }
}

function getParticleColor(phase) {
    if (phase === 'morning') return '255, 204, 213';
    if (phase === 'day') return '253, 224, 71';
    if (phase === 'evening') return '251, 146, 60';
    return '255, 255, 255';
}

function updateParticles(timestamp) {
    if (!canvas || !ctx) return;
    if (timestamp - lastParticleTime < 50) { // Limit to ~20 fps
        animFrameId = requestAnimationFrame(updateParticles);
        return;
    }
    lastParticleTime = timestamp;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const phase = getTimePhase(new Date().getHours());
    particles.forEach(p => {
        if (phase === 'night') {
            p.alpha += (Math.random() * 0.06 - 0.03);
            p.alpha = Math.max(0.1, Math.min(0.9, p.alpha));
        } else {
            p.y += p.speedY; p.x += p.speedX;
            if (p.y < 0) { p.y = canvas.height; p.x = Math.random() * canvas.width; }
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.fill();
    });
    animFrameId = requestAnimationFrame(updateParticles);
}
