let currentQuest = null;
let gameItems = [];

function initGameConfig(payload) {
    gameItems = payload.gameItems;
    const serverItemIds = new Set(gameItems.map((i) => i.id));

    const prevOwnedCount = state.itemsOwned.length;
    state.itemsOwned = state.itemsOwned.filter((id) => serverItemIds.has(id));
    if (state.itemsOwned.length !== prevOwnedCount) {
        saveState();
    }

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
        .catch(() => showToast('No se pudo conectar con el servidor.'));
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
        if (gateScreen) gateScreen.style.display = 'none';
        if (gameWrap) gameWrap.style.display = 'flex';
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
                const card = document.querySelector('.gate-card');
                card.style.animation = 'none';
                void card.offsetWidth;
                card.style.animation = 'bear-float 3s ease-in-out infinite, shake 0.4s ease';
            }
        };
        if (gateSubmit) gateSubmit.addEventListener('click', verifyPassword);
        if (gateInput) gateInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') verifyPassword();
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

    fetchGameConfig();
    initPanelController();

    const claimBtn = document.getElementById('claim-btn');
    if (claimBtn) claimBtn.addEventListener('click', claimDailyReward);

    const playBtn = document.getElementById('start-game-btn');
    if (playBtn) playBtn.addEventListener('click', startMinigame);

    const startFlappyBtn = document.getElementById('start-flappy-btn');
    if (startFlappyBtn) startFlappyBtn.addEventListener('click', startFlappyGame);

    const startSimonBtn = document.getElementById('start-simon-btn');
    if (startSimonBtn) startSimonBtn.addEventListener('click', startSimonGame);
    setupSimonListeners();

    const saveMandalaBtn = document.getElementById('save-mandala-btn');
    if (saveMandalaBtn) saveMandalaBtn.addEventListener('click', saveMandala);
    const resetMandalaBtn = document.getElementById('reset-mandala-btn');
    if (resetMandalaBtn) resetMandalaBtn.addEventListener('click', resetMandala);

    initGameHubController();

    const yoguiWrap = document.getElementById('yogui-wrap');
    if (yoguiWrap) {
        yoguiWrap.addEventListener('click', () => {
            const naturalMood = getMoodNatural();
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
            
            if (window.yoguiClickTimeout) clearTimeout(window.yoguiClickTimeout);
            tempExpressionOverride = reaction;
            const dialogueText = document.getElementById('dialogue-text');
            if (dialogueText) {
                dialogueText.style.transition = "none";
                dialogueText.style.opacity = 0;
                void dialogueText.offsetWidth;
                dialogueText.style.transition = "opacity 0.2s ease-in-out";
                dialogueText.textContent = dialogueReaction;
                dialogueText.style.opacity = 1;
            }
            updateYoguiSprite();
            
            window.yoguiClickTimeout = setTimeout(() => {
                tempExpressionOverride = null;
                updateYoguiSprite();
                refreshDialogue();
            }, 3000);
        });
    }

    setInterval(updateTimeSystem, 30000);
    setInterval(() => degradeStatuses(), 300000);
});
