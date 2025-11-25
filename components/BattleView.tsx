import React, { useEffect, useRef, useState } from 'react';
import { CardData, MatchState, TurnState, StatKey, CollectionItem, PlayerId } from '../types';
import { STAT_TYPES, TYPE_ADV, MATCH_CONFIG } from '../constants';
import { CardComponent } from './CardComponent';
import { MatchHistory } from './MatchHistory';
import { audioService } from '../services/audioService';
import { applyBiomeBonus, applyAbilities, nextRound, addOverdrive } from '../services/gameLogic';

interface BattleViewProps {
  match: MatchState;
  setMatch: React.Dispatch<React.SetStateAction<MatchState | null>>;
  onEndMatch: (win: boolean) => void;
  collection: Record<string, CollectionItem>;
  fullRoster: CardData[];
}

export const BattleView: React.FC<BattleViewProps> = ({ match, setMatch, onEndMatch, collection, fullRoster }) => {
  const [turn, setTurn] = useState<TurnState>({
    phase: 'PICK_CARD',
    pCardId: null,
    cIndex: null,
    selectedStat: null,
    result: null,
  });

  const [showCoinFlip, setShowCoinFlip] = useState(match.currentRound === 1);
  const [showHistory, setShowHistory] = useState(false);
  const logEndRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [match.logs]);

  useEffect(() => {
    if (showCoinFlip) {
        timeoutRef.current = setTimeout(() => setShowCoinFlip(false), 2500);
        return () => {
          if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }
  }, [showCoinFlip]);

  useEffect(() => {
    initializeRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [match.currentRound]);

  const addLog = (msg: string) => {
    setMatch(prev => prev ? ({ ...prev, logs: [...prev.logs, `> ${msg}`] }) : null);
  };

  const initializeRound = () => {
    if (match.currentRound > match.maxRounds) {
      onEndMatch(match.pScore > match.cScore);
      return;
    }

    // AI Selection Logic (Choose best card for environment)
    const validIndices = match.cHand.map((_, i) => i).filter(i => !match.usedC.includes(i));
    let bestIdx = validIndices[0];
    let maxScore = -1;

    validIndices.forEach(idx => {
      const c = match.cHand[idx];
      let s = (Object.values(c.stats) as number[]).reduce((a, b) => a + b, 0);
      if (c.habitat === match.env.type) s += 20; 
      if (s > maxScore) { maxScore = s; bestIdx = idx; }
    });

    setTurn({
      phase: 'PICK_CARD',
      pCardId: null,
      cIndex: bestIdx,
      selectedStat: null,
      result: null
    });

    if (!showCoinFlip) { // Avoid double log on start
        if (match.activePlayer === 'CPU') {
            addLog("CPU's Turn. They will choose the stat.");
        } else {
            addLog("Your Turn. Pick a unit and stat.");
        }
    }
  };

  const handleSelectCard = (cid: string) => {
    if (turn.phase !== 'PICK_CARD') return;
    if (match.usedP.includes(cid)) return;

    audioService.play('click');
    const pCard = fullRoster.find(c => c.id === cid);
    if (!pCard) return;

    setMatch(prev => prev ? ({
      ...prev,
      usedP: [...prev.usedP, cid],
      usedC: [...prev.usedC, turn.cIndex!]
    }) : null);

    if (match.activePlayer === 'PLAYER') {
        setTurn(prev => ({ ...prev, pCardId: cid, phase: 'PICK_STAT' }));
        addLog(`Deployed ${pCard.name}. Choose stat.`);
    } else {
        setTurn(prev => ({ ...prev, pCardId: cid, phase: 'WAIT_CPU' }));
        addLog(`Deployed ${pCard.name}. Waiting for CPU...`);
        timeoutRef.current = setTimeout(() => executeCPUTurn(cid, turn.cIndex!), 1500);
    }
  };

  const executeCPUTurn = (pCardId: string, cIndex: number) => {
      const cCard = match.cHand[cIndex];
      // Simple AI: Pick highest stat
      let bestStat: StatKey = 'weapon';
      let maxVal = -1;
      (Object.keys(cCard.stats) as StatKey[]).forEach(k => {
          if (cCard.stats[k] > maxVal) { maxVal = cCard.stats[k]; bestStat = k; }
      });

      resolveRound(bestStat, pCardId, cIndex, 'CPU');
  };

  const handleSelectStat = (stat: StatKey) => {
    if (turn.phase !== 'PICK_STAT' || !turn.pCardId || turn.cIndex === null) return;
    resolveRound(stat, turn.pCardId, turn.cIndex, 'PLAYER');
  };

  const resolveRound = (stat: StatKey, pCardId: string, cIndex: number, chooser: PlayerId) => {
    audioService.play('click');
    const pCard = fullRoster.find(c => c.id === pCardId);
    const cCard = match.cHand[cIndex];
    if (!pCard || !cCard) return;

    const logs: string[] = [];
    if (chooser === 'CPU') logs.push(`CPU chose ${stat.toUpperCase()}!`);

    let pVal = pCard.stats[stat];
    let cVal = cCard.stats[stat];

    // 1. Biome
    pVal = applyBiomeBonus(pCard, match.env.type, pVal, logs, 'PLAYER');
    cVal = applyBiomeBonus(cCard, match.env.type, cVal, logs, 'CPU');

    // 2. Overdrive
    if (match.odActive && chooser === 'PLAYER') {
      pVal += MATCH_CONFIG.OVERDRIVE_BOOST;
      logs.push(`PLAYER: Overdrive Boost (+${MATCH_CONFIG.OVERDRIVE_BOOST})`);
    }

    // 3. Type Adv
    const pType = STAT_TYPES[stat];
    let cBestStat: StatKey = 'weapon';
    let maxVal = 0;
    (Object.keys(cCard.stats) as StatKey[]).forEach(k => {
      if (cCard.stats[k] > maxVal) { maxVal = cCard.stats[k]; cBestStat = k; }
    });
    const cType = STAT_TYPES[cBestStat];

    if (TYPE_ADV[pType] === cType) {
        pVal += 15;
        logs.push(`PLAYER: Advantage (${pType} > ${cType}) (+15)`);
    } else if (TYPE_ADV[cType] === pType) {
        cVal += 15;
        logs.push(`CPU: Advantage (${cType} > ${pType}) (+15)`);
    }

    // 4. Abilities
    let res1 = applyAbilities(pCard, 'player', stat, pVal, cVal, match, logs);
    pVal = res1.pVal; cVal = res1.cVal;

    let res2 = applyAbilities(cCard, 'cpu', stat, pVal, cVal, match, logs);
    pVal = res2.pVal; cVal = res2.cVal;

    // 5. Result
    let winner: PlayerId | 'DRAW' = 'DRAW';
    if (pVal > cVal) {
        winner = 'PLAYER';
        audioService.play('win');
        logs.push(`RESULT: Player Wins (${pVal} vs ${cVal})`);
    } else if (pVal < cVal) {
        winner = 'CPU';
        audioService.play('lose');
        logs.push(`RESULT: CPU Wins (${cVal} vs ${pVal})`);
    } else {
        logs.push(`RESULT: Draw (${pVal} vs ${cVal})`);
    }

    setMatch(prev => {
        if (!prev) return null;
        
        const nextPScore = winner === 'PLAYER' ? prev.pScore + 1 : prev.pScore;
        const nextCScore = winner === 'CPU' ? prev.cScore + 1 : prev.cScore;
        const nextOD = addOverdrive(prev, winner === 'PLAYER');
        
        return {
            ...nextRound(prev),
            pScore: nextPScore,
            cScore: nextCScore,
            overdrive: prev.odActive ? 0 : nextOD,
            odActive: false,
            logs: [...prev.logs, ...logs.map(l => `> ${l}`)],
            history: [...prev.history, {
                round: prev.currentRound,
                winner,
                statChosen: stat,
                chooser,
                pVal,
                cVal
            }]
        };
    });

    setTurn({
        phase: 'RESULT',
        pCardId: pCardId,
        cIndex: cIndex,
        selectedStat: stat,
        result: { winner, pVal, cVal }
    });
  };

  const handleOverdrive = () => {
    if (match.overdrive >= 100 && !match.odActive && turn.phase === 'PICK_STAT' && match.activePlayer === 'PLAYER') {
      audioService.play('hover');
      setMatch(prev => prev ? ({ ...prev, odActive: true }) : null);
    }
  };

  const getCardImage = (card: CardData) => {
    if (!collection[card.id]) return card.img;
    const variant = collection[card.id].imageVariant || 0;
    if (variant > 0 && card.img.includes('pollinations.ai') && card.prompt) {
         const baseSeed = parseInt(card.id.split('_')[1] || '0'); 
         const newSeed = (baseSeed * 999) + (variant * 1337);
         return `https://image.pollinations.ai/prompt/${encodeURIComponent(card.prompt)}?width=600&height=800&nologo=true&seed=${newSeed}`;
    }
    return card.img;
  };

  const pCard = turn.pCardId ? fullRoster.find(c => c.id === turn.pCardId) : null;
  const pCardItem = turn.pCardId ? collection[turn.pCardId] : null;
  const cCard = turn.cIndex !== null ? match.cHand[turn.cIndex] : null;

  return (
    <div className="absolute inset-0 flex flex-col p-2 md:p-4 overflow-hidden">
        {/* COIN FLIP OVERLAY */}
        {showCoinFlip && (
            <div className="absolute inset-0 z-[60] bg-black/80 flex flex-col items-center justify-center animate-fade-in-up">
                <div className="text-4xl animate-bounce mb-4">🪙</div>
                <div className="text-2xl font-tech text-white font-bold uppercase tracking-widest">Coin Flip...</div>
                <div className="text-4xl font-black text-blue-400 mt-4 animate-pulse uppercase">
                    {match.startingPlayer} Starts!
                </div>
            </div>
        )}

        {/* HUD */}
        <div className="w-full max-w-4xl mx-auto mb-2 shrink-0 grid grid-cols-3 gap-2 text-xs md:text-sm">
            <div className="glass-panel rounded-lg p-2 flex items-center gap-2">
                <div className="text-xl md:text-2xl">🌍</div>
                <div className="overflow-hidden">
                    <div className="text-[8px] text-slate-400 uppercase font-bold tracking-wider truncate">Zone</div>
                    <div className="font-tech font-bold text-white leading-none truncate uppercase">{match.env.name}</div>
                </div>
            </div>
            <div className="glass-panel rounded-lg p-1 flex flex-col items-center justify-center relative">
                <div className="text-[8px] text-slate-500 uppercase font-bold tracking-widest">
                    Round {Math.min(match.currentRound, 5)}/5
                </div>
                <div className="flex items-center gap-4 font-tech text-2xl font-bold text-white leading-none">
                    <span className="text-blue-400">{match.pScore}</span>
                    <span className="text-slate-600 text-xs">VS</span>
                    <span className="text-red-400">{match.cScore}</span>
                </div>
            </div>
            <div className="glass-panel rounded-lg p-2 flex flex-col justify-center gap-1">
                <div className="flex justify-between items-end">
                    <div className="text-[8px] text-orange-400 uppercase font-bold tracking-wider">Overdrive</div>
                    <div className="text-[8px] text-slate-400 font-mono">{Math.floor(match.overdrive)}%</div>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full bg-gradient-to-r from-yellow-500 to-red-500 transition-all duration-500 ${match.odActive ? 'animate-pulse' : ''}`} style={{ width: `${match.overdrive}%` }}></div>
                </div>
                <button 
                    onClick={handleOverdrive}
                    disabled={match.overdrive < 100 || match.odActive || turn.phase !== 'PICK_STAT' || match.activePlayer !== 'PLAYER'}
                    className={`w-full text-[8px] font-bold uppercase tracking-widest rounded py-0.5 mt-0.5 transition-all ${
                        match.odActive ? 'bg-red-600 text-white' : (match.overdrive >= 100 && turn.phase === 'PICK_STAT' && match.activePlayer === 'PLAYER' ? 'bg-yellow-500 text-black animate-pulse shadow-[0_0_10px_#eab308]' : 'bg-slate-800 text-slate-600')
                    }`}
                >
                    {match.odActive ? 'ACTIVE' : (match.overdrive >= 100 ? 'ACTIVATE' : 'CHARGING')}
                </button>
            </div>
        </div>

        {/* TURN INDICATOR */}
        <div className="w-full max-w-4xl mx-auto mb-2 flex justify-center gap-2">
            <div className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest border transition-colors flex items-center gap-2 ${match.activePlayer === 'PLAYER' ? 'bg-blue-900/80 border-blue-400 text-blue-100 shadow-[0_0_15px_rgba(59,130,246,0.5)]' : 'bg-slate-800/50 border-slate-600 text-slate-400'}`}>
              <span>👤</span>
              <span>You: {5 - match.usedP.length} Units Left</span>
            </div>
            <div className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest border transition-colors flex items-center gap-2 ${match.activePlayer === 'CPU' ? 'bg-red-900/80 border-red-400 text-red-100 shadow-[0_0_15px_rgba(239,68,68,0.5)]' : 'bg-slate-800/50 border-slate-600 text-slate-400'}`}>
              <span>🤖</span>
              <span>CPU: {5 - match.usedC.length} Units Left</span>
            </div>
        </div>

        {/* ARENA */}
        <div className="flex-grow flex flex-col items-center justify-center relative z-10 w-full max-w-5xl mx-auto perspective-container">
            <div className="flex items-center justify-center gap-4 w-full h-full max-h-[450px]">
                {/* Player Area */}
                <div className="w-[45%] md:w-[260px] h-full transition-all duration-300">
                    <div className="w-full h-full card-container">
                        {pCard ? (
                             <CardComponent 
                                card={pCard} 
                                interactive={turn.phase === 'PICK_STAT'} 
                                onStatClick={handleSelectStat}
                                result={turn.result && turn.selectedStat ? { stat: turn.selectedStat, res: turn.result.winner === 'PLAYER' ? 'WIN' : (turn.result.winner === 'CPU' ? 'LOSE' : 'DRAW'), val: turn.result.pVal } : null}
                                imageVariant={pCardItem?.imageVariant || 0}
                             />
                        ) : (
                            <div className="w-full h-full bg-slate-900/40 rounded-2xl border-2 border-dashed border-slate-700 flex flex-col items-center justify-center text-slate-500 gap-2 animate-pulse">
                                <div className="text-3xl">👇</div>
                                <div className="font-tech font-bold text-sm uppercase tracking-wider">Select Unit</div>
                            </div>
                        )}
                    </div>
                </div>

                {/* CPU Area */}
                <div className="w-[45%] md:w-[260px] h-full transition-all duration-300 relative">
                    <div className="w-full h-full card-container">
                        {cCard ? (
                             <CardComponent 
                                card={cCard} 
                                flipped={turn.phase !== 'RESULT'}
                                result={turn.result && turn.selectedStat ? { stat: turn.selectedStat, res: turn.result.winner === 'CPU' ? 'WIN' : (turn.result.winner === 'PLAYER' ? 'LOSE' : 'DRAW'), val: turn.result.cVal } : null}
                             />
                        ) : (
                            <div className="w-full h-full border border-slate-700 bg-slate-900 flex items-center justify-center">
                                <span className="text-slate-600 font-tech">CPU WAITING</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>

        {/* HAND */}
        <div className="mt-2 shrink-0 h-28 w-full max-w-5xl mx-auto">
             <div className="glass-panel w-full h-full rounded-xl p-2 flex items-center gap-3 overflow-x-auto scrollbar-hide snap-x">
                 {match.pHand.map((cid, i) => {
                     const r = fullRoster.find(x => x.id === cid);
                     const used = match.usedP.includes(cid);
                     if (!r) return null;
                     const imgUrl = getCardImage(r);

                     return (
                         <div 
                            key={i} 
                            onClick={() => !used && handleSelectCard(cid)}
                            className={`min-w-[70px] h-[90px] rounded border-2 relative overflow-hidden transition-all snap-center ${used ? 'grayscale opacity-20 border-slate-800' : 'border-slate-500 hover:border-blue-400 hover:-translate-y-2 cursor-pointer shadow-lg'}`}
                         >
                            <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${imgUrl}')` }}></div>
                         </div>
                     );
                 })}
             </div>
        </div>

         {/* LOG & HISTORY BUTTONS */}
         <div className="absolute bottom-32 right-4 flex flex-col gap-2 z-50 hidden md:flex">
           <button
             onClick={() => {
               audioService.play('click');
               setShowHistory(!showHistory);
             }}
             className="w-12 h-12 rounded bg-slate-700/50 hover:bg-slate-600 border border-slate-600 flex items-center justify-center text-lg font-bold text-blue-400 hover:text-blue-300 transition shadow-lg"
             title="Match History"
           >
             📋
           </button>
           <div className="w-48 max-h-32 glass-panel rounded p-2 text-[10px] font-mono text-slate-400 overflow-y-auto shadow-2xl">
             {match.logs.map((log, i) => (
                 <div key={i}>{log}</div>
             ))}
             <div ref={logEndRef} />
           </div>
         </div>

         {/* MATCH HISTORY MODAL */}
         <MatchHistory
           history={match.history}
           visible={showHistory}
           onClose={() => setShowHistory(false)}
         />
    </div>
  );
};