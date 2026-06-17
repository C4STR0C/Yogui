const STORAGE_KEY = 'yoguiGameDataRedesign';
const GAME_DURATION = 20;

const defaultState = {
    coins: 100,
    lastClaimDate: null,
    itemsOwned: ['arepa'],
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
