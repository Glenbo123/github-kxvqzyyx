import React, { useState, useEffect } from 'react';
import { CardData, StatKey } from '../types';
import { STAT_TYPES } from '../constants';
import { audioService } from '../services/audioService';

interface CardProps {
  card: CardData;
  interactive?: boolean;
  flipped?: boolean;
  onStatClick?: (stat: StatKey) => void;
  result?: { stat: StatKey; res: 'WIN' | 'LOSE' | 'DRAW'; val: number } | null;
  className?: string;
  showDetails?: boolean;
  hideStats?: boolean; 
  level?: number;
  evolved?: boolean;
  imageVariant?: number; 
  noBorder?: boolean;
}

export const CardComponent: React.FC<CardProps> = ({ 
  card, 
  interactive = false, 
  flipped = false, 
  onStatClick,
  result,
  className = '',
  showDetails = true,
  hideStats = false,
  level = 1,
  evolved = false,
  imageVariant = 0,
  noBorder = false
}) => {
  const [imgError, setImgError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [useFallbackAI, setUseFallbackAI] = useState(false);

  // Robust Image URL Regeneration
  // Moved before conditional return to satisfy React Hook Rules
  
  let displayImg = useFallbackAI 
      ? `https://image.pollinations.ai/prompt/${encodeURIComponent(card.prompt || '')}?width=600&height=800&nologo=true&seed=${parseInt(card.id.split('_')[1] || '0')*999}` 
      : card.img;

  const isAIImage = displayImg.includes('pollinations.ai');

  // Apply seed/variant logic if it IS an AI image (either originally or via fallback)
  if (isAIImage && imageVariant > 0 && card.prompt) {
      // Create a deterministic new seed based on card ID and variant count
      const baseSeed = parseInt(card.id.split('_')[1] || '0'); 
      const newSeed = (baseSeed * 999) + (imageVariant * 1337);
      
      displayImg = `https://image.pollinations.ai/prompt/${encodeURIComponent(card.prompt)}?width=600&height=800&nologo=true&seed=${newSeed}`;
  } else if (isAIImage && imageVariant > 0) {
      // Legacy fallback
      try {
        const urlObj = new URL(displayImg);
        const params = new URLSearchParams(urlObj.search);
        const originalSeed = params.get('seed') || '0';
        params.set('seed', `${originalSeed}_v${imageVariant}`);
        params.set('width', '600');
        params.set('height', '800');
        displayImg = `${urlObj.origin}${urlObj.pathname}?${params.toString()}`;
      } catch (e) {
          displayImg = `${displayImg}&v=${imageVariant}`;
      }
  }

  // Trigger loading state when image URL changes
  useEffect(() => {
      setIsLoading(true);
      setImgError(false);
  }, [displayImg]);

  if (flipped) {
    return (
      <div className={`w-full h-full card-frame bg-slate-900 border border-slate-700 flex flex-col items-center justify-center relative ${className}`}>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
        <div className="w-16 h-16 rounded-full bg-slate-950 border-2 border-slate-800 flex items-center justify-center text-3xl shadow-inner animate-float">
          🤖
        </div>
        <div className="mt-4 font-tech text-lg font-bold text-slate-600 uppercase tracking-widest">Enemy</div>
      </div>
    );
  }

  const handleStatClick = (s: StatKey) => {
    if (interactive && onStatClick) {
      onStatClick(s);
    }
  };

  const isHybrid = card.isHybrid;
  const borderClass = noBorder ? '' : (isHybrid 
    ? 'border-fuchsia-500 shadow-[0_0_15px_rgba(232,121,249,0.5)]' 
    : (evolved 
        ? 'border-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.5)]' 
        : `border-transparent hab-${card.habitat}`));

  return (
    <div className={`w-full h-full card-frame ${noBorder ? '' : 'border-2'} ${borderClass} ${interactive ? 'interactive' : ''} ${className} relative overflow-hidden`}>
      <div className={`tier-pattern tp-${card.tier}`}></div>
      {card.habitat === 'cosmic' && <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30 animate-pulse"></div>}
      
      {/* Header */}
      <div className={`p-3 relative z-10 flex justify-between items-start leading-none text-shadow ${noBorder ? 'absolute top-0 left-0 w-full bg-gradient-to-b from-black/80 to-transparent pt-4 pb-8' : ''}`}>
        <div>
          <div className="flex items-center gap-2">
             <div className="text-[8px] font-bold uppercase opacity-80">{card.tier}</div>
             {isHybrid && <span className="text-[8px] font-bold uppercase text-fuchsia-300 animate-pulse">HYBRID</span>}
          </div>
          <div className={`text-lg font-black uppercase tracking-tight text-white drop-shadow-md ${isHybrid ? 'text-fuchsia-200' : ''} ${evolved ? 'text-yellow-100' : ''}`}>{card.name}</div>
        </div>
        {level > 0 && (
             <div className="w-6 h-6 rounded-full bg-black/50 border border-white/20 flex items-center justify-center text-[10px] font-bold text-white shadow-lg">
                 {level}
             </div>
        )}
      </div>

      <div 
        className="card-img-wrapper z-0 border-b border-white/10 relative" 
        style={{ 
            height: hideStats ? '100%' : undefined, 
            borderBottom: hideStats ? 'none' : undefined,
            maskImage: hideStats ? 'none' : undefined,
            WebkitMaskImage: hideStats ? 'none' : undefined 
        }}
      >
        {/* Loading Spinner Overlay */}
        {isLoading && !imgError && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-900/90 backdrop-blur-sm transition-opacity duration-300">
                <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                <div className="text-[10px] text-blue-400 font-tech font-bold uppercase tracking-widest animate-pulse">Generating DNA...</div>
            </div>
        )}

        {!imgError ? (
            <img 
                key={displayImg} // Force re-mount to ensure onLoad fires
                src={displayImg} 
                alt={card.name}
                className={`card-img-zoom absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${isLoading ? 'opacity-0' : 'opacity-100'}`}
                onLoad={() => setIsLoading(false)}
                onError={() => {
                    // Smart Fallback: If local file failed, try AI
                    if (!isAIImage && !useFallbackAI && card.prompt) {
                        console.log("Local image failed. Switching to AI fallback.");
                        setUseFallbackAI(true);
                        setIsLoading(true);
                    } else {
                        setImgError(true);
                        setIsLoading(false);
                    }
                }}
            />
        ) : (
            <div className="absolute inset-0 bg-slate-800 flex flex-col items-center justify-center opacity-50">
                <div className="text-4xl grayscale opacity-50">🦖</div>
                <div className="text-[10px] text-slate-400 uppercase font-bold mt-1">No Visual</div>
            </div>
        )}
        {evolved && !noBorder && <div className="absolute inset-0 border-b-2 border-yellow-400/50 mix-blend-overlay"></div>}
      </div>

      {showDetails && !hideStats && (
        <div className="glass-panel flex-grow m-2 rounded-lg p-2 overflow-y-auto relative z-10 scrollbar-hide">
          {(['size', 'speed', 'armour', 'weapon', 'intel', 'ferocity'] as StatKey[]).map((s) => {
            const rawVal = card.stats[s];
            const type = STAT_TYPES[s];
            
            let bg = '';
            let border = 'border-transparent';
            let valDisplay = rawVal;
            
            if (result && result.stat === s) {
              valDisplay = result.val;
              if (result.res === 'WIN') { bg = 'bg-green-500/20'; border = 'border-green-500'; }
              else if (result.res === 'LOSE') { bg = 'bg-red-500/20'; border = 'border-red-500'; }
              else { bg = 'bg-yellow-500/20'; border = 'border-yellow-500'; }
            }

            // Colors for types
            const colorClass = type === 'power' ? 'text-red-400' : type === 'defense' ? 'text-emerald-400' : 'text-blue-400';
            const fillClass = type === 'power' ? 'bg-red-500 shadow-[0_0_8px_#ef4444]' : type === 'defense' ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-blue-500 shadow-[0_0_8px_#3b82f6]';

            return (
              <div 
                key={s}
                className={`flex flex-col mb-1.5 px-1.5 py-1 rounded border ${border} ${bg} ${interactive ? 'cursor-pointer hover:bg-white/10' : ''} transition-colors`}
                onClick={() => handleStatClick(s)}
                onMouseEnter={() => interactive && audioService.play('hover')}
              >
                <div className="flex justify-between items-end mb-0.5">
                  <span className={`text-[9px] font-bold uppercase tracking-wider ${colorClass}`}>{s}</span>
                  <span className="font-mono font-bold text-xs text-white">{valDisplay}</span>
                </div>
                <div className="w-full h-1 bg-black/40 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${fillClass}`} style={{ width: `${Math.min(100, (valDisplay / 150) * 100)}%` }}></div>
                </div>
              </div>
            );
          })}
          <div className="mt-2 pt-2 border-t border-white/10">
            <div className="text-[8px] font-bold text-slate-400">TRAIT: {card.ability.id.toUpperCase()}</div>
            <div className="text-[8px] italic text-slate-300">{card.ability.desc}</div>
          </div>
        </div>
      )}
    </div>
  );
};