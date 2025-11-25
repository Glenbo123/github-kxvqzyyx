import { CardData, Habitat, StatKey, Tier, PackTier, LevelReward } from './types';

export const HABITATS: Habitat[] = ['land', 'sea', 'air', 'arctic', 'underground', 'cosmic'];

export const STAT_TYPES: Record<StatKey, 'power' | 'defense' | 'agility'> = {
  weapon: 'power', ferocity: 'power',
  size: 'defense', armour: 'defense',
  speed: 'agility', intel: 'agility'
};

export const TYPE_ADV = { power: 'defense', defense: 'agility', agility: 'power' };

export const BIOME_MOD: Record<string, Partial<Record<Habitat, number>>> = {
  land: { land: 10, underground: 5, arctic: -5, sea: -10 },
  sea: { sea: 10, arctic: 5, land: -5 },
  air: { air: 10, land: 5, underground: -5 },
  arctic: { arctic: 10, sea: 5, land: -5 },
  underground: { underground: 10, land: 5, air: -5 },
  cosmic: { cosmic: 15 }
};

export const MATCH_CONFIG = {
  MAX_ROUNDS: 5,
  TURN_TIMER_MS: 30000,
  OVERDRIVE_WIN_GAIN: 40,
  OVERDRIVE_LOSS_GAIN: 10,
  OVERDRIVE_BOOST: 25,
  BONUS_STAR_WIN: 1
};

// --- PLAYER PROGRESSION ---

export const PLAYER_LEVEL_CONFIG = {
  BASE_XP_CAP: 100,
  XP_SCALING: 50,
  XP_WIN: 10,
  XP_LOSS: 2
};

export const MILESTONE_REWARDS: Record<number, LevelReward> = {
  2: { type: 'STARS', value: 5, desc: '5 Bonus Stars' },
  3: { type: 'CARD', value: 1, tier: 'common', desc: 'Random Common Creature' },
  4: { type: 'STARS', value: 10, desc: '10 Bonus Stars' },
  5: { type: 'PACK', value: 'standard', desc: 'Standard Pack' },
  6: { type: 'CARD', value: 1, tier: 'rare', desc: 'Random Rare Creature' },
  7: { type: 'STARS', value: 15, desc: '15 Bonus Stars' },
  8: { type: 'CARD', value: 1, tier: 'rare', desc: 'Random Rare Creature' },
  9: { type: 'STARS', value: 20, desc: '20 Bonus Stars' },
  10: { type: 'PACK', value: 'elite', desc: 'Elite Pack' },
};

export const PACK_TIERS: Record<string, PackTier> = {
  standard: {
    id: "standard",
    name: "Standard Pack",
    cost: 6,
    cardsPerPack: 3,
    series: "SERIES 1",
    color: "emerald",
    hexColor: "#10b981",
    gradient: "from-emerald-400 to-emerald-600",
    rarityWeights: {
      common: 80,
      rare: 15,
      mythic: 4.5,
      cosmic: 0.5,
    },
  },
  elite: {
    id: "elite",
    name: "Elite Pack",
    cost: 12,
    cardsPerPack: 3,
    series: "SERIES 2",
    color: "blue",
    hexColor: "#3b82f6",
    gradient: "from-blue-400 to-indigo-600",
    rarityWeights: {
      common: 45,
      rare: 40,
      mythic: 12,
      cosmic: 3,
    },
  },
  mythic: {
    id: "mythic",
    name: "Mythic Pack",
    cost: 20,
    cardsPerPack: 3,
    series: "SERIES 3",
    color: "red",
    hexColor: "#ef4444",
    gradient: "from-red-500 to-rose-700",
    rarityWeights: {
      common: 15,
      rare: 35,
      mythic: 40,
      cosmic: 10,
    },
  },
  cosmic: {
    id: "cosmic",
    name: "Cosmic Pack",
    cost: 30,
    cardsPerPack: 3,
    series: "OMEGA",
    color: "fuchsia",
    hexColor: "#d946ef",
    gradient: "from-fuchsia-500 to-purple-700",
    rarityWeights: {
      mythic: 60,
      cosmic: 40,
    },
  },
};

// --- EVOLUTION & XP CONSTANTS ---

export const MAX_LEVELS: Record<Tier, number> = {
  common: 5,
  rare: 10,
  mythic: 15,
  cosmic: 20
};

export const XP_PER_LEVEL = 20; 

// Cost to Evolve: [Stars, Duplicates]
export const EVO_COSTS: Record<Tier, [number, number]> = {
  common: [5, 1],
  rare: [10, 2],
  mythic: [15, 3],
  cosmic: [20, 4]
};

// Hybrid Constants
export const HYBRID_COST_STARS = 15;
export const HYBRID_COST_GENERIC_DUPE = 3;

// --- PROMPT BUILDER ---

function buildCreaturePrompt(
  name: string,
  tier: string,
  habitat: string,
  designNotes: string
): string {
  return [
    `Monster Hunter concept art of a creature called ${name}`,
    `Design: ${designNotes}`,
    `Biome: ${habitat} environment`,
    `Tier: ${tier} creature`,
    `Art style: semi-realistic Monster Hunter-style concept art, Capcom-like digital painting`,
    `dynamic action pose, dramatic lighting, detailed textures, high resolution`,
    `no borders, no frames, no text, no typography, no signature, no watermark, no trading card layout, clean composition`
  ].join(', ');
}

let cid = 0;
// Stats Order: Size, Speed, Armour, Weapon, Intel, Ferocity
const c = (
    name: string, 
    tier: any, 
    hab: any, 
    s: number[], 
    abName: string, 
    abDesc: string,
    designNotes: string,
    manualImage?: string 
): CardData => {
    const prompt = buildCreaturePrompt(name, tier, hab, designNotes);
    
    const imgUrl = manualImage 
        ? (manualImage.startsWith('http') ? manualImage : `/creatures/${manualImage}`) 
        : `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=600&height=800&nologo=true&seed=${cid*999}`;

    return {
        id: `c_${++cid}`, name, tier, habitat: hab,
        stats: { size:s[0], speed:s[1], armour:s[2], weapon:s[3], intel:s[4], ferocity:s[5] },
        ability: { id: abName, desc: abDesc },
        designNotes,
        prompt,
        img: imgUrl
    };
};

export const ROSTER: CardData[] = [
    // --- LAND (12) ---
    c('Saberfang Panther', 'rare', 'land', [60, 95, 40, 90, 70, 85], 'blood_scent', 'Gains +10 to Weapon & Ferocity stats.', 
      'sleek muscular panther with oversized serrated saber teeth, bioluminescent markings',
      'Saberfang-Panther.png'), // Manual Image
    
    c('Thunder Rhino', 'rare', 'land', [100, 30, 95, 80, 20, 85], 'trample', 'Automatically wins clashes if Size is equal.', 
      'massive rhinoceros with crackling electrical horns, thick armored plating'),
    
    c('Ashen Boar', 'common', 'land', [60, 50, 50, 60, 30, 70], 'rage', 'Gains +20 Stats if losing by a small margin (<15).', 
      'wild boar with smoking charcoal fur and burning embers in its mane'),
    
    c('Stoneback Gorilla', 'rare', 'land', [95, 40, 100, 85, 50, 70], 'smash', 'Has a 40% chance to land a Critical Hit with Weapon.', 
      'massive silverback gorilla with huge cracked stone boulders and jagged rock plates fused across its back and shoulders, natural stone armour, heavy and imposing'),
    
    c('Dire Wolverine', 'rare', 'land', [40, 80, 50, 90, 60, 95], 'rage', 'Gains +20 Stats if losing by a small margin (<15).', 
      'oversized wolverine with metallic bone claws and matted fur, aggressive stance'),
    
    c('Terrathorn Stag', 'common', 'land', [70, 75, 40, 55, 60, 50], 'teamwork', 'Passively adds +5 to all stats.', 
      'majestic stag with antlers made of twisted thorny vines and roots'),
    
    c('Sandcrawler Lizard', 'common', 'land', [30, 70, 40, 40, 50, 40], 'pack', 'Support unit: Adds +5 to stats.', 
      'desert lizard with camouflaged scales and spiny frills, crawling in sand'),
    
    c('Ironclaw Molebear', 'mythic', 'land', [90, 45, 100, 90, 60, 90], 'immortal', 'Damage taken is capped at 10 points max.', 
      'hybrid of bear and mole with shovel-like iron claws and steel-reinforced fur'),
    
    c('Blight Hyena', 'common', 'land', [50, 65, 30, 50, 40, 60], 'pack', 'Support unit: Adds +5 to stats.', 
      'scavenger hyena with green toxic drool and patchy diseased fur'),
    
    c('Prime Elk Guardian', 'rare', 'land', [85, 60, 70, 70, 80, 60], 'teamwork', 'Passively adds +5 to all stats.', 
      'ancient elk with glowing runes on its antlers, moss growing on fur'),
    
    c('Venomspike Porcupine', 'common', 'land', [30, 40, 85, 60, 30, 50], 'rage', 'Gains +20 Stats if losing by a small margin (<15).', 
      'large porcupine with dripping purple venomous quills'),
    
    c('Titan Armadillo', 'rare', 'land', [70, 25, 110, 50, 40, 40], 'trample', 'Automatically wins clashes if Size is equal.', 
      'armadillo with impenetrable hexagonal metallic shell plating'),

    // --- SEA (12) ---
    c('Abyssal Ray', 'rare', 'sea', [70, 85, 30, 70, 90, 50], 'snatch', 'Gains +15 stats against Small enemies (Size < 50).', 
      'manta ray with translucent skin revealing glowing internal organs, deep sea bioluminescence'),
    
    c('Krill Reaper', 'common', 'sea', [10, 80, 20, 40, 30, 60], 'pack', 'Support unit: Adds +5 to stats.', 
      'giant predatory shrimp with scythe-like claws'),
    
    c('Crimson Leviathan', 'mythic', 'sea', [110, 50, 90, 95, 80, 95], 'trample', 'Automatically wins clashes if Size is equal.', 
      'colossal red sea serpent with hardened scales and dorsal fins'),
    
    c('Frostscale Narwhal', 'rare', 'sea', [80, 60, 70, 90, 60, 60], 'frost', 'Gains bonus stats in Arctic environments.', 
      'narwhal with a horn made of jagged blue ice, frost covering its skin'),
    
    c('Electric Barracuda', 'rare', 'sea', [40, 100, 30, 85, 50, 80], 'blood_scent', 'Gains +10 to Weapon & Ferocity stats.', 
      'sleek fish pulsating with yellow lightning arcs, sharp teeth'),
    
    c('Hydro Serpent', 'rare', 'sea', [70, 95, 45, 80, 75, 75], 'smash', 'Has a 40% chance to land a Critical Hit with Weapon.', 
      'agile water dragon made of shifting liquid currents'),
    
    c('Reef Titan Crab', 'rare', 'sea', [95, 20, 100, 85, 40, 60], 'immortal', 'Damage taken is capped at 10 points max.', 
      'massive crab with a coral reef growing on its shell'),
    
    c('Inkborn Cuttlelord', 'rare', 'sea', [50, 70, 40, 60, 100, 50], 'entropy', 'Randomly swings stats by +/- 5 points.', 
      'cuttlefish with hypnotic color-shifting patterns and eldritch tentacles'),
    
    c('Tidebreaker Turtle', 'common', 'sea', [80, 20, 95, 40, 50, 30], 'teamwork', 'Passively adds +5 to all stats.', 
      'sea turtle with a shell shaped like a wave breaker, barnacles attached'),
    
    c('Void Angler', 'mythic', 'sea', [70, 60, 60, 100, 85, 95], 'blood_scent', 'Gains +10 to Weapon & Ferocity stats.', 
      'monstrous anglerfish where the lure is a mini black hole, terrifying teeth'),
    
    c('Tsunami Dolphin', 'common', 'sea', [50, 90, 40, 50, 80, 40], 'pack', 'Support unit: Adds +5 to stats.', 
      'streamlined dolphin surrounded by rushing water trails'),
    
    c('Maelstrom Squid', 'rare', 'sea', [65, 70, 30, 80, 80, 70], 'snatch', 'Gains +15 stats against Small enemies (Size < 50).', 
      'giant squid generating a whirlpool vortex around its body'),

    // --- AIR (10) ---
    c('Tempest Hawk', 'rare', 'air', [30, 105, 30, 75, 70, 80], 'dive', 'Gains +10 stats during the First Round.', 
      'hawk with feathers that look like storm clouds, lightning in eyes'),
    
    c('Ironbeak Vulture', 'common', 'air', [50, 60, 40, 50, 50, 50], 'pack', 'Support unit: Adds +5 to stats.', 
      'vulture with a rusted metallic beak and mechanical wing prosthetics'),
    
    c('Sunstreak Parrot', 'common', 'air', [20, 85, 20, 30, 70, 30], 'teamwork', 'Passively adds +5 to all stats.', 
      'parrot with plumage that glows like solar flares'),
    
    c('Nightglide Batlord', 'rare', 'air', [40, 95, 30, 70, 80, 75], 'blood_scent', 'Gains +10 to Weapon & Ferocity stats.', 
      'giant bat with leather wings spanning wide, dark aura'),
    
    c('Storm Drakelet', 'rare', 'air', [60, 85, 60, 85, 65, 80], 'dive', 'Gains +10 stats during the First Round.', 
      'small dragon with crackling thunder energy, fast flight pose'),
    
    c('Sylph Falcon', 'common', 'air', [25, 100, 20, 55, 60, 50], 'dive', 'Gains +10 stats during the First Round.', 
      'semi-transparent wind spirit in the shape of a falcon'),
    
    c('Thunderwing Locust', 'common', 'air', [10, 75, 30, 40, 20, 60], 'pack', 'Support unit: Adds +5 to stats.', 
      'giant locust with vibrating wings creating soundwaves'),
    
    c('Shadow Harrier', 'rare', 'air', [40, 95, 30, 80, 75, 70], 'snatch', 'Gains +15 stats against Small enemies (Size < 50).', 
      'bird of prey made of living shadows and smoke'),
    
    c('Pyre Phoenix', 'mythic', 'air', [70, 90, 60, 95, 90, 85], 'immortal', 'Damage taken is capped at 10 points max.', 
      'legendary bird made of pure fire, rebirth ashes falling'),
    
    c('Gravikite Owl', 'rare', 'air', [40, 70, 50, 60, 95, 50], 'snatch', 'Gains +15 stats against Small enemies (Size < 50).', 
      'owl with purple gravity-distorting feathers, floating debris nearby'),

    // --- ARCTIC (8) ---
    c('Blizzard Lynx', 'rare', 'arctic', [50, 95, 40, 80, 70, 80], 'frost', 'Gains bonus stats in Arctic environments.', 
      'lynx made of packed snow and ice crystals, piercing blue eyes'),
    
    c('Glacier Yak', 'common', 'arctic', [95, 35, 85, 60, 40, 50], 'teamwork', 'Passively adds +5 to all stats.', 
      'hulking yak with thick white fur and horns made of blue glacier ice'),
    
    c('Icejaw Seal', 'common', 'arctic', [70, 50, 70, 50, 50, 40], 'frost', 'Gains bonus stats in Arctic environments.', 
      'seal with a reinforced jaw of jagged ice shards'),
    
    c('Frostbite Wolf', 'rare', 'arctic', [55, 85, 45, 75, 75, 75], 'pack', 'Support unit: Adds +5 to stats.', 
      'wolf with frozen breath mist, icicles hanging from fur'),
    
    c('Snowstalker Tiger', 'rare', 'arctic', [70, 90, 50, 90, 65, 90], 'blood_scent', 'Gains +10 to Weapon & Ferocity stats.', 
      'white tiger with pale stripes, camouflaged in snow'),
    
    c('Polar Kraken Pup', 'mythic', 'arctic', [95, 50, 80, 90, 70, 85], 'trample', 'Automatically wins clashes if Size is equal.', 
      'cephalopod adapting to land, white rubbery skin, breaking through ice'),
    
    c('Tundra Mammoth', 'mythic', 'arctic', [110, 25, 100, 90, 60, 70], 'trample', 'Automatically wins clashes if Size is equal.', 
      'ancient woolly mammoth, immense tusks, blizzard background'),
    
    c('Crystal Spine Fox', 'rare', 'arctic', [30, 95, 50, 60, 90, 50], 'entropy', 'Randomly swings stats by +/- 5 points.', 
      'fox with crystalline growth along its spine, refracting light'),

    // --- UNDERGROUND (6) ---
    c('Ghoul Mole', 'common', 'underground', [40, 50, 60, 50, 40, 60], 'teamwork', 'Passively adds +5 to all stats.', 
      'undead mole with exposed bone claws, digging in graveyard soil'),
    
    c('Chasm Wyrmling', 'rare', 'underground', [80, 60, 70, 85, 50, 80], 'heat', 'Gains bonus stats in Land/Underground.', 
      'blind worm creature with gaping maw, sensing vibrations'),
    
    c('Gravemud Toad', 'common', 'underground', [30, 30, 75, 50, 40, 50], 'rage', 'Gains +20 Stats if losing by a small margin (<15).', 
      'toad covered in sticky mud and tombstones'),
    
    c('Boulder Scorpion', 'rare', 'underground', [50, 70, 90, 80, 60, 75], 'snatch', 'Gains +15 stats against Small enemies (Size < 50).', 
      'scorpion with a tail ending in a heavy granite boulder'),
    
    c('Caveback Spider', 'common', 'underground', [40, 75, 30, 60, 60, 60], 'pack', 'Support unit: Adds +5 to stats.', 
      'spider carrying a stalactite cluster on its back'),
    
    c('Lava Crawler Scarab', 'rare', 'underground', [20, 60, 95, 70, 50, 70], 'heat', 'Gains bonus stats in Land/Underground.', 
      'beetle with a shell of cooling magma, glowing orange cracks'),

    // --- COSMIC (8) ---
    c('Astral Minotaur', 'mythic', 'cosmic', [95, 70, 80, 95, 70, 90], 'trample', 'Automatically wins clashes if Size is equal.', 
      'minotaur made of constellations and star dust, transparent body'),
    
    c('Nebula Seraph', 'cosmic', 'cosmic', [80, 100, 80, 90, 100, 80], 'entropy', 'Randomly swings stats by +/- 5 points.', 
      'multi-winged angel entity composed of colorful nebula gas'),
    
    c('Starforge Golem', 'mythic', 'cosmic', [100, 40, 100, 90, 80, 60], 'immortal', 'Damage taken is capped at 10 points max.', 
      'golem constructed from pieces of a dyson sphere and solar panels'),
    
    c('Quantum Hydra', 'cosmic', 'cosmic', [110, 80, 85, 100, 95, 100], 'rage', 'Gains +20 Stats if losing by a small margin (<15).', 
      'hydra existing in multiple dimensions simultaneously, glitch effect'),
    
    c('Judge Sphinx', 'mythic', 'cosmic', [80, 75, 70, 85, 100, 70], 'snatch', 'Gains +15 stats against Small enemies (Size < 50).', 
      'gold and obsidian sphinx floating in space, geometric halos'),
    
    c('Entropy Mantis', 'cosmic', 'cosmic', [60, 105, 60, 100, 90, 95], 'entropy', 'Randomly swings stats by +/- 5 points.', 
      'praying mantis tearing through the fabric of reality, purple rift'),
    
    c('Black Hole Wraith', 'cosmic', 'cosmic', [70, 95, 50, 105, 95, 90], 'blood_scent', 'Gains +10 to Weapon & Ferocity stats.', 
      'ghostly figure revolving around a central singularity event'),
    
    c('Solar Basilisk', 'cosmic', 'cosmic', [90, 85, 85, 95, 80, 95], 'heat', 'Gains bonus stats in Land/Underground.', 
      'basilisk serpent bathing in the heat of a nearby sun, golden scales')
];