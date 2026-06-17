let tempExpressionOverride = null;

function buildYoguiSVG(expression) {
    let svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="100%" height="100%" shape-rendering="crispEdges">`;

    // Common Base (Happy/Love/Studying/Playful/Normal)
    const renderBaseBear = () => {
        return `
            <!-- Ears -->
            <rect x="8" y="6" width="8" height="8" fill="#e8e8f0"/>
            <rect x="10" y="8" width="4" height="4" fill="#ffb8cc"/>
            <rect x="32" y="6" width="8" height="8" fill="#e8e8f0"/>
            <rect x="34" y="8" width="4" height="4" fill="#ffb8cc"/>
            
            <!-- Head -->
            <rect x="10" y="12" width="28" height="20" fill="#f4f4fc"/>
            <rect x="8" y="14" width="32" height="16" fill="#f4f4fc"/>
            <rect x="6" y="16" width="36" height="12" fill="#f4f4fc"/>
            
            <!-- Face shading -->
            <rect x="10" y="14" width="28" height="16" fill="#ffffff"/>
            
            <!-- Body -->
            <rect x="12" y="32" width="24" height="12" fill="#e8e8f0"/>
            <rect x="10" y="34" width="28" height="10" fill="#f0f0fc"/>
            
            <!-- Belly patch -->
            <rect x="16" y="34" width="16" height="8" fill="#ffffff"/>
            
            <!-- Arms -->
            <rect x="6" y="34" width="4" height="8" fill="#e8e8f0"/>
            <rect x="38" y="34" width="4" height="8" fill="#e8e8f0"/>
            
            <!-- Legs -->
            <rect x="14" y="44" width="6" height="4" fill="#d8d8e0"/>
            <rect x="28" y="44" width="6" height="4" fill="#d8d8e0"/>
            
            <!-- Nose -->
            <rect x="22" y="24" width="4" height="2" fill="#2a1a3e"/>
        `;
    };

    if (expression === 'happy' || expression === 'love' || expression === 'normal') {
        svgContent += renderBaseBear();
        svgContent += `
            <!-- Eyes -->
            <rect x="16" y="20" width="4" height="4" fill="#2a1a3e"/>
            <rect x="18" y="20" width="2" height="2" fill="#ffffff"/>
            <rect x="28" y="20" width="4" height="4" fill="#2a1a3e"/>
            <rect x="30" y="20" width="2" height="2" fill="#ffffff"/>
            
            <!-- Cheeks -->
            <rect x="12" y="26" width="6" height="4" fill="#ffc0cb"/>
            <rect x="30" y="26" width="6" height="4" fill="#ffc0cb"/>
            
            <!-- Smile -->
            <rect x="20" y="28" width="2" height="2" fill="#2a1a3e"/>
            <rect x="26" y="28" width="2" height="2" fill="#2a1a3e"/>
            <rect x="22" y="30" width="4" height="2" fill="#2a1a3e"/>
        `;
        if (expression === 'love') {
            svgContent += `
                <!-- Extra Hearts -->
                <rect x="6" y="4" width="4" height="4" fill="#ff4757"/>
                <rect x="38" y="10" width="6" height="6" fill="#ff4757"/>
            `;
        }
    } else if (expression === 'studying') {
        svgContent += renderBaseBear();
        svgContent += `
            <!-- Glasses -->
            <rect x="14" y="18" width="8" height="8" fill="none" stroke="#2a1a3e" stroke-width="2"/>
            <rect x="26" y="18" width="8" height="8" fill="none" stroke="#2a1a3e" stroke-width="2"/>
            <rect x="22" y="22" width="4" height="2" fill="#2a1a3e"/>
            
            <!-- Eyes -->
            <rect x="16" y="20" width="4" height="4" fill="#2a1a3e"/>
            <rect x="28" y="20" width="4" height="4" fill="#2a1a3e"/>
            
            <!-- Straight Mouth -->
            <rect x="22" y="30" width="4" height="2" fill="#2a1a3e"/>
            
            <!-- Book in Hands -->
            <rect x="18" y="38" width="12" height="8" fill="#fef08a"/>
            <rect x="24" y="38" width="2" height="8" fill="#ca8a04"/>
        `;
    } else if (expression === 'playful') {
        svgContent += renderBaseBear();
        svgContent += `
            <!-- Eyes Happy -->
            <rect x="16" y="20" width="4" height="4" fill="#2a1a3e"/>
            <rect x="28" y="20" width="4" height="4" fill="#2a1a3e"/>
            
            <!-- Smile -->
            <rect x="20" y="28" width="2" height="2" fill="#2a1a3e"/>
            <rect x="26" y="28" width="2" height="2" fill="#2a1a3e"/>
            <rect x="22" y="30" width="4" height="2" fill="#2a1a3e"/>
            
            <!-- Waving Arm -->
            <rect x="4" y="22" width="6" height="10" fill="#f4f4fc"/>
            <rect x="2" y="20" width="4" height="4" fill="#ffffff"/>
            
            <!-- Hola Text (Pixel representation) -->
            <rect x="38" y="16" width="2" height="6" fill="#2a1a3e"/>
            <rect x="42" y="18" width="4" height="4" fill="#2a1a3e"/>
        `;
    } else if (expression === 'sleepy') {
        svgContent += `
            <!-- Pillow -->
            <rect x="6" y="34" width="36" height="10" fill="#bae6fd" rx="4"/>
            
            <!-- Bear Body (Lying) -->
            <rect x="12" y="28" width="24" height="12" fill="#f4f4fc" rx="2"/>
            <rect x="16" y="20" width="18" height="14" fill="#f4f4fc"/>
            
            <!-- Sleeping Face -->
            <rect x="32" y="26" width="4" height="2" fill="#2a1a3e"/>
            <rect x="26" y="24" width="6" height="2" fill="#2a1a3e"/>
            
            <!-- Ear -->
            <rect x="16" y="16" width="6" height="6" fill="#e8e8f0"/>
            <rect x="18" y="18" width="4" height="4" fill="#ffb8cc"/>
            
            <!-- Zzz -->
            <rect x="34" y="8" width="6" height="2" fill="#818cf8"/>
            <rect x="38" y="10" width="2" height="2" fill="#818cf8"/>
            <rect x="36" y="12" width="2" height="2" fill="#818cf8"/>
            <rect x="34" y="14" width="6" height="2" fill="#818cf8"/>
            
            <rect x="42" y="16" width="4" height="2" fill="#818cf8"/>
            <rect x="44" y="18" width="2" height="2" fill="#818cf8"/>
            <rect x="42" y="20" width="4" height="2" fill="#818cf8"/>
        `;
    } else if (expression === 'hungry') {
        svgContent += renderBaseBear();
        svgContent += `
            <!-- Eyes Happy -->
            <rect x="16" y="20" width="4" height="4" fill="#2a1a3e"/>
            <rect x="18" y="20" width="2" height="2" fill="#ffffff"/>
            <rect x="28" y="20" width="4" height="4" fill="#2a1a3e"/>
            <rect x="30" y="20" width="2" height="2" fill="#ffffff"/>
            
            <!-- Mouth eating -->
            <rect x="20" y="28" width="8" height="6" fill="#be123c"/>
            <rect x="22" y="32" width="4" height="2" fill="#ffb8cc"/>
            
            <!-- Bib -->
            <rect x="16" y="34" width="16" height="10" fill="#fca5a5" rx="2"/>
            
            <!-- Spoon -->
            <rect x="34" y="36" width="4" height="8" fill="#9ca3af"/>
            <rect x="32" y="32" width="8" height="4" fill="#d1d5db" rx="2"/>
            
            <!-- Nom nom text -->
            <rect x="2" y="20" width="2" height="4" fill="#2a1a3e"/>
            <rect x="4" y="22" width="2" height="2" fill="#2a1a3e"/>
            <rect x="6" y="20" width="2" height="4" fill="#2a1a3e"/>
        `;
    } else if (expression === 'sad') {
        svgContent += renderBaseBear();
        svgContent += `
            <!-- Sad Eyes -->
            <rect x="16" y="20" width="4" height="4" fill="#2a1a3e"/>
            <rect x="28" y="20" width="4" height="4" fill="#2a1a3e"/>
            <!-- Tears -->
            <rect x="18" y="24" width="2" height="4" fill="#60a5fa"/>
            <rect x="30" y="24" width="2" height="4" fill="#60a5fa"/>
            
            <!-- Sad Mouth -->
            <rect x="22" y="28" width="4" height="2" fill="#2a1a3e"/>
            <rect x="20" y="30" width="2" height="2" fill="#2a1a3e"/>
            <rect x="26" y="30" width="2" height="2" fill="#2a1a3e"/>
            
            <!-- Rain cloud -->
            <rect x="18" y="2" width="12" height="4" fill="#94a3b8" rx="2"/>
            <rect x="14" y="6" width="20" height="4" fill="#64748b" rx="2"/>
            <rect x="16" y="12" width="2" height="4" fill="#38bdf8"/>
            <rect x="24" y="12" width="2" height="4" fill="#38bdf8"/>
            <rect x="32" y="12" width="2" height="4" fill="#38bdf8"/>
        `;
    } else if (expression === 'angry') {
        svgContent += renderBaseBear();
        svgContent += `
            <!-- Angry Eyes -->
            <rect x="16" y="20" width="4" height="4" fill="#2a1a3e"/>
            <rect x="28" y="20" width="4" height="4" fill="#2a1a3e"/>
            <rect x="14" y="18" width="4" height="2" fill="#2a1a3e"/>
            <rect x="18" y="20" width="2" height="2" fill="#2a1a3e"/>
            <rect x="30" y="18" width="4" height="2" fill="#2a1a3e"/>
            <rect x="28" y="20" width="2" height="2" fill="#2a1a3e"/>
            
            <!-- Straight Mouth -->
            <rect x="22" y="30" width="4" height="2" fill="#2a1a3e"/>
            
            <!-- Angry fists -->
            <rect x="8" y="38" width="6" height="6" fill="#e8e8f0" rx="2"/>
            <rect x="34" y="38" width="6" height="6" fill="#e8e8f0" rx="2"/>
            
            <!-- Storm cloud -->
            <rect x="18" y="2" width="12" height="4" fill="#475569" rx="2"/>
            <rect x="14" y="6" width="20" height="4" fill="#334155" rx="2"/>
            <!-- Lightning -->
            <rect x="24" y="10" width="4" height="4" fill="#facc15"/>
            <rect x="22" y="14" width="4" height="4" fill="#facc15"/>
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

function getMood() {
    if (tempExpressionOverride) {
        return tempExpressionOverride;
    }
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
