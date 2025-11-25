import React, { useState } from 'react';
import { HABITATS, EVO_COSTS, HYBRID_COST_STARS, HYBRID_COST_GENERIC_DUPE } from '../constants';
import { CollectionItem, Habitat, CardData } from '../types';
import { audioService } from '../services/audioService';
import { getLevelFromXP, generateEvolutionStats, generateHybrid } from '../services/gameLogic';
import { CardComponent } from './CardComponent';
import { CollectionStats } from './CollectionStats';

interface DeckViewProps {
  collection: Record<string, CollectionItem>;
  deck: string[];
  setDeck: (d: string[]) => void;
  onDeploy: () => void;
  fullRoster: CardData[];
  onEvolve: (id: string) => void;
  onHybridise: (baseId: string, partnerId: string) => void;
  onMarkSeen: (id: string) => void;
  onRegenerateImage: (id: string) => void;
  stars: number;
}

export const DeckView: React.FC<DeckViewProps> = ({
  collection, deck, setDeck, onDeploy, fullRoster, onEvolve, onHybridise, onMarkSeen, onRegenerateImage, stars
}) => {
  const [filter, setFilter] = useState<Habitat | 'all'>('all');
  const [inspectId, setInspectId] = useState<string | null>(null);
  const [labTab, setLabTab] = useState<'STATS' | 'EVO' | 'HYBRID'>('STATS');
  const [hybridPartnerId, setHybridPartnerId] = useState<string | null>(null);
  const [regeneratingId, setRegeneratingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'level' | 'name' | 'tier'>('level');

  if (!collection || !deck) {
      return (
          <div className="absolute inset-0 bg-slate-950 flex items-center justify-center p-4">
              <div className="text-slate-500 font-mono animate-pulse">LOADING DATA...</div>
          </div>
      );
  }

  const addToDeck = (id: string) => {
    if (deck.length < 5 && !deck.includes(id)) {
      audioService.play('click');
      setDeck([...deck, id]);
    }
  };

  const removeFromDeck = (id: string) => {
    audioService.play('click');
    setDeck(deck.filter(c => c !== id));
  };

  // Helper to render inspected card logic
  const renderInspector = () => {
    if (!inspectId) return null;
    const card = fullRoster.find(c => c.id === inspectId);
    const item = collection[inspectId] as CollectionItem;
    if (!card || !item) return null;

    const { level, progress, max } = getLevelFromXP(item.xp, card.tier);
    const isMaxLevel = level >= max;
    const evolvedStats = item.evolved ? generateEvolutionStats(card) : card.stats;
    const effectiveCard = { ...card, stats: evolvedStats };
    const [evoStarCost, evoDupeCost] = (EVO_COSTS[card.tier] || [0,0]) as [number, number];
    
    // Explicitly casting to number to ensure type safety
    const currentDupes: number = (item.duplicates as number) || 0;

    // Count generic dupes for hybrid
    const totalDupes: number = (Object.values(collection) as CollectionItem[]).reduce((a: number, b: CollectionItem) => a + (b.duplicates || 0), 0);
    
    const isAIImage = effectiveCard.img.includes('pollinations.ai');

    return (
        <div className="fixed inset-0 z-[60] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
            <div className="w-full max-w-4xl bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-2xl animate-fade-in-up max-h-[90vh]">
                
                {/* LEFT: Card Visual */}
                <div className="p-0 md:w-1/3 flex flex-col items-center justify-center bg-slate-950 border-b md:border-b-0 md:border-r border-slate-800 relative">
                    <button onClick={() => setInspectId(null)} className="absolute top-2 left-2 z-50 text-white/50 hover:text-white text-xl bg-black/30 rounded-full w-8 h-8 flex items-center justify-center">✕</button>
                    <div className="w-full h-[400px] md:h-full relative">
                        {/* Render card with hideStats=true AND noBorder=true */}
                        <CardComponent 
                            card={effectiveCard} 
                            level={level} 
                            evolved={item.evolved} 
                            hideStats={true} 
                            imageVariant={item.imageVariant || 0}
                            noBorder={true}
                        />
                        
                        {/* Redo/Refresh Image Button (Only for AI images) */}
                        {isAIImage && (
                            <button 
                                onClick={() => {
                                    if (regeneratingId) return;
                                    setRegeneratingId(inspectId);
                                    onRegenerateImage(inspectId);
                                    setTimeout(() => setRegeneratingId(null), 3000); // 3s cooldown
                                }}
                                disabled={regeneratingId === inspectId}
                                className={`absolute bottom-4 right-4 w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center shadow-lg transition-all z-50 border-2 border-white ${regeneratingId === inspectId ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-500 hover:scale-110'}`}
                                title="Regenerate Image"
                            >
                                <span className={`text-xl font-bold text-white ${regeneratingId === inspectId ? 'animate-spin' : ''}`}>↻</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* RIGHT: Lab Controls */}
                <div className="flex-grow p-6 flex flex-col overflow-hidden">
                    <div className="flex justify-between items-start mb-4 shrink-0">
                        <div>
                            <h2 className="text-3xl font-tech font-bold text-white uppercase">{card.name}</h2>
                            <div className="text-xs text-blue-400 font-mono">LEVEL {level}/{max} • {currentDupes} COPIES</div>
                        </div>
                        <div className="flex gap-2">
                             {['STATS', 'EVO'].map(t => (
                                 <button 
                                    key={t}
                                    onClick={() => setLabTab(t as any)} 
                                    className={`px-4 py-1 rounded text-xs font-bold ${labTab === t ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                                >{t}</button>
                             ))}
                             {/* Only show Hybrid tab if Max Level and not already Hybrid */}
                             {isMaxLevel && !card.isHybrid && (
                                 <button 
                                    onClick={() => setLabTab('HYBRID')} 
                                    className={`px-4 py-1 rounded text-xs font-bold ${labTab === 'HYBRID' ? 'bg-fuchsia-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                                >HYBRID</button>
                             )}
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-2 bg-slate-800 rounded-full mb-6 relative overflow-hidden shrink-0">
                        <div className="absolute inset-0 bg-blue-900/50"></div>
                        <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${progress}%` }}></div>
                    </div>

                    <div className="flex-grow overflow-y-auto pr-2 custom-scrollbar">
                        {labTab === 'STATS' && (
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    {(Object.keys(card.stats) as any[]).map(k => (
                                        <div key={k} className="flex justify-between border-b border-white/10 pb-1">
                                            <span className="text-xs text-slate-400 uppercase">{k}</span>
                                            <span className="text-sm font-bold text-white font-mono">{effectiveCard.stats[k]}</span>
                                        </div>
                                    ))}
                                </div>
                                <div className="bg-slate-800/50 p-3 rounded border border-slate-700 relative">
                                    <div className="flex items-center gap-2 mb-1">
                                        <div className="text-[10px] text-blue-400 font-bold">ABILITY: {card.ability.id.toUpperCase()}</div>
                                        {/* Trait Info / Tooltip */}
                                        <div className="group relative cursor-help">
                                            <div className="w-3 h-3 rounded-full bg-yellow-500 text-black text-[9px] font-black flex items-center justify-center">?</div>
                                            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-48 bg-black/95 p-3 rounded border border-yellow-500/30 text-[10px] text-slate-300 hidden group-hover:block z-50 pointer-events-none shadow-xl">
                                                <div className="text-yellow-500 font-bold mb-1 uppercase">About Abilities</div>
                                                Abilities activate automatically during battle when specific conditions are met (e.g., winning a tie, attacking first).
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-xs text-slate-300 italic">"{card.ability.desc}"</div>
                                </div>
                            </div>
                        )}

                        {labTab === 'EVO' && (
                            <div className="flex flex-col items-center justify-center h-full text-center">
                                {!isMaxLevel ? (
                                    <div className="text-slate-500 italic">Reach MAX LEVEL to unlock Evolution.</div>
                                ) : item.evolved ? (
                                    <div className="text-yellow-400 font-bold text-xl animate-pulse">ALREADY EVOLVED</div>
                                ) : (
                                    <>
                                        <div className="mb-6 space-y-2">
                                            <div className="flex items-center justify-between w-64 p-2 bg-slate-800 rounded">
                                                <span className="text-xs text-slate-400">STARS REQUIRED</span>
                                                <span className={`${stars >= evoStarCost ? 'text-green-400' : 'text-red-400'} font-bold`}>{stars}/{evoStarCost} ★</span>
                                            </div>
                                            <div className="flex items-center justify-between w-64 p-2 bg-slate-800 rounded">
                                                <span className="text-xs text-slate-400">DUPLICATES REQ</span>
                                                <span className={`${currentDupes >= evoDupeCost ? 'text-green-400' : 'text-red-400'} font-bold`}>{currentDupes}/{evoDupeCost}</span>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => onEvolve(inspectId)}
                                            disabled={stars < evoStarCost || currentDupes < evoDupeCost}
                                            className="btn-tech px-8 py-3 rounded text-lg font-bold shadow-lg disabled:opacity-50 disabled:grayscale"
                                        >
                                            INITIATE EVOLUTION
                                        </button>
                                        <div className="mt-4 text-[10px] text-slate-500">
                                            Grants +15% Stats & Visual Upgrade
                                        </div>
                                    </>
                                )}
                            </div>
                        )}

                        {labTab === 'HYBRID' && (
                            <div className="flex flex-col h-full">
                                <div className="mb-4">
                                    <label className="text-[10px] text-slate-400 uppercase font-bold block mb-2">Select Genetic Partner (Must be Max Level)</label>
                                    <select 
                                        className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-sm text-white"
                                        onChange={(e) => setHybridPartnerId(e.target.value)}
                                        value={hybridPartnerId || ''}
                                    >
                                        <option value="">-- Select Partner --</option>
                                        {fullRoster.filter(c => c.id !== inspectId && !c.isHybrid && collection[c.id]).map(c => {
                                            const l = getLevelFromXP(collection[c.id].xp, c.tier);
                                            if (l.level < l.max) return null;
                                            return <option key={c.id} value={c.id}>{c.name} ({c.tier})</option>;
                                        })}
                                    </select>
                                </div>

                                {hybridPartnerId && (
                                    <div className="flex-grow flex flex-col items-center">
                                         <div className="flex items-center justify-center gap-4 mb-4">
                                            <div className="w-16 h-20 bg-slate-800 rounded border border-slate-600 bg-cover bg-center" style={{backgroundImage: `url(${card.img})`}}></div>
                                            <div className="text-xl">+</div>
                                            <div className="w-16 h-20 bg-slate-800 rounded border border-slate-600 bg-cover bg-center" style={{backgroundImage: `url(${fullRoster.find(c=>c.id===hybridPartnerId)?.img})`}}></div>
                                         </div>
                                         
                                         <div className="space-y-1 w-full max-w-xs mb-4">
                                            <div className="flex justify-between text-xs bg-slate-800 p-1.5 rounded">
                                                <span>COST: STARS</span>
                                                <span className={stars >= HYBRID_COST_STARS ? 'text-green-400' : 'text-red-400'}>{stars}/{HYBRID_COST_STARS}</span>
                                            </div>
                                            <div className="flex justify-between text-xs bg-slate-800 p-1.5 rounded">
                                                <span>COST: BIOMASS (Total Dupes)</span>
                                                <span className={totalDupes >= HYBRID_COST_GENERIC_DUPE ? 'text-green-400' : 'text-red-400'}>{totalDupes}/{HYBRID_COST_GENERIC_DUPE}</span>
                                            </div>
                                         </div>

                                         <button 
                                            onClick={() => onHybridise(inspectId, hybridPartnerId)}
                                            disabled={stars < HYBRID_COST_STARS || totalDupes < HYBRID_COST_GENERIC_DUPE}
                                            className="w-full bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-bold py-3 rounded shadow-[0_0_20px_rgba(192,38,211,0.4)] disabled:opacity-50 disabled:grayscale transition-all"
                                        >
                                            FUSE GENETICS
                                        </button>
                                        <p className="text-[10px] text-center mt-2 text-slate-500">WARNING: Hybridization is irreversible. Creates a new unique creature.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
  };

  return (
    <div className="absolute inset-0 bg-slate-950 p-4 md:p-8 overflow-y-auto">
      {renderInspector()}
      <div className="max-w-5xl mx-auto h-full flex flex-col pb-20">
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-3xl font-tech font-bold text-white leading-none">LOADOUT</h2>
            <p className="text-slate-500 uppercase tracking-widest text-xs">Squad Configuration</p>
          </div>
          <button 
            onClick={onDeploy} 
            disabled={deck.length !== 5}
            className="btn-tech px-6 py-2 rounded font-bold text-sm shadow-lg disabled:opacity-50 disabled:cursor-not-allowed bg-blue-900/30 border border-blue-500 text-blue-200 hover:bg-blue-800/50 transition-colors uppercase"
          >
            {deck.length === 5 ? 'Deploy Squad' : `${deck.length}/5 Units`}
          </button>
        </div>

        {/* COLLECTION STATS */}
        <div className="mb-8">
          <div className="mb-3 text-[10px] uppercase font-bold text-slate-400">Collection Overview</div>
          <CollectionStats collection={collection} fullRoster={fullRoster} />
        </div>

        {/* ACTIVE DECK */}
        <div className="mb-2 text-[10px] uppercase font-bold text-slate-400">Active Units (5 Required)</div>
        <div className="grid grid-cols-5 gap-2 md:gap-4 mb-8 h-32 md:h-48">
            {[0, 1, 2, 3, 4].map(i => {
                const cid = deck[i];
                const card = cid ? fullRoster.find(r => r.id === cid) : null;
                const item = cid ? collection[cid] : null;
                
                return (
                    <div 
                        key={i} 
                        onClick={() => card && removeFromDeck(cid)}
                        className={`aspect-[3/4] rounded-lg border-2 relative overflow-hidden transition-all ${card ? 'border-blue-500 cursor-pointer hover:border-red-500' : 'border-slate-800 border-dashed flex items-center justify-center bg-slate-900/50'}`}
                    >
                        {card ? (
                            <>
                                <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${card.img}')` }}></div>
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
                                {item && item.evolved && <div className="absolute inset-0 border-2 border-yellow-400 opacity-50"></div>}
                                {card.isHybrid && <div className="absolute inset-0 border-2 border-fuchsia-500 opacity-50"></div>}
                                <div className="absolute bottom-1 w-full text-center text-[9px] font-bold text-white shadow-black drop-shadow-md">{card.name}</div>
                            </>
                        ) : (
                            <span className="text-slate-600 font-bold text-xl">{i + 1}</span>
                        )}
                    </div>
                );
            })}
        </div>

        {/* COLLECTION CONTROLS */}
        <div className="mb-4 space-y-3">
          {/* Search Bar */}
          <div className="flex gap-2 items-center">
            <input
              type="text"
              placeholder="Search creatures..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-grow px-3 py-2 bg-slate-800 border border-slate-600 rounded text-sm text-white placeholder-slate-500 focus:border-blue-400 focus:outline-none transition"
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 bg-slate-800 border border-slate-600 rounded text-xs font-bold text-slate-300 focus:border-blue-400 focus:outline-none transition"
            >
              <option value="level">Level</option>
              <option value="name">Name</option>
              <option value="tier">Tier</option>
            </select>
          </div>

          {/* Filter Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <span className="text-[10px] uppercase font-bold text-slate-400 mr-2 shrink-0">Habitat:</span>
            <button className={`px-3 py-1 rounded text-xs font-bold uppercase transition shrink-0 ${filter === 'all' ? 'bg-white text-black' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`} onClick={() => setFilter('all')}>All</button>
            {HABITATS.map(h => (
                 <button
                    key={h}
                    className={`px-3 py-1 rounded text-xs font-bold uppercase transition shrink-0 ${filter === h ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                    onClick={() => setFilter(h)}
                 >
                    {h}
                </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-3 md:gap-4">
            {(() => {
              let filtered = fullRoster.filter(r => {
                if (!collection || !collection[r.id]) return false;
                if (filter !== 'all' && r.habitat !== filter) return false;
                if (searchTerm && !r.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
                return true;
              });

              filtered.sort((a, b) => {
                const itemA = collection[a.id];
                const itemB = collection[b.id];
                if (sortBy === 'level') {
                  const levelA = getLevelFromXP(itemA.xp, a.tier).level;
                  const levelB = getLevelFromXP(itemB.xp, b.tier).level;
                  return levelB - levelA;
                } else if (sortBy === 'name') {
                  return a.name.localeCompare(b.name);
                } else if (sortBy === 'tier') {
                  const tierOrder = { common: 0, rare: 1, mythic: 2, cosmic: 3 };
                  return tierOrder[b.tier] - tierOrder[a.tier];
                }
                return 0;
              });

              return filtered.map(r => {
                const inDeck = deck && deck.includes(r.id);
                const item = collection[r.id];
                const { level } = getLevelFromXP(item.xp, r.tier);
                
                return (
                    <div 
                        key={r.id}
                        onClick={() => {
                            if (item.isNew) onMarkSeen(r.id);
                            if (inDeck) return;
                            addToDeck(r.id);
                        }}
                        className={`aspect-[3/4] rounded-lg border relative overflow-hidden cursor-pointer transition-transform active:scale-95 group ${
                            inDeck 
                            ? 'opacity-40 grayscale border-slate-700 cursor-default' 
                            : item.isNew 
                                ? 'border-cyan-400 shadow-[0_0_20px_#22d3ee] animate-pulse-glow' 
                                : 'border-slate-600 hover:border-blue-400'
                        }`}
                        style={{
                            clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' // Ensure border radius clips content if using border-radius
                        }}
                    >
                         <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${r.img}')` }}></div>
                         
                         {/* Tier Indicator */}
                         <div className={`absolute top-1 left-1 w-2 h-2 rounded-full ${r.tier === 'rare' ? 'bg-blue-400' : (r.tier === 'mythic' ? 'bg-yellow-400' : (r.tier === 'cosmic' ? 'bg-fuchsia-500' : 'bg-slate-400'))}`}></div>
                         
                         {/* Inspect Button */}
                         <button 
                            onClick={(e) => { e.stopPropagation(); onMarkSeen(r.id); setInspectId(r.id); }}
                            className="absolute bottom-6 right-1 bg-black/50 hover:bg-blue-600 w-5 h-5 rounded flex items-center justify-center text-[10px] text-white z-10"
                         >
                            ℹ
                         </button>

                         {/* Duplicate Count Cutout (Top Right) */}
                         {(item.duplicates > 0) && (
                             <div 
                                className="absolute top-0 right-0 w-8 h-8 bg-slate-900 flex items-center justify-center border-b border-l border-slate-600"
                                style={{
                                    clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 0)' // Triangular corner
                                }}
                             >
                                 <span className="absolute top-0 right-1 text-[9px] font-bold text-white z-10">x{item.duplicates}</span>
                             </div>
                         )}

                         {/* Level Badge */}
                         {level > 1 && (
                            <div className="absolute top-6 left-1 bg-black/70 text-[8px] px-1 rounded text-white font-mono">
                                Lv{level}
                            </div>
                         )}

                         <div className="absolute bottom-0 w-full bg-black/80 text-white text-[8px] p-1 text-center truncate font-bold uppercase">{r.name}</div>
                    </div>
                );
              });
            })()}
        </div>
      </div>
    </div>
  );
};