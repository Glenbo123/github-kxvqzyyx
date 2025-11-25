import { CardData, Habitat, StatKey, MatchState, Tier, PlayerId, PackTier } from '../types';
import { BIOME_MOD, STAT_TYPES, XP_PER_LEVEL, MAX_LEVELS, MATCH_CONFIG, PACK_TIERS, ROSTER, PLAYER_LEVEL_CONFIG } from '../constants';

export function getPlayerXPCap(level: number): number {
    return PLAYER_LEVEL_CONFIG.BASE_XP_CAP + ((level - 1) * PLAYER_LEVEL_CONFIG.XP_SCALING);
}

export function getLevelFromXP(xp: number, tier: Tier): { level: number; progress: number; max: number } {
    const maxLevel = MAX_LEVELS[tier];
    const rawLevel = Math.floor(xp / XP_PER_LEVEL) + 1;
    const cappedLevel = Math.min(rawLevel, maxLevel);
    
    // Progress calculation
    let progress = 0;
    if (cappedLevel < maxLevel) {
        progress = (xp % XP_PER_LEVEL) / XP_PER_LEVEL * 100;
    } else {
        progress = 100;
    }

    return { level: cappedLevel, progress, max: maxLevel };
}

export function generateEvolutionStats(card: CardData): Record<StatKey, number> {
    const newStats = { ...card.stats };
    (Object.keys(newStats) as StatKey[]).forEach(k => {
        newStats[k] = Math.round(newStats[k] * 1.15); // 15% boost
    });
    return newStats;
}

function buildHybridPrompt(
  hybridName: string,
  dominant: CardData,
  minor: CardData,
  hybridDesignNotes: string,
  newTier: Tier
): string {
  return [
    `Monster Hunter concept art of a hybrid creature called ${hybridName}`,
    `Fusion of: ${dominant.name} and ${minor.name}`,
    `Design: ${hybridDesignNotes}`,
    `Biome: ${dominant.habitat} environment`,
    `Tier: ${newTier} hybrid`,
    `Art style: semi-realistic Monster Hunter-style concept art, Capcom-like digital painting`,
    `dynamic pose, dramatic lighting, detailed textures, high resolution`,
    `no borders, no frames, no text, no typography, no signature, no watermark, no trading card layout`
  ].join(', ');
}

export function generateHybrid(base: CardData, partner: CardData): CardData {
    const sumA = (Object.values(base.stats) as number[]).reduce((a, b) => a + b, 0);
    const sumB = (Object.values(partner.stats) as number[]).reduce((a, b) => a + b, 0);
    const dominant = sumA >= sumB ? base : partner;
    const minor = sumA >= sumB ? partner : base;

    const tiers: Tier[] = ['common', 'rare', 'mythic', 'cosmic'];
    const idxA = tiers.indexOf(base.tier);
    const idxB = tiers.indexOf(partner.tier);
    const maxIdx = Math.max(idxA, idxB);
    const newTier = tiers[Math.min(maxIdx + 1, 3)]; 

    const nameA = dominant.name.split(' ');
    const nameB = minor.name.split(' ');
    const hybridName = `${nameA[0]} ${nameB[nameB.length - 1]}`; 

    const newStats = { ...base.stats };
    (Object.keys(newStats) as StatKey[]).forEach(k => {
        const valA = base.stats[k];
        const valB = partner.stats[k];
        newStats[k] = Math.round(Math.max(valA, valB) * 1.10);
    });

    const newAbility = {
        id: dominant.ability.id,
        desc: `${dominant.ability.desc} & ${minor.ability.desc}`
    };

    const baseDesign = dominant.designNotes || `${dominant.name} features`;
    const minorDesign = minor.designNotes || `${minor.name} features`;
    const hybridDesignNotes = `Main body of ${baseDesign}, fused with traits from ${minorDesign}`;

    const newId = `h_${Date.now()}`;
    const prompt = buildHybridPrompt(hybridName, dominant, minor, hybridDesignNotes, newTier);
    const newImg = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=600&height=800&nologo=true&seed=${newId}`;

    return {
        id: newId,
        name: hybridName,
        tier: newTier,
        habitat: dominant.habitat,
        stats: newStats,
        ability: newAbility,
        img: newImg,
        designNotes: hybridDesignNotes,
        prompt,
        isHybrid: true
    };
}


export function applyBiomeBonus(card: CardData, envType: Habitat, baseVal: number, logs: string[], label: string) {
    const mod = BIOME_MOD[card.habitat]?.[envType] || 0;
    if (mod !== 0) {
        logs.push(`${label}: ${card.name} biome ${mod > 0 ? '+' : ''}${mod}`);
        return baseVal + mod;
    }
    return baseVal;
}

export function applyAbilities(
    card: CardData, 
    owner: 'player' | 'cpu', 
    stat: StatKey, 
    pVal: number, 
    cVal: number, 
    match: MatchState, 
    logs: string[]
) {
    const id = card.ability?.id;
    if (!id) return { pVal, cVal };
    const statType = STAT_TYPES[stat];
    let selfVal = owner === 'player' ? pVal : cVal;
    let oppVal = owner === 'player' ? cVal : pVal;

    // Ability Logic (Same as before)
    switch (id) {
        case 'blood_scent': if (statType === 'power') { selfVal += 10; logs.push(`${owner.toUpperCase()} ${card.name}: Blood Scent (+10)`); } break;
        case 'smash': if (stat === 'weapon' && Math.random() < 0.4) { const bonus = Math.floor(selfVal * 0.5); selfVal += bonus; logs.push(`${owner.toUpperCase()} ${card.name}: CRIT Smash (+${bonus})`); } break;
        case 'rage': if (oppVal > selfVal && (oppVal - selfVal) <= 15) { selfVal += 20; logs.push(`${owner.toUpperCase()} ${card.name}: Rage Comeback (+20)`); } break;
        case 'immortal': if (oppVal > selfVal && (oppVal - selfVal) > 10) { oppVal = selfVal + 10; logs.push(`${owner.toUpperCase()} ${card.name}: Damage Capped (Max 10)`); } break;
        case 'trample': if (stat === 'size' && selfVal === oppVal) { selfVal += 1; logs.push(`${owner.toUpperCase()} ${card.name}: Trample Wins Tie`); } break;
        case 'snatch': if (oppVal <= 50) { selfVal += 15; logs.push(`${owner.toUpperCase()} ${card.name}: Snatch vs Small (+15)`); } break;
        case 'entropy': const s = Math.round((Math.random()*10)-5); const o = Math.round((Math.random()*10)-5); selfVal += s; oppVal += o; logs.push(`${owner.toUpperCase()} ${card.name}: Entropy`); break;
        case 'frost': if(match.env.type === 'arctic') { selfVal += 5; logs.push(`${owner.toUpperCase()} ${card.name}: Deep Freeze (+5)`); } break;
        case 'dive': if(match.currentRound === 1) { selfVal += 10; logs.push(`${owner.toUpperCase()} ${card.name}: First Strike (+10)`); } break;
        case 'heat': if (match.env.type === 'land' || match.env.type === 'underground') { selfVal += 5; logs.push(`${owner.toUpperCase()} ${card.name}: Heat Radiance (+5)`); } break;
        case 'pack': selfVal += 5; logs.push(`${owner.toUpperCase()} ${card.name}: Pack Tactics (+5)`); break;
        case 'teamwork': selfVal += 5; logs.push(`${owner.toUpperCase()} ${card.name}: Teamwork (+5)`); break;
    }

    if (owner === 'player') return { pVal: selfVal, cVal: oppVal };
    return { pVal: oppVal, cVal: selfVal };
}


// --- MATCH LOGIC ---

export function initializeMatch(deck: string[], fullRoster: CardData[], habitat: Habitat): MatchState {
    const starter: PlayerId = Math.random() < 0.5 ? 'PLAYER' : 'CPU';
    const cDeck = [];
    const availableIndices = Array.from({ length: fullRoster.length }, (_, i) => i);
    for (let i = 0; i < 5 && availableIndices.length > 0; i++) {
        const randomIdx = Math.floor(Math.random() * availableIndices.length);
        const selectedIdx = availableIndices[randomIdx];
        cDeck.push(fullRoster[selectedIdx]);
        availableIndices.splice(randomIdx, 1);
    }

    return {
        currentRound: 1,
        maxRounds: MATCH_CONFIG.MAX_ROUNDS,
        startingPlayer: starter,
        activePlayer: starter,
        pScore: 0,
        cScore: 0,
        pHand: [...deck],
        cHand: cDeck,
        usedP: [],
        usedC: [],
        env: { name: `${habitat.toUpperCase()} ZONE`, type: habitat },
        overdrive: 0,
        odActive: false,
        logs: [`Match Started. Zone: ${habitat.toUpperCase()}`, `Coin Flip... ${starter} goes first!`],
        history: []
    };
}

export function nextRound(match: MatchState): MatchState {
    const nextRoundNum = match.currentRound + 1;
    // Allow round > maxRounds here to trigger End Game in UI

    const roundsElapsed = nextRoundNum - 1;
    const isEvenRound = roundsElapsed % 2 === 0;
    const nextActive = isEvenRound
        ? match.startingPlayer
        : (match.startingPlayer === 'PLAYER' ? 'CPU' : 'PLAYER');

    return {
        ...match,
        currentRound: nextRoundNum,
        activePlayer: nextActive
    };
}

export function calculateStarsForMatch(match: MatchState): number {
    const base = match.pScore; // 1 star per round won
    const bonus = match.pScore > match.cScore ? MATCH_CONFIG.BONUS_STAR_WIN : 0;
    return base + bonus;
}

export function openPack(tierId: string, roster: CardData[]): CardData[] {
    const tier = PACK_TIERS[tierId];
    if (!tier) return [];
    
    const pulled: CardData[] = [];
    
    // Helper for weights
    const rollRarity = (weights: Partial<Record<Tier, number>>): Tier => {
        const rand = Math.random() * 100;
        let acc = 0;
        if (weights.common && rand < (acc += weights.common)) return 'common';
        if (weights.rare && rand < (acc += weights.rare)) return 'rare';
        if (weights.mythic && rand < (acc += weights.mythic)) return 'mythic';
        return 'cosmic';
    };

    for(let i=0; i<tier.cardsPerPack; i++) {
        const rarity = rollRarity(tier.rarityWeights);
        const pool = roster.filter(c => c.tier === rarity);
        const finalPool = pool.length > 0 ? pool : roster;
        pulled.push(finalPool[Math.floor(Math.random() * finalPool.length)]);
    }

    return pulled;
}

// Overdrive
export function addOverdrive(match: MatchState, playerWon: boolean): number {
    const gain = playerWon ? MATCH_CONFIG.OVERDRIVE_WIN_GAIN : MATCH_CONFIG.OVERDRIVE_LOSS_GAIN;
    return Math.min(100, match.overdrive + gain);
}