import React, { useState, useEffect } from 'react';
import { AppMode, CollectionItem, MatchState, CardData, PlayerProfile, LevelReward, TutorialStep } from './types';
import { ROSTER, HABITATS, EVO_COSTS, HYBRID_COST_GENERIC_DUPE, HYBRID_COST_STARS, PLAYER_LEVEL_CONFIG, MILESTONE_REWARDS } from './constants';
import { audioService } from './services/audioService';
import { generateEvolutionStats, generateHybrid, initializeMatch, calculateStarsForMatch, openPack, getPlayerXPCap } from './services/gameLogic';
import { BattleView } from './components/BattleView';
import { DeckView } from './components/DeckView';
import { PackView } from './components/PackView';
import { TutorialOverlay } from './components/TutorialOverlay';
import { HelpPanel } from './components/HelpPanel';

const STORAGE_KEY = 'ce_save_v3_evo';
const TUTORIAL_KEY = 'ce_tutorial_completed';

const App: React.FC = () => {
  const [started, setStarted] = useState(false);
  const [mode, setMode] = useState<AppMode>('DECK');
  const [stars, setStars] = useState(10);
  const [collection, setCollection] = useState<Record<string, CollectionItem>>({});
  const [deck, setDeck] = useState<string[]>([]);
  const [match, setMatch] = useState<MatchState | null>(null);

  // Custom Cards Registry (Hybrids)
  const [customCards, setCustomCards] = useState<CardData[]>([]);

  // Player Progression
  const [playerProfile, setPlayerProfile] = useState<PlayerProfile>({ level: 1, xp: 0 });
  const [pendingReward, setPendingReward] = useState<LevelReward | null>(null);

  // Tutorial System
  const [tutorialEnabled, setTutorialEnabled] = useState(false);
  const [tutorialStep, setTutorialStep] = useState<TutorialStep>('welcome');

  // Combined Roster (Static + Custom)
  const fullRoster = [...ROSTER, ...customCards];

  // Helper to safely add cards (used in purchase, rewards, hybrids)
  const addCardsToCollectionHelper = (newCards: CardData[]) => {
      setCollection(prev => {
          const next = { ...prev };
          newCards.forEach(c => {
              const id = c.id;
              if (next[id]) {
                  next[id].duplicates = (next[id].duplicates || 0) + 1;
              } else {
                  next[id] = { xp: 0, duplicates: 0, isNew: true };
              }
          });
          return next;
      });
  };

  // Load Save
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    const tutorialCompleted = localStorage.getItem(TUTORIAL_KEY);
    let loaded = false;

    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (typeof data.stars === 'number') setStars(data.stars);

        if (data.collection && typeof data.collection === 'object' && !Array.isArray(data.collection)) {
            setCollection(data.collection);
            loaded = true;
        }

        if (Array.isArray(data.deck)) setDeck(data.deck);
        if (Array.isArray(data.customCards)) setCustomCards(data.customCards);
        if (data.playerProfile) setPlayerProfile(data.playerProfile);

      } catch (e) {
        console.error("Save Corrupt", e);
      }
    }

    if (!loaded) {
        const initialCol: Record<string, CollectionItem> = {};
        ROSTER.slice(0, 6).forEach(r => initialCol[r.id] = { xp: 0, duplicates: 0 });
        setCollection(initialCol);
    }

    if (!tutorialCompleted) {
        setTutorialEnabled(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto Save
  useEffect(() => {
    if (!started) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ stars, collection, deck, customCards, playerProfile }));
  }, [stars, collection, deck, customCards, playerProfile, started]);

  const handleStart = () => {
    setStarted(true);
    audioService.init();
    audioService.play('click');
  };

  const startMatch = () => {
    if (deck.length !== 5) { alert("Select 5 units first!"); return; }
    
    // New Match Logic with 5 Rounds and Coin Flip
    const envType = HABITATS[Math.floor(Math.random() * HABITATS.length)];
    const newMatch = initializeMatch(deck, fullRoster, envType);
    
    setMatch(newMatch);
    setMode('BATTLE');
  };

  const handleEndMatch = () => {
    if (!match) return;

    // 1. Calculate and Award Stars
    const starsEarned = calculateStarsForMatch(match);
    setStars(s => s + starsEarned);

    const outcome = match.pScore > match.cScore ? 'VICTORY' : 'DEFEAT';
    alert(`${outcome}! Earned ${starsEarned} Stars.`);

    // 2. Award Creature XP
    setCollection(prev => {
        const next = { ...prev };
        deck.forEach(id => {
            if (next[id]) {
                const xpGain = (match.pScore > match.cScore) ? 20 : 10;
                next[id].xp += xpGain;
            }
        });
        return next;
    });

    // 3. Award Player XP & Check Milestones
    const matchXp = (match.pScore > match.cScore) ? PLAYER_LEVEL_CONFIG.XP_WIN : PLAYER_LEVEL_CONFIG.XP_LOSS;
    
    setPlayerProfile(prev => {
        let { level, xp } = prev;
        xp += matchXp;
        let cap = getPlayerXPCap(level);
        
        let levelledUp = false;
        let reward: LevelReward | null = null;

        while (xp >= cap) {
            xp -= cap;
            level++;
            levelledUp = true;
            cap = getPlayerXPCap(level);
            
            // Determine Reward
            if (MILESTONE_REWARDS[level]) {
                reward = MILESTONE_REWARDS[level];
            } else if (level % 5 === 0) {
                 // Recurring reward every 5 levels past 10
                 reward = { type: 'PACK', value: 'elite', desc: 'Elite Pack' };
            } else {
                 reward = { type: 'STARS', value: 5, desc: '5 Bonus Stars' };
            }
        }

        if (levelledUp && reward) {
            // Apply Reward logic immediately
            if (reward.type === 'STARS') setStars(s => s + (reward!.value as number));
            if (reward.type === 'PACK') {
                const newCards = openPack(reward.value as string, fullRoster);
                addCardsToCollectionHelper(newCards);
            }
            if (reward.type === 'CARD') {
                 const pool = fullRoster.filter(c => c.tier === reward!.tier);
                 if(pool.length > 0) {
                     const card = pool[Math.floor(Math.random() * pool.length)];
                     addCardsToCollectionHelper([card]);
                 }
            }
            // Trigger Modal UI
            setPendingReward({ ...reward, value: reward.type === 'CARD' ? '1 New Creature' : reward.value });
            audioService.play('win');
        }

        return { level, xp };
    });

    setMatch(null);
    setMode('DECK');
  };

  // Updated Purchase to use OpenPack logic
  const handlePurchase = (cost: number, tierId: string): any[] => {
      // Deduct Stars
      setStars(s => Math.max(0, s - cost));
      // Generate Cards
      const newCards = openPack(tierId, fullRoster);
      // Add to Collection
      addCardsToCollectionHelper(newCards);
      
      return newCards;
  };

  const handleMarkSeen = (id: string) => {
    setCollection(prev => {
        if (!prev[id]?.isNew) return prev;
        return {
            ...prev,
            [id]: { ...prev[id], isNew: false }
        };
    });
  };

  const handleRegenerateImage = (id: string) => {
      setCollection(prev => {
          if (!prev[id]) return prev;
          return {
              ...prev,
              [id]: { ...prev[id], imageVariant: (prev[id].imageVariant || 0) + 1 }
          };
      });
      audioService.play('click');
  };

  const handleEvolve = (id: string) => {
      const card = fullRoster.find(c => c.id === id);
      const item = collection[id];
      if (!card || !item) return;

      const [starCost, dupeCost] = EVO_COSTS[card.tier];
      
      if (stars < starCost) { alert("Insufficient Stars"); return; }
      if (item.duplicates < dupeCost) { alert("Insufficient Duplicates"); return; }

      // Pay Cost
      setStars(s => s - starCost);
      setCollection(prev => ({
          ...prev,
          [id]: { ...prev[id], duplicates: prev[id].duplicates - dupeCost, evolved: true }
      }));
      
      audioService.play('win');
  };

  const handleHybridise = (baseId: string, partnerId: string) => {
      const base = fullRoster.find(c => c.id === baseId);
      const partner = fullRoster.find(c => c.id === partnerId);
      if (!base || !partner) return;

      // Check generic dupes cost
      let totalDupes = 0;
      Object.values(collection).forEach((i: CollectionItem) => totalDupes += (i.duplicates || 0));
      
      if (stars < HYBRID_COST_STARS) { alert("Insufficient Stars"); return; }
      if (totalDupes < HYBRID_COST_GENERIC_DUPE) { alert("Insufficient Genetic Material (Duplicates)"); return; }

      // Pay Costs
      setStars(s => s - HYBRID_COST_STARS);
      
      // Consume Duplicates (Simple greedy consumption)
      setCollection(prev => {
          const next = { ...prev };
          let needed = HYBRID_COST_GENERIC_DUPE;
          const allIds = Object.keys(next);
          for (const id of allIds) {
              while (next[id].duplicates > 0 && needed > 0) {
                  next[id].duplicates--;
                  needed--;
              }
              if (needed === 0) break;
          }
          return next;
      });

      // Generate Hybrid
      const hybrid = generateHybrid(base, partner);
      setCustomCards(prev => [...prev, hybrid]);
      
      setCollection(prev => ({
          ...prev,
          [hybrid.id]: { xp: 0, duplicates: 0, isNew: true }
      }));

      audioService.play('reveal');
      alert(`HYBRID CREATED: ${hybrid.name}`);
  };

  const handleTutorialNext = () => {
    const tutorialSequence: TutorialStep[] = ['welcome', 'deck_select', 'battle_intro', 'pick_card', 'pick_stat', 'battle_result', 'collection', 'packs', 'complete'];
    const currentIdx = tutorialSequence.indexOf(tutorialStep);
    if (currentIdx < tutorialSequence.length - 1) {
      setTutorialStep(tutorialSequence[currentIdx + 1]);
      if (tutorialSequence[currentIdx + 1] === 'deck_select') setMode('DECK');
      if (tutorialSequence[currentIdx + 1] === 'collection') setMode('DECK');
      if (tutorialSequence[currentIdx + 1] === 'packs') setMode('PACKS');
    } else {
      setTutorialEnabled(false);
      localStorage.setItem(TUTORIAL_KEY, 'true');
    }
  };

  const handleTutorialSkip = () => {
    setTutorialEnabled(false);
    localStorage.setItem(TUTORIAL_KEY, 'true');
  };

  if (!started) {
    return (
      <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-center p-6 text-center text-white">
        <h1 className="text-4xl md:text-6xl font-tech font-bold mb-2">CREATURE <span className="text-blue-500">EVO</span></h1>
        <p className="text-slate-400 mb-8 tracking-widest uppercase text-xs md:text-sm">Tactical Bio-Warfare Simulation</p>
        <button 
            onClick={handleStart}
            className="bg-blue-600/20 border border-blue-500 text-blue-100 px-10 py-4 rounded-full text-xl font-bold shadow-[0_0_30px_rgba(59,130,246,0.4)] animate-pulse hover:bg-blue-600/40 transition-all font-tech"
        >
            INITIALIZE SYSTEM
        </button>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-slate-950 text-slate-200 bg-grid-anim font-sans overflow-hidden">
        {/* Tutorial Overlay */}
        <TutorialOverlay
          step={tutorialStep}
          onNext={handleTutorialNext}
          onSkip={handleTutorialSkip}
          isVisible={tutorialEnabled && started}
        />

        {/* Level Up Reward Overlay */}
        {pendingReward && (
            <div className="fixed inset-0 z-[100] bg-black/90 flex flex-col items-center justify-center animate-fade-in-up">
                <div className="text-yellow-400 font-tech text-6xl font-bold mb-2 animate-bounce">LEVEL UP!</div>
                <div className="text-white text-2xl font-bold mb-8">You reached Level {playerProfile.level}</div>
                
                <div className="bg-slate-800 p-8 rounded-2xl border-2 border-yellow-500 shadow-[0_0_50px_rgba(234,179,8,0.3)] flex flex-col items-center">
                    <div className="text-slate-400 uppercase tracking-widest text-sm mb-2">Reward Acquired</div>
                    <div className="text-4xl mb-4">{pendingReward.type === 'STARS' ? '★' : (pendingReward.type === 'PACK' ? '📦' : '🃏')}</div>
                    <div className="text-2xl font-black text-white uppercase">{pendingReward.desc}</div>
                    <div className="text-lg text-yellow-400 font-bold mt-1">
                        {pendingReward.type === 'STARS' ? `+${pendingReward.value}` : ''}
                    </div>
                </div>

                <button 
                    onClick={() => setPendingReward(null)}
                    className="mt-12 bg-white text-black px-12 py-3 rounded-full font-tech font-bold text-xl hover:scale-105 transition-transform"
                >
                    CLAIM REWARD
                </button>
            </div>
        )}

      <header className="h-14 glass-panel border-b-0 flex items-center justify-between px-4 shrink-0 z-50 relative">
        <div className="flex items-center gap-3">
            <button className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center shadow-[0_0_10px_rgba(37,99,235,0.5)] cursor-pointer hover:bg-blue-500" onClick={() => audioService.toggleMute()}>
                <span className="text-sm">🔊</span>
            </button>
            <h1 className="text-xl font-tech font-bold leading-none tracking-wider text-white">CREATURE <span className="text-blue-500">EVO</span></h1>
        </div>
        
        {/* Updated Right Header Section */}
        <div className="flex items-center gap-4">
             {/* Player Level Bar */}
            <div className="hidden md:flex flex-col items-end w-32">
                <div className="text-[9px] text-blue-400 font-bold tracking-wider mb-0.5">Lvl {playerProfile.level}</div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                     <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${(playerProfile.xp / getPlayerXPCap(playerProfile.level)) * 100}%` }}></div>
                </div>
                <div className="text-[8px] text-slate-500 font-mono mt-0.5">{playerProfile.xp}/{getPlayerXPCap(playerProfile.level)} XP</div>
            </div>

            <div className="flex flex-col items-end">
                <div className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">Credits</div>
                <div className="flex items-center gap-1 text-yellow-400 font-tech text-lg font-bold leading-none">
                    <span>★</span><span>{stars}</span>
                </div>
            </div>
        </div>
      </header>

      <main className="flex-grow relative overflow-hidden">
        {mode === 'BATTLE' && match && (
            <BattleView match={match} setMatch={setMatch} onEndMatch={handleEndMatch} collection={collection} fullRoster={fullRoster} />
        )}
        {mode === 'DECK' && (
            <DeckView 
                collection={collection} 
                deck={deck} 
                setDeck={setDeck} 
                onDeploy={startMatch} 
                fullRoster={fullRoster}
                onEvolve={handleEvolve}
                onHybridise={handleHybridise}
                onMarkSeen={handleMarkSeen}
                onRegenerateImage={handleRegenerateImage}
                stars={stars}
            />
        )}
        {mode === 'PACKS' && (
            <PackView stars={stars} onPurchase={handlePurchase} />
        )}
      </main>

      <nav className="h-16 glass-panel border-t border-slate-700 flex justify-center items-center gap-10 md:gap-16 shrink-0 z-50">
        <button
            onClick={() => {
                if (match) setMode('BATTLE');
                else startMatch();
            }}
            className={`nav-item flex flex-col items-center gap-1 transition-all ${mode === 'BATTLE' ? 'text-blue-500 opacity-100' : 'opacity-50 hover:opacity-80'}`}
        >
            <span className="text-xl">⚔️</span><span className="text-[9px] font-bold uppercase tracking-wider">Battle</span>
        </button>
        <button onClick={() => mode !== 'BATTLE' && setMode('DECK')} className={`nav-item flex flex-col items-center gap-1 transition-all ${mode === 'DECK' ? 'text-blue-500 opacity-100' : 'opacity-50 hover:opacity-80'} ${mode === 'BATTLE' ? 'cursor-not-allowed opacity-30' : ''}`}>
            <span className="text-xl">🧬</span><span className="text-[9px] font-bold uppercase tracking-wider">Loadout</span>
        </button>
        <button onClick={() => mode !== 'BATTLE' && setMode('PACKS')} className={`nav-item flex flex-col items-center gap-1 transition-all ${mode === 'PACKS' ? 'text-blue-500 opacity-100' : 'opacity-50 hover:opacity-80'} ${mode === 'BATTLE' ? 'cursor-not-allowed opacity-30' : ''}`}>
            <span className="text-xl">📦</span><span className="text-[9px] font-bold uppercase tracking-wider">Supply</span>
        </button>
      </nav>

      {/* Help Panel */}
      {started && <HelpPanel />}
    </div>
  );
};

export default App;