export type Habitat = 'land' | 'sea' | 'air' | 'arctic' | 'underground' | 'cosmic';
export type StatKey = 'size' | 'speed' | 'armour' | 'weapon' | 'intel' | 'ferocity';
export type Tier = 'common' | 'rare' | 'mythic' | 'cosmic';
export type AppMode = 'BATTLE' | 'DECK' | 'PACKS';
export type PlayerId = 'PLAYER' | 'CPU';

export interface Ability {
  id: string;
  desc: string;
}

export interface CardData {
  id: string;
  name: string;
  tier: Tier;
  habitat: Habitat;
  stats: Record<StatKey, number>;
  ability: Ability;
  img: string;
  designNotes?: string;
  prompt?: string;
  isHybrid?: boolean;
  isEvolved?: boolean;
}

export interface CollectionItem {
  xp: number;
  duplicates: number;
  evolved?: boolean;
  isNew?: boolean;
  imageVariant?: number;
}

export interface PlayerProfile {
  level: number;
  xp: number;
}

export interface LevelReward {
  type: 'STARS' | 'PACK' | 'CARD';
  value: number | string; // amount of stars, packId, or cardId/count
  tier?: Tier; // for random card reward
  desc: string;
}

export interface Env {
  name: string;
  type: Habitat;
}

export interface RoundResult {
  round: number;
  winner: PlayerId | 'DRAW';
  statChosen: StatKey;
  chooser: PlayerId;
  pVal: number;
  cVal: number;
}

export interface MatchState {
  currentRound: number;
  maxRounds: number;
  startingPlayer: PlayerId; // Outcome of coin flip
  activePlayer: PlayerId;   // Who chooses the stat this round

  pScore: number;
  cScore: number;

  pHand: string[];
  cHand: CardData[];
  usedP: string[];
  usedC: number[];
  
  env: Env;
  overdrive: number;
  odActive: boolean;
  
  logs: string[];
  history: RoundResult[];
}

export interface TurnState {
  phase: 'PICK_CARD' | 'PICK_STAT' | 'WAIT_CPU' | 'RESULT';
  pCardId: string | null;
  cIndex: number | null;
  selectedStat: StatKey | null;
  result: {
    winner: PlayerId | 'DRAW';
    pVal: number;
    cVal: number;
  } | null;
}

export interface PackTier {
  id: string;
  name: string;
  cost: number;
  cardsPerPack: number;
  series: string;
  color: string;
  hexColor: string;
  gradient: string;
  rarityWeights: Partial<Record<Tier, number>>;
}

export type TutorialStep = 'welcome' | 'deck_select' | 'battle_intro' | 'pick_card' | 'pick_stat' | 'battle_result' | 'collection' | 'packs' | 'complete';

export interface TutorialState {
  enabled: boolean;
  currentStep: TutorialStep;
  completed: boolean;
  skipped: boolean;
}