/* ==========================================================================
   YOGUI MASCOTA VIRTUAL - SCRIPT REDESIGN
   ========================================================================== */

const STORAGE_KEY = 'yoguiGameDataRedesign';
const GAME_DURATION = 20;

// Default game state
const defaultState = {
    coins: 100,
    lastClaimDate: null,
    itemsOwned: ['arepa'], // Start with one Arepa as a gift
    questId: null,
    questCompleted: false,
    questProgress: 0,
    status: {
        hunger: 80,
        fun: 75,
        energy: 85,
        affection: 90,
    },
    dayCount: 1,
    achievements: {
        firstGame: false,
        lightOut: false,
        allStats100: false,
        buyItem: false,
        mandalaSaved: false
    },
    mandalaColors: {},
    roomLightOff: false
};

let state = loadState();
let gameTimer = null;
let gameScore = 0;
let gameActive = false;
let currentQuest = null;
let gameItems = [];
let tempExpressionOverride = null;

// New Minigames global state variables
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

// Canvas background variables
let canvas = null;
let ctx = null;
let particles = [];
let animFrameId = null;

// 1. STATE PERSISTENCE
function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadState() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) return { ...defaultState };
        const parsed = JSON.parse(saved);
        return {
            ...defaultState,
            ...parsed,
            status: { ...defaultState.status, ...(parsed.status || {}) },
            achievements: { ...defaultState.achievements, ...(parsed.achievements || {}) },
            mandalaColors: parsed.mandalaColors || {}
        };
    } catch (e) {
        return { ...defaultState };
    }
}

// 2. TOAST SYSTEM
function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('active');
    setTimeout(() => {
        toast.classList.remove('active');
    }, 3000);
}

// 3. DYNAMIC YOGUI SVG EXPRESSION GENERATOR (PIXEL ART)
function buildYoguiSVG(expression) {
    let svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="100%" height="100%" shape-rendering="crispEdges">`;

    // Common Base (Happy/Love/Studying/Playful/Normal)
    const renderBaseBear = () => {
        return `
            <!-- Ears -->
            <rect x="4" y="3" width="6" height="6" fill="#e8e8f0"/>
            <rect x="5" y="4" width="4" height="4" fill="#f4f4fc"/>
            <rect x="6" y="5" width="2" height="2" fill="#ffb8cc"/>
            <rect x="22" y="3" width="6" height="6" fill="#e8e8f0"/>
            <rect x="23" y="4" width="4" height="4" fill="#f4f4fc"/>
            <rect x="24" y="5" width="2" height="2" fill="#ffb8cc"/>
            
            <!-- Head -->
            <rect x="5" y="7" width="22" height="18" fill="#f4f4fc"/>
            <rect x="4" y="9" width="24" height="14" fill="#f4f4fc"/>
            <rect x="3" y="11" width="26" height="10" fill="#f4f4fc"/>
            
            <!-- Face shading -->
            <rect x="6" y="8" width="20" height="16" fill="#ffffff"/>
            
            <!-- Body -->
            <rect x="8" y="25" width="16" height="6" fill="#e8e8f0"/>
            <rect x="7" y="26" width="18" height="5" fill="#f0f0fc"/>
            
            <!-- Belly patch -->
            <rect x="11" y="26" width="10" height="4" fill="#ffffff"/>
            
            <!-- Feet -->
            <rect x="4" y="26" width="4" height="4" fill="#e8e8f0"/>
            <rect x="24" y="26" width="4" height="4" fill="#e8e8f0"/>
            
            <!-- Nose -->
            <rect x="14" y="16" width="4" height="2" fill="#2a1a3e"/>
            <rect x="15" y="16" width="2" height="1" fill="#4a3a60"/>
        `;
    };

    if (expression === 'happy' || expression === 'love' || expression === 'normal') {
        svgContent += renderBaseBear();
        svgContent += `
            <!-- Eyes -->
            <rect x="10" y="13" width="3" height="3" fill="#2a1a3e"/>
            <rect x="11" y="13" width="1" height="2" fill="#3a2a50"/>
            <rect x="10" y="13" width="1" height="1" fill="#ffffff"/>
            <rect x="19" y="13" width="3" height="3" fill="#2a1a3e"/>
            <rect x="20" y="13" width="1" height="2" fill="#3a2a50"/>
            <rect x="19" y="13" width="1" height="1" fill="#ffffff"/>
            
            <!-- Cheeks -->
            <rect x="8" y="17" width="4" height="2" fill="#ffc0cb"/>
            <rect x="20" y="17" width="4" height="2" fill="#ffc0cb"/>
            
            <!-- Smile -->
            <rect x="13" y="19" width="2" height="1" fill="#2a1a3e"/>
            <rect x="17" y="19" width="2" height="1" fill="#2a1a3e"/>
            <rect x="14" y="20" width="4" height="1" fill="#2a1a3e"/>
        `;
        if (expression === 'love') {
            svgContent += `
                <!-- Extra Hearts -->
                <rect x="2" y="2" width="2" height="2" fill="#ff4757"/>
                <rect x="26" y="6" width="3" height="3" fill="#ff4757"/>
            `;
        }
    } else if (expression === 'studying') {
        svgContent += renderBaseBear();
        svgContent += `
            <!-- Glasses -->
            <rect x="8" y="12" width="6" height="5" fill="none" stroke="#2a1a3e" stroke-width="1"/>
            <rect x="18" y="12" width="6" height="5" fill="none" stroke="#2a1a3e" stroke-width="1"/>
            <rect x="14" y="14" width="4" height="1" fill="#2a1a3e"/>
            
            <!-- Eyes -->
            <rect x="10" y="13" width="2" height="2" fill="#2a1a3e"/>
            <rect x="20" y="13" width="2" height="2" fill="#2a1a3e"/>
            
            <!-- Straight Mouth -->
            <rect x="14" y="20" width="4" height="1" fill="#2a1a3e"/>
            
            <!-- Book -->
            <rect x="12" y="26" width="8" height="5" fill="#fef08a"/>
            <rect x="15" y="26" width="2" height="5" fill="#ca8a04"/>
        `;
    } else if (expression === 'playful') {
        // Saludando / Waving
        svgContent += renderBaseBear();
        svgContent += `
            <!-- Eyes Happy -->
            <rect x="10" y="13" width="3" height="2" fill="#2a1a3e"/>
            <rect x="19" y="13" width="3" height="2" fill="#2a1a3e"/>
            
            <!-- Smile -->
            <rect x="13" y="19" width="2" height="1" fill="#2a1a3e"/>
            <rect x="17" y="19" width="2" height="1" fill="#2a1a3e"/>
            <rect x="14" y="20" width="4" height="1" fill="#2a1a3e"/>
            
            <!-- Waving Arm (Left side of drawing, right arm of bear) -->
            <rect x="2" y="12" width="4" height="6" fill="#f4f4fc"/>
            <rect x="1" y="11" width="3" height="3" fill="#ffffff"/>
            
            <!-- Hola Text (Pixel representation) -->
            <rect x="26" y="10" width="1" height="4" fill="#2a1a3e"/>
            <rect x="28" y="11" width="2" height="2" fill="#2a1a3e"/>
        `;
    } else if (expression === 'sleepy') {
        // Lying down
        svgContent += `
            <!-- Pillow -->
            <rect x="4" y="22" width="24" height="6" fill="#bae6fd" rx="2"/>
            <rect x="6" y="23" width="20" height="4" fill="#e0f2fe"/>
            
            <!-- Bear Body (Lying) -->
            <rect x="8" y="18" width="16" height="8" fill="#f4f4fc" rx="2"/>
            <rect x="12" y="14" width="12" height="10" fill="#f4f4fc"/>
            
            <!-- Sleeping Face -->
            <!-- Nose -->
            <rect x="22" y="17" width="2" height="1" fill="#2a1a3e"/>
            <!-- Closed Eye -->
            <rect x="18" y="16" width="3" height="1" fill="#2a1a3e"/>
            
            <!-- Ear -->
            <rect x="12" y="12" width="4" height="3" fill="#e8e8f0"/>
            <rect x="13" y="13" width="2" height="1" fill="#ffb8cc"/>
            
            <!-- Zzz -->
            <rect x="20" y="4" width="4" height="1" fill="#818cf8"/>
            <rect x="23" y="5" width="1" height="1" fill="#818cf8"/>
            <rect x="22" y="6" width="1" height="1" fill="#818cf8"/>
            <rect x="21" y="7" width="1" height="1" fill="#818cf8"/>
            <rect x="20" y="8" width="4" height="1" fill="#818cf8"/>
            
            <rect x="26" y="8" width="3" height="1" fill="#818cf8"/>
            <rect x="28" y="9" width="1" height="1" fill="#818cf8"/>
            <rect x="27" y="10" width="1" height="1" fill="#818cf8"/>
            <rect x="26" y="11" width="3" height="1" fill="#818cf8"/>
        `;
    } else if (expression === 'hungry') {
        // Comer
        svgContent += renderBaseBear();
        svgContent += `
            <!-- Eyes Happy -->
            <rect x="10" y="13" width="3" height="3" fill="#2a1a3e"/>
            <rect x="11" y="13" width="1" height="1" fill="#ffffff"/>
            <rect x="19" y="13" width="3" height="3" fill="#2a1a3e"/>
            <rect x="20" y="13" width="1" height="1" fill="#ffffff"/>
            
            <!-- Mouth eating -->
            <rect x="14" y="19" width="4" height="3" fill="#be123c"/>
            <rect x="15" y="20" width="2" height="1" fill="#ffb8cc"/>
            
            <!-- Bib -->
            <rect x="11" y="24" width="10" height="5" fill="#fca5a5" rx="1"/>
            
            <!-- Spoon -->
            <rect x="22" y="22" width="2" height="6" fill="#9ca3af"/>
            <rect x="21" y="20" width="4" height="3" fill="#d1d5db" rx="1"/>
            
            <!-- Nom nom text -->
            <rect x="1" y="14" width="1" height="2" fill="#2a1a3e"/>
            <rect x="2" y="15" width="1" height="1" fill="#2a1a3e"/>
            <rect x="3" y="14" width="1" height="2" fill="#2a1a3e"/>
        `;
    } else if (expression === 'sad') {
        // Triste
        svgContent += renderBaseBear();
        svgContent += `
            <!-- Sad Eyes -->
            <rect x="10" y="14" width="3" height="2" fill="#2a1a3e"/>
            <rect x="19" y="14" width="3" height="2" fill="#2a1a3e"/>
            <!-- Tears -->
            <rect x="11" y="16" width="1" height="3" fill="#60a5fa"/>
            <rect x="20" y="16" width="1" height="3" fill="#60a5fa"/>
            
            <!-- Sad Mouth -->
            <rect x="14" y="19" width="4" height="1" fill="#2a1a3e"/>
            <rect x="13" y="20" width="1" height="1" fill="#2a1a3e"/>
            <rect x="18" y="20" width="1" height="1" fill="#2a1a3e"/>
            
            <!-- Rain cloud -->
            <rect x="12" y="0" width="8" height="3" fill="#94a3b8" rx="1"/>
            <rect x="10" y="2" width="12" height="3" fill="#64748b" rx="1"/>
            <rect x="11" y="6" width="1" height="2" fill="#38bdf8"/>
            <rect x="15" y="6" width="1" height="2" fill="#38bdf8"/>
            <rect x="19" y="6" width="1" height="2" fill="#38bdf8"/>
        `;
    } else if (expression === 'angry') {
        // Molesto
        svgContent += renderBaseBear();
        svgContent += `
            <!-- Angry Eyes -->
            <rect x="10" y="14" width="3" height="2" fill="#2a1a3e"/>
            <rect x="19" y="14" width="3" height="2" fill="#2a1a3e"/>
            <rect x="9" y="12" width="3" height="1" fill="#2a1a3e"/>
            <rect x="12" y="13" width="2" height="1" fill="#2a1a3e"/>
            <rect x="20" y="12" width="3" height="1" fill="#2a1a3e"/>
            <rect x="18" y="13" width="2" height="1" fill="#2a1a3e"/>
            
            <!-- Straight Mouth -->
            <rect x="14" y="20" width="4" height="1" fill="#2a1a3e"/>
            
            <!-- Angry fists -->
            <rect x="6" y="24" width="4" height="4" fill="#e8e8f0" rx="1"/>
            <rect x="22" y="24" width="4" height="4" fill="#e8e8f0" rx="1"/>
            
            <!-- Storm cloud -->
            <rect x="12" y="0" width="8" height="3" fill="#475569" rx="1"/>
            <rect x="10" y="2" width="12" height="3" fill="#334155" rx="1"/>
            <!-- Lightning -->
            <rect x="15" y="5" width="2" height="2" fill="#facc15"/>
            <rect x="14" y="7" width="2" height="2" fill="#facc15"/>
        `;
    }

    svgContent += `</svg>`;
    return svgContent;
}

function updateYoguiSprite() {
    const container = document.getElementById('yogui-slot');
    if (!container) return;
    const currentMood = getMood();
    container.innerHTML = buildYoguiSVG(currentMood);
}

// 4. TIME & THEME SYSTEM
function getTimePhase(hour) {
    if (hour >= 6 && hour < 12) return 'morning';   // 6 AM - 12 PM (studying phase)
    if (hour >= 12 && hour < 18) return 'day';      // 12 PM - 6 PM
    if (hour >= 18 && hour < 21) return 'evening';  // 6 PM - 9 PM
    return 'night';                                 // 9 PM - 6 AM (sleepy phase)
}

function updateTimeSystem() {
    const now = new Date();
    const hrs = String(now.getHours()).padStart(2, '0');
    const mins = String(now.getMinutes()).padStart(2, '0');
    
    const timeHud = document.getElementById('hud-time');
    if (timeHud) {
        timeHud.textContent = `${hrs}:${mins}`;
    }

    // Set time-of-day CSS class on body
    const phase = getTimePhase(now.getHours());
    document.body.className = `theme-${phase}`;
    
    // Adjust particle colors on canvas background
    initOrUpdateParticles(phase);
}

// 5. MOOD PRIORITIZATION LOGIC
function getMood() {
    if (tempExpressionOverride) {
        return tempExpressionOverride;
    }
    const { hunger, fun, energy, affection } = state.status;
    const now = new Date();
    const hour = now.getHours();

    // Low stats always override environmental expressions
    if (hunger < 35) return 'hungry';
    if (fun < 35) return 'sad';
    if (energy < 30) return 'sleepy';
    if (affection < 40) return 'angry';

    // Morning study-mode for student Mai
    if (hour >= 6 && hour < 12) {
        return 'studying';
    }

    // Night sleep-mode
    if (hour >= 21 || hour < 6) {
        return 'sleepy';
    }

    // High fun triggers playful expression
    if (fun > 80) return 'playful';

    return 'happy';
}

// Retorna el humor base SIN considerar el override temporal (para click reactions)
function getMoodNatural() {
    const { hunger, fun, energy, affection } = state.status;
    const now = new Date();
    const hour = now.getHours();
    if (hunger < 35) return 'hungry';
    if (fun < 35) return 'sad';
    if (energy < 30) return 'sleepy';
    if (affection < 40) return 'angry';
    if (hour >= 6 && hour < 12) return 'studying';
    if (hour >= 21 || hour < 6) return 'sleepy';
    if (fun > 80) return 'playful';
    return 'happy';
}

function refreshDialogue() {
    // If Yogui is sleeping, do not talk at all (quiet Zzz)
    const currentMood = getMood();
    if (currentMood === 'sleepy') {
        const dialogueText = document.getElementById('dialogue-text');
        if (dialogueText) dialogueText.textContent = 'Zzz... 😴';
        return;
    }

    // If there is a temporary click reaction override active, do not fetch dialog
    if (tempExpressionOverride) {
        return;
    }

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

// 6. PANEL SLIDE-UP OVERLAYS
function initPanelController() {
    const overlay = document.getElementById('overlay');
    const overlayBg = document.getElementById('overlay-bg');
    const navButtons = document.querySelectorAll('.nav-btn');
    const panels = document.querySelectorAll('.panel');
    const closeButtons = document.querySelectorAll('[data-close]');

    function openPanel(panelId) {
        // Hide all panels
        panels.forEach((p) => p.classList.remove('active'));
        
        // Show correct panel
        const targetPanel = document.getElementById(`panel-${panelId}`);
        if (targetPanel) {
            overlay.classList.add('active');
            targetPanel.classList.add('active');
            
            // Render specific panel contents when opening
            if (panelId === 'room') renderRoomPanel();
            if (panelId === 'kitchen') renderKitchenPanel();
            if (panelId === 'play') {
                // Reset to hub menu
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
                // Reset to quests tab by default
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
        // Stop any running minigame if play panel is closed
        if (gameActive) stopMinigame();
        if (flappyActive) stopFlappyGame();
        if (simonActive) stopSimonGame();
    }

    navButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const panelId = btn.getAttribute('data-panel');
            openPanel(panelId);
        });
    });

    closeButtons.forEach((btn) => {
        btn.addEventListener('click', closeAllPanels);
    });

    overlayBg.addEventListener('click', closeAllPanels);

    // Shop and Achievements tabs system switching
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach((tabBtn) => {
        tabBtn.addEventListener('click', () => {
            // Only toggle sibling tabs in the same panel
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

// 7. GAME STATE RENDERING & LOGIC
function clamp(value) {
    return Math.max(0, Math.min(value, 100));
}

function updateStatusBars() {
    const setWidth = (id, val) => {
        const fill = document.getElementById(id);
        if (fill) fill.style.width = `${clamp(val)}%`;
    };
    
    setWidth('bar-hunger', state.status.hunger);
    setWidth('bar-fun', state.status.fun);
    setWidth('bar-energy', state.status.energy);
    setWidth('bar-affection', state.status.affection);

    // Desbloquear logro si todas las stats están al 100%
    if (
        state.status.hunger >= 100 &&
        state.status.fun >= 100 &&
        state.status.energy >= 100 &&
        state.status.affection >= 100
    ) {
        if (!state.achievements.allStats100) {
            unlockAchievement('allStats100');
        }
    }

    const coinCount = document.getElementById('coin-count');
    if (coinCount) coinCount.textContent = state.coins;

    renderQuestState();
    saveState();
}

function updateStatus(key, amount) {
    state.status[key] = clamp(state.status[key] + amount);
    if (key === 'affection' && amount > 0) {
        trackQuestProgress('affection');
    }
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

// 8. SHOP & FEED IMPLEMENTATION
function renderShopPanel() {
    const foodList = document.getElementById('shop-food');
    if (!foodList) return;

    foodList.innerHTML = '';

    gameItems.forEach((item) => {
        const card = document.createElement('div');
        card.className = 'item-card';

        if (item.type === 'food') {
            // Comida: consumible, siempre se puede comprar
            const canAfford = state.coins >= item.cost;
            card.innerHTML = `
                <img src="/static/${item.sprite}" class="item-sprite" alt="${item.name}">
                <div class="item-info">
                    <h4>${item.name}</h4>
                    <p>${item.description}</p>
                    <div class="item-price">${item.cost} Yogui-Coins</div>
                </div>
                <button class="btn-action" ${!canAfford ? 'disabled' : ''}>
                    Comprar
                </button>
            `;
            card.querySelector('button').addEventListener('click', () => buyItem(item.id));
            foodList.appendChild(card);
        }
    });
}

function buyItem(itemId) {
    const item = gameItems.find((itm) => itm.id === itemId);
    if (!item || state.coins < item.cost) return;

    fetch('/api/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId })
    })
    .then((res) => res.json())
    .then((data) => {
        if (!data.success) {
            showToast('¡Error de compra!');
            return;
        }
        state.coins -= item.cost;
        state.itemsOwned.push(item.id);
        
        // Logro por comprar artículo
        if (!state.achievements.buyItem) {
            unlockAchievement('buyItem');
        }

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

    // Filter food items owned
    const ownedFood = state.itemsOwned.filter((id) => {
        const itm = gameItems.find((g) => g.id === id);
        return itm && itm.type === 'food';
    });

    if (ownedFood.length === 0) {
        container.innerHTML = `
            <div style="text-align:center; padding: 20px 0;">
                <p style="margin-bottom:12px;">No tienes comida en tu despensa. Visita la tienda de Yogui.</p>
                <button class="btn-action" onclick="document.getElementById('nav-shop').click()">Ir a la Tienda 🛍️</button>
            </div>
        `;
        return;
    }

    // List owned food items with Feed & Regalar options
    ownedFood.forEach((id) => {
        const item = gameItems.find((itm) => itm.id === id);
        if (!item) return;

        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
            <img src="/static/${item.sprite}" class="item-sprite" alt="${item.name}">
            <div class="item-info">
                <h4>${item.name}</h4>
                <p>Consumible dulce y casero.</p>
            </div>
            <div style="display:flex; flex-direction:column; gap:8px;">
                <button class="btn-action" style="background:#ea580c">Alimentar</button>
                <button class="btn-action" style="background:#64748b; font-size:0.75rem; padding:4px 8px;">Regalar (+5 🪙)</button>
            </div>
        `;

        const buttons = card.querySelectorAll('button');
        // Feed button logic
        buttons[0].addEventListener('click', () => {
            // Remove item from inventory
            const idx = state.itemsOwned.indexOf(id);
            if (idx > -1) state.itemsOwned.splice(idx, 1);
            
            updateStatus('hunger', 25);
            updateStatus('affection', 8);
            updateStatus('energy', 10);
            showToast(`Alimentaste a Yogui con ${item.name} 🧸 Yum!`);
            refreshDialogue();
            renderKitchenPanel();
        });

        // Regalar button logic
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



// 9. DAILY REWARD SYSTEM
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
        .then((res) => res.json())
        .then((data) => {
            state.coins += data.coins;
            state.lastClaimDate = new Date().toISOString().slice(0, 10);
            state.dayCount += 1;
            updateStatus('affection', 10);
            showToast(`¡Recibiste +${data.coins} monedas! 🎁`);
            refreshDialogue();
            updateStatusBars();
        })
        .catch(() => {
            showToast('No se pudo conectar con el servidor.');
        });
}

const GAME_SNACKS = [
    '/static/img/Comida/snack_cookie.svg',
    '/static/img/Comida/snack_donut.svg',
    '/static/img/Comida/snack_dumpling.svg',
    '/static/img/Comida/snack_pizza.svg',
    '/static/img/Comida/snack_lollipop.svg'
];

function spawnSnack() {
    const arena = document.getElementById('game-arena');
    if (!arena || !gameActive) return;
    arena.innerHTML = '';

    const target = document.createElement('button');
    target.className = 'game-target';
    
    const randomSnack = GAME_SNACKS[Math.floor(Math.random() * GAME_SNACKS.length)];
    target.innerHTML = `<img src="${randomSnack}" alt="snack">`;

    // Position randomly inside the 250px high arena container
    target.style.top = `${Math.random() * 75 + 5}%`;
    target.style.left = `${Math.random() * 80 + 5}%`;

    target.addEventListener('click', () => {
        if (!gameActive) return;
        gameScore += 1;
        state.coins += 1;
        updateStatus('fun', 6);
        updateStatus('energy', -2); // Active play consumes a bit of energy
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

// ==========================================================================
// NUEVAS FUNCIONALIDADES Y JUEGOS (ROOM, FLAPPY, SIMON, MANDALA, ACHIEVEMENTS)
// ==========================================================================

// 1. HABITACIÓN & CONTROL DE LUZ
function renderRoomPanel() {
    const container = document.getElementById('room-container');
    const btnLamp = document.getElementById('btn-toggle-light');
    if (!container || !btnLamp) return;

    if (state.roomLightOff) {
        container.classList.add('dark-room');
        btnLamp.textContent = '💡 Encender Luz';
    } else {
        container.classList.remove('dark-room');
        btnLamp.textContent = '💡 Apagar Luz';
    }

    const bedYogui = document.getElementById('bed-yogui-sprite');
    if (bedYogui) {
        bedYogui.innerHTML = state.roomLightOff ? '😴' : '🧸';
    }
}

function initRoomLightController() {
    const btnLamp = document.getElementById('btn-toggle-light');
    if (!btnLamp) return;

    btnLamp.addEventListener('click', () => {
        state.roomLightOff = !state.roomLightOff;
        
        // Logro por apagar la luz
        if (state.roomLightOff && !state.achievements.lightOut) {
            unlockAchievement('lightOut');
        }

        saveState();
        renderRoomPanel();
        updateYoguiSprite();
        refreshDialogue();

        showToast(state.roomLightOff ? "Luz apagada. Yogui descansará plácidamente 💤" : "Luz encendida. ¡Buenos días Yogui! ☀️");
    });
}

// 2. HUB DE MINIJUEGOS Y SELECCIÓN
function initGameHubController() {
    const playCards = document.querySelectorAll('.play-card');
    const backBtn = document.getElementById('back-to-hub-btn');
    
    const hubMenu = document.getElementById('play-hub-menu');
    const catcherArea = document.getElementById('game-catcher-area');
    const flappyArea = document.getElementById('game-flappy-area');
    const simonArea = document.getElementById('game-simon-area');
    const mandalaArea = document.getElementById('game-mandala-area');
    const title = document.getElementById('play-panel-title');

    function showHub() {
        hubMenu.style.display = 'grid';
        catcherArea.style.display = 'none';
        flappyArea.style.display = 'none';
        simonArea.style.display = 'none';
        mandalaArea.style.display = 'none';
        backBtn.style.display = 'none';
        title.textContent = '🎮 Jugar con Yogui';

        if (gameActive) stopMinigame();
        if (flappyActive) stopFlappyGame();
        if (simonActive) stopSimonGame();
    }

    playCards.forEach(card => {
        card.addEventListener('click', () => {
            const game = card.getAttribute('data-game');
            
            // Si la luz está apagada, no puede jugar
            if (state.roomLightOff) {
                showToast("¡Yogui está durmiendo! Enciende la luz en su habitación primero 💤");
                return;
            }

            hubMenu.style.display = 'none';
            backBtn.style.display = 'block';

            if (game === 'catcher') {
                catcherArea.style.display = 'block';
                title.textContent = '🍉 Atrapa la Merienda';
            } else if (game === 'flappy') {
                flappyArea.style.display = 'block';
                title.textContent = '🐦 Flappy Bird';
                initFlappyCanvas();
            } else if (game === 'simon') {
                simonArea.style.display = 'block';
                title.textContent = '🟢 Simón Dice';
                initSimonGame();
            } else if (game === 'mandala') {
                mandalaArea.style.display = 'block';
                title.textContent = '🎨 Mandala para Colorear';
                initMandalaCanvas();
            }
        });
    });

    if (backBtn) {
        backBtn.addEventListener('click', showHub);
    }
}

// 3. MINIJUEGO: FLAPPY BIRD
function initFlappyCanvas() {
    flappyCanvas = document.getElementById('flappy-canvas');
    if (!flappyCanvas) return;
    flappyCtx = flappyCanvas.getContext('2d');
    
    flappyBird = {
        x: 60,
        y: flappyCanvas.height / 2,
        radius: 14,
        velocity: 0,
        gravity: 0.4,
        jump: -5.5
    };
    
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
        
        flappyPipes.push({
            x: flappyCanvas.width,
            topHeight: topHeight,
            bottomY: topHeight + gapHeight,
            width: 40,
            speed: 2,
            passed: false
        });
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

        if (pipe.x + pipe.width < 0) {
            flappyPipes.splice(i, 1);
        }
    }

    if (flappyBird.y + flappyBird.radius > flappyCanvas.height || flappyBird.y - flappyBird.radius < 0) {
        gameOverFlappy();
        return;
    }

    drawFlappyState();
    flappyFrameId = requestAnimationFrame(flappyLoop);
}

function drawFlappyState() {
    flappyCtx.fillStyle = '#70c5ce';
    flappyCtx.fillRect(0, 0, flappyCanvas.width, flappyCanvas.height);

    flappyCtx.fillStyle = 'rgba(255,255,255,0.7)';
    flappyCtx.beginPath();
    flappyCtx.arc(100, 50, 20, 0, Math.PI*2);
    flappyCtx.arc(120, 45, 25, 0, Math.PI*2);
    flappyCtx.arc(140, 50, 20, 0, Math.PI*2);
    flappyCtx.fill();

    flappyCtx.beginPath();
    flappyCtx.arc(280, 80, 15, 0, Math.PI*2);
    flappyCtx.arc(295, 75, 20, 0, Math.PI*2);
    flappyCtx.arc(310, 80, 15, 0, Math.PI*2);
    flappyCtx.fill();

    flappyPipes.forEach(pipe => {
        flappyCtx.fillStyle = '#2ecc71';
        flappyCtx.fillRect(pipe.x, 0, pipe.width, pipe.topHeight);
        flappyCtx.strokeStyle = '#27ae60';
        flappyCtx.lineWidth = 3;
        flappyCtx.strokeRect(pipe.x, -5, pipe.width, pipe.topHeight + 5);
        
        flappyCtx.fillRect(pipe.x, pipe.bottomY, pipe.width, flappyCanvas.height - pipe.bottomY);
        flappyCtx.strokeRect(pipe.x, pipe.bottomY, pipe.width, flappyCanvas.height - pipe.bottomY + 5);
    });

    flappyCtx.fillStyle = '#ffffff';
    flappyCtx.strokeStyle = '#1e293b';
    flappyCtx.lineWidth = 2.5;

    flappyCtx.beginPath();
    flappyCtx.arc(flappyBird.x - 8, flappyBird.y - 10, 5, 0, Math.PI * 2);
    flappyCtx.arc(flappyBird.x + 8, flappyBird.y - 10, 5, 0, Math.PI * 2);
    flappyCtx.fill();
    flappyCtx.stroke();

    flappyCtx.beginPath();
    flappyCtx.arc(flappyBird.x, flappyBird.y, flappyBird.radius, 0, Math.PI * 2);
    flappyCtx.fill();
    flappyCtx.stroke();

    flappyCtx.fillStyle = '#1e293b';
    flappyCtx.beginPath();
    flappyCtx.arc(flappyBird.x - 4, flappyBird.y - 2, 2, 0, Math.PI * 2);
    flappyCtx.arc(flappyBird.x + 4, flappyBird.y - 2, 2, 0, Math.PI * 2);
    flappyCtx.fill();

    flappyCtx.fillStyle = '#ffffff';
    flappyCtx.beginPath();
    flappyCtx.arc(flappyBird.x, flappyBird.y + 4, 4, 0, Math.PI * 2);
    flappyCtx.fill();
    flappyCtx.stroke();
    
    flappyCtx.fillStyle = '#1e293b';
    flappyCtx.beginPath();
    flappyCtx.arc(flappyBird.x, flappyBird.y + 3, 1.5, 0, Math.PI * 2);
    flappyCtx.fill();
}

function gameOverFlappy() {
    flappyActive = false;
    cancelAnimationFrame(flappyFrameId);
    
    document.getElementById('start-flappy-btn').style.display = 'block';
    
    const bonus = flappyScore * 2;
    state.coins += bonus;
    
    updateStatus('fun', 15);
    updateStatus('energy', -10);

    if (!state.achievements.firstGame) {
        unlockAchievement('firstGame');
    }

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

// 4. MINIJUEGO: SIMÓN DICE
const SIMON_COLORS = ['green', 'red', 'yellow', 'blue'];

function initSimonGame() {
    simonSequence = [];
    simonUserSequence = [];
    simonRound = 0;
    simonActive = false;
    simonPlayingSequence = false;
    
    document.getElementById('simon-log-dots').innerHTML = '';
    document.getElementById('simon-result').textContent = 'Presiona Jugar para iniciar la secuencia.';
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
    
    const randomColor = SIMON_COLORS[Math.floor(Math.random() * SIMON_COLORS.length)];
    simonSequence.push(randomColor);
    
    playSimonSequence();
}

function playSimonSequence() {
    simonPlayingSequence = true;
    disableSimonButtons();
    
    let i = 0;
    const interval = setInterval(() => {
        const color = simonSequence[i];
        flashSimonButton(color);
        i++;
        
        if (i >= simonSequence.length) {
            clearInterval(interval);
            setTimeout(() => {
                simonPlayingSequence = false;
                enableSimonButtons();
                document.getElementById('simon-result').textContent = '¡Tu turno! Repite la secuencia.';
            }, 600);
        }
    }, 800);
}

function flashSimonButton(color) {
    const btn = document.getElementById(`simon-${color}`);
    if (!btn) return;
    btn.classList.add('active-light');
    setTimeout(() => {
        btn.classList.remove('active-light');
    }, 400);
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

    if (!state.achievements.firstGame) {
        unlockAchievement('firstGame');
    }

    saveState();
    updateStatusBars();

    const result = document.getElementById('simon-result');
    result.textContent = `¡Fin de la partida! Ronda alcanzada: ${simonRound - 1} | Bonus: +${bonus} 🪙`;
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
        if (btn) {
            btn.addEventListener('click', () => handleSimonInput(color));
        }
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

// 5. MANDALA PARA COLOREAR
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
    const xc = mandalaCanvas.width / 2;
    const yc = mandalaCanvas.height / 2;

    mandalaCtx.clearRect(0, 0, mandalaCanvas.width, mandalaCanvas.height);
    
    mandalaCtx.fillStyle = '#ffffff';
    mandalaCtx.fillRect(0, 0, mandalaCanvas.width, mandalaCanvas.height);

    const r0 = 30;
    const r1 = 65;
    const r2 = 105;
    const r3 = 140;
    
    mandalaCtx.fillStyle = state.mandalaColors['centro'] || '#ffffff';
    mandalaCtx.beginPath();
    mandalaCtx.arc(xc, yc, r0, 0, Math.PI * 2);
    mandalaCtx.fill();

    for (let s = 0; s < 8; s++) {
        const startAngle = s * (Math.PI / 4);
        const endAngle = (s + 1) * (Math.PI / 4);

        mandalaCtx.fillStyle = state.mandalaColors[`anillo1_s${s}`] || '#ffffff';
        mandalaCtx.beginPath();
        mandalaCtx.moveTo(xc, yc);
        mandalaCtx.arc(xc, yc, r1, startAngle, endAngle);
        mandalaCtx.closePath();
        mandalaCtx.fill();

        mandalaCtx.fillStyle = state.mandalaColors[`anillo2_s${s}`] || '#ffffff';
        mandalaCtx.beginPath();
        mandalaCtx.moveTo(xc, yc);
        mandalaCtx.arc(xc, yc, r2, startAngle, endAngle);
        mandalaCtx.closePath();
        mandalaCtx.fill();

        mandalaCtx.fillStyle = state.mandalaColors[`anillo3_s${s}`] || '#ffffff';
        mandalaCtx.beginPath();
        mandalaCtx.moveTo(xc, yc);
        mandalaCtx.arc(xc, yc, r3, startAngle, endAngle);
        mandalaCtx.closePath();
        mandalaCtx.fill();
    }

    mandalaCtx.fillStyle = state.mandalaColors['centro'] || '#ffffff';
    mandalaCtx.beginPath();
    mandalaCtx.arc(xc, yc, r0, 0, Math.PI * 2);
    mandalaCtx.fill();
    
    for (let s = 0; s < 8; s++) {
        const startAngle = s * (Math.PI / 4);
        const endAngle = (s + 1) * (Math.PI / 4);
        
        mandalaCtx.fillStyle = state.mandalaColors[`anillo1_s${s}`] || '#ffffff';
        mandalaCtx.beginPath();
        mandalaCtx.arc(xc, yc, r1, startAngle, endAngle);
        mandalaCtx.arc(xc, yc, r0, endAngle, startAngle, true);
        mandalaCtx.closePath();
        mandalaCtx.fill();
    }
    
    for (let s = 0; s < 8; s++) {
        const startAngle = s * (Math.PI / 4);
        const endAngle = (s + 1) * (Math.PI / 4);
        
        mandalaCtx.fillStyle = state.mandalaColors[`anillo2_s${s}`] || '#ffffff';
        mandalaCtx.beginPath();
        mandalaCtx.arc(xc, yc, r2, startAngle, endAngle);
        mandalaCtx.arc(xc, yc, r1, endAngle, startAngle, true);
        mandalaCtx.closePath();
        mandalaCtx.fill();
    }

    mandalaCtx.strokeStyle = '#1e293b';
    mandalaCtx.lineWidth = 2.5;

    [r0, r1, r2, r3].forEach(r => {
        mandalaCtx.beginPath();
        mandalaCtx.arc(xc, yc, r, 0, Math.PI * 2);
        mandalaCtx.stroke();
    });

    for (let s = 0; s < 8; s++) {
        const angle = s * (Math.PI / 4);
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        
        mandalaCtx.beginPath();
        mandalaCtx.moveTo(xc + r0 * cos, yc + r0 * sin);
        mandalaCtx.lineTo(xc + r3 * cos, yc + r3 * sin);
        mandalaCtx.stroke();
    }

    mandalaCtx.lineWidth = 1.5;
    for (let s = 0; s < 8; s++) {
        const angle = s * (Math.PI / 4) + (Math.PI / 8);
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        
        mandalaCtx.beginPath();
        mandalaCtx.arc(xc + 85 * cos, yc + 85 * sin, 8, 0, Math.PI*2);
        mandalaCtx.stroke();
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

    const r0 = 30;
    const r1 = 65;
    const r2 = 105;
    const r3 = 140;

    if (d > r3) return;

    let theta = Math.atan2(dy, dx);
    if (theta < 0) theta += Math.PI * 2;
    const sector = Math.floor(theta / (Math.PI / 4));

    let region = '';
    if (d <= r0) {
        region = 'centro';
    } else if (d <= r1) {
        region = `anillo1_s${sector}`;
    } else if (d <= r2) {
        region = `anillo2_s${sector}`;
    } else if (d <= r3) {
        region = `anillo3_s${sector}`;
    }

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
    
    if (!state.achievements.mandalaSaved) {
        unlockAchievement('mandalaSaved');
    }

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

// 6. SISTEMA DE LOGROS (ACHIEVEMENTS)
const ACHIEVEMENTS_DATA = {
    firstGame: {
        title: "¡Primer Vuelo!",
        description: "Completa una partida de Flappy Bird o Simón Dice por primera vez.",
        badge: "🏆"
    },
    lightOut: {
        title: "A Dormir, Oso",
        description: "Apaga la luz de la habitación para que Yogui pueda descansar.",
        badge: "💤"
    },
    allStats100: {
        title: "Perfectamente Cuidado",
        description: "Logra que todas las estadísticas de Yogui lleguen al 100%.",
        badge: "💜"
    },
    buyItem: {
        title: "Cliente de Honor",
        description: "Compra cualquier artículo en la tienda de comida o accesorios.",
        badge: "🛍️"
    },
    mandalaSaved: {
        title: "Artista Nacional",
        description: "Colorea y guarda un diseño del Mandala Diario.",
        badge: "🎨"
    }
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
            <div class="achievement-status">
                ${unlocked ? 'Completado' : 'Bloqueado'}
            </div>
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

// 11. QUESTS SYSTEM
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
    
    // Calc progress percentage
    let currentVal = 0;
    let targetVal = 1;
    if (currentQuest.id === 'catch-snacks') {
        currentVal = gameScore;
        targetVal = 8;
    } else if (currentQuest.id === 'love-note') {
        currentVal = state.questProgress;
        targetVal = 2;
    }

    const pct = Math.min(100, Math.floor((currentVal / targetVal) * 100));

    card.innerHTML = `
        <h4>${currentQuest.title}</h4>
        <p>${currentQuest.description}</p>
        <div class="quest-prog-lbl">
            <span>Progreso</span>
            <span>${currentVal}/${targetVal} (${pct}%)</span>
        </div>
        <div class="stat-rail" style="margin-bottom:12px; height:12px;">
            <div class="stat-fill" style="width:${pct}%; background:#10b981;"></div>
        </div>
        <div style="font-weight:800; color:#ea580c; font-size:0.9rem;">
            Recompensa: ${currentQuest.reward} Yogui-Coins 🪙
        </div>
    `;

    container.appendChild(card);
}

function renderQuestState() {
    if (!currentQuest) return;
    if (state.questCompleted) return;

    if (currentQuest.id === 'catch-snacks') {
        if (gameScore >= 8) {
            completeQuest();
        }
    }
}

function trackQuestProgress(type, extra = null) {
    if (!currentQuest || state.questCompleted) return;

    if (currentQuest.id === 'catch-snacks' && type === 'score') {
        if (gameScore >= 8) {
            completeQuest();
        }
    } else if (currentQuest.id === 'love-note' && type === 'affection') {
        state.questProgress += 1;
        if (state.questProgress >= 2) {
            completeQuest();
        }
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

// 12. CANVAS BACKGROUND PARTICLES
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
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 3 + 1,
            speedY: -(Math.random() * 0.8 + 0.2),
            speedX: (Math.random() * 0.4 - 0.2),
            alpha: Math.random() * 0.5 + 0.3,
            color: getParticleColor(phase)
        });
    }
}

function getParticleColor(phase) {
    if (phase === 'morning') return '255, 204, 213'; // soft pastel pink
    if (phase === 'day') return '253, 224, 71';     // bright yellow sparkles
    if (phase === 'evening') return '251, 146, 60'; // cozy sunset orange
    return '255, 255, 255';                         // clear night stars
}

function updateParticles() {
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const now = new Date();
    const phase = getTimePhase(now.getHours());

    particles.forEach((p) => {
        // Night stars twinkle, others drift upward
        if (phase === 'night') {
            p.alpha += (Math.random() * 0.06 - 0.03);
            p.alpha = Math.max(0.1, Math.min(0.9, p.alpha));
        } else {
            p.y += p.speedY;
            p.x += p.speedX;
            if (p.y < 0) {
                p.y = canvas.height;
                p.x = Math.random() * canvas.width;
            }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.fill();
    });

    animFrameId = requestAnimationFrame(updateParticles);
}

// 13. INITIALIZATION
function initGameConfig(payload) {
    gameItems = payload.gameItems;

    // Build a set of valid item IDs from the server
    const serverItemIds = new Set(gameItems.map((i) => i.id));

    // Remove any stale itemsOwned/equipped entries that no longer exist on the server
    const prevOwnedCount = state.itemsOwned.length;
    state.itemsOwned = state.itemsOwned.filter((id) => serverItemIds.has(id));
    state.equipped = state.equipped.filter((id) => serverItemIds.has(id));
    if (state.itemsOwned.length !== prevOwnedCount) {
        saveState();
    }

    // Manage rotating quests
    const newQuest = payload.quest;
    if (state.questId !== newQuest.id) {
        state.questId = newQuest.id;
        state.questCompleted = false;
        state.questProgress = 0;
    }
    currentQuest = newQuest;

    updateStatusBars();
    updateYoguiSprite();
    refreshDialogue();
}

function fetchGameConfig() {
    fetch('/api/game-config')
        .then((res) => res.json())
        .then(initGameConfig)
        .catch(() => {
            showToast('No se pudo conectar con el servidor.');
        });
}

document.addEventListener('DOMContentLoaded', () => {
    // Security Gate Check
    const gateScreen = document.getElementById('gate-screen');
    const gameWrap = document.getElementById('game-wrap');
    const gateInput = document.getElementById('gate-input');
    const gateSubmit = document.getElementById('gate-submit-btn');
    const gateError = document.getElementById('gate-error');

    function unlockGame() {
        gateScreen.style.transition = 'opacity 0.5s ease';
        gateScreen.style.opacity = 0;
        setTimeout(() => {
            gateScreen.style.display = 'none';
            gameWrap.style.display = 'flex';
        }, 500);
    }

    if (localStorage.getItem('yoguiUnlocked') === 'true') {
        gateScreen.style.display = 'none';
        gameWrap.style.display = 'flex';
    } else {
        const verifyPassword = () => {
            const answer = gateInput.value.trim().toLowerCase();
            if (answer === 'apricity') {
                localStorage.setItem('yoguiUnlocked', 'true');
                unlockGame();
            } else {
                gateError.style.display = 'block';
                gateInput.value = '';
                gateInput.focus();
                // Add a small shake animation to the card
                const card = document.querySelector('.gate-card');
                card.style.animation = 'none';
                void card.offsetWidth; // trigger reflow
                card.style.animation = 'bear-float 3s ease-in-out infinite, shake 0.4s ease';
            }
        };

        gateSubmit.addEventListener('click', verifyPassword);
        gateInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                verifyPassword();
            }
        });
    }

    // Canvas Setup
    canvas = document.getElementById('bg-canvas');
    if (canvas) {
        ctx = canvas.getContext('2d');
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
        updateTimeSystem();
        updateParticles();
    }

    // Load initial server config
    fetchGameConfig();

    // Setup slide-up menu handlers
    initPanelController();

    // Claim daily reward
    const claimBtn = document.getElementById('claim-btn');
    if (claimBtn) {
        claimBtn.addEventListener('click', claimDailyReward);
    }

    // Play minigame (Catcher)
    const playBtn = document.getElementById('start-game-btn');
    if (playBtn) {
        playBtn.addEventListener('click', startMinigame);
    }

    // Play Flappy Bird
    const startFlappyBtn = document.getElementById('start-flappy-btn');
    if (startFlappyBtn) {
        startFlappyBtn.addEventListener('click', startFlappyGame);
    }

    // Play Simon Says
    const startSimonBtn = document.getElementById('start-simon-btn');
    if (startSimonBtn) {
        startSimonBtn.addEventListener('click', startSimonGame);
    }
    setupSimonListeners();

    // Mandala actions
    const saveMandalaBtn = document.getElementById('save-mandala-btn');
    if (saveMandalaBtn) {
        saveMandalaBtn.addEventListener('click', saveMandala);
    }
    const resetMandalaBtn = document.getElementById('reset-mandala-btn');
    if (resetMandalaBtn) {
        resetMandalaBtn.addEventListener('click', resetMandala);
    }

    // Initialize Room Lamp Light
    initRoomLightController();

    // Initialize Game Hub Menu Selection
    initGameHubController();

    // Yogui click reaction
    const yoguiWrap = document.getElementById('yogui-wrap');
    if (yoguiWrap) {
        yoguiWrap.addEventListener('click', () => {
            const naturalMood = getMoodNatural();
            // Si está durmiendo (por hora o por luz apagada), se mueve un poco pero no habla
            if (naturalMood === 'sleepy' || state.roomLightOff) {
                yoguiWrap.style.animation = 'none';
                void yoguiWrap.offsetWidth;
                yoguiWrap.style.animation = 'bear-bounce 4s ease-in-out infinite';
                return;
            }
            // Reacción según el humor base
            let reaction = 'playful';
            let dialogueReaction = '';
            if (naturalMood === 'happy' || naturalMood === 'studying') {
                reaction = 'playful';
                dialogueReaction = '¡Oye! ¡Qué cosquillas! 🎉';
            } else if (naturalMood === 'hungry') {
                reaction = 'hungry';
                dialogueReaction = '¡Oye, ahora tengo más hambre! 🥺';
            } else if (naturalMood === 'sad') {
                reaction = 'sad';
                dialogueReaction = 'Un poco de ánimo no estaría mal... 💜';
            } else if (naturalMood === 'angry') {
                reaction = 'angry';
                dialogueReaction = '¡No me toques cuando estoy molesto! 😤';
            } else {
                reaction = 'love';
                dialogueReaction = '¡Te quiero mucho, Mai! 💜';
            }
            // Mostrar reacción temporal
            tempExpressionOverride = reaction;
            const dialogueText = document.getElementById('dialogue-text');
            if (dialogueText) {
                dialogueText.style.opacity = 0;
                setTimeout(() => {
                    dialogueText.textContent = dialogueReaction;
                    dialogueText.style.opacity = 1;
                }, 100);
            }
            updateYoguiSprite();
            // Volver al estado normal en 2.5 segundos
            setTimeout(() => {
                tempExpressionOverride = null;
                updateYoguiSprite();
                refreshDialogue();
            }, 2500);
        });
    }

    // Time checker loop
    setInterval(updateTimeSystem, 30000);

    // Sleep energy regeneration loop (every 15 seconds)
    setInterval(() => {
        if (state.roomLightOff) {
            updateStatus('energy', 3);
        }
    }, 15000);

    // Stats degradation loop (every 5 minutes)
    setInterval(() => {
        degradeStatuses();
    }, 300000);
});
