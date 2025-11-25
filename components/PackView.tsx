import React, { useState, useEffect } from 'react';
import { PACK_TIERS } from '../constants';
import { audioService } from '../services/audioService';
import { Tier, PackTier, CardData } from '../types';

interface PackViewProps {
    stars: number;
    onPurchase: (cost: number, tierId: string) => any[];
}

const TIER_COLORS: Record<string, string> = {
    common: 'text-slate-400',
    rare: 'text-blue-400',
    mythic: 'text-yellow-400',
    cosmic: 'text-fuchsia-400'
};

const PACK_WRAPPER_COLORS: Record<string, { primary: string; secondary: string; glow: string }> = {
    standard: { primary: '#10b981', secondary: '#059669', glow: 'rgba(16, 185, 129, 0.6)' },
    elite: { primary: '#8b5cf6', secondary: '#6d28d9', glow: 'rgba(139, 92, 246, 0.6)' },
    mythic: { primary: '#ef4444', secondary: '#dc2626', glow: 'rgba(239, 68, 68, 0.6)' },
    cosmic: { primary: '#d946ef', secondary: '#c026d3', glow: 'rgba(217, 70, 239, 0.6)' }
};

const Pack3D: React.FC<{ pack: PackTier; canAfford: boolean; onPurchase: () => void; index: number }> = ({ pack, canAfford, onPurchase, index }) => {
    const [isHovered, setIsHovered] = useState(false);
    const colors = PACK_WRAPPER_COLORS[pack.id] || PACK_WRAPPER_COLORS.standard;

    const seriesNumber = pack.series.match(/\d+|OMEGA/)?.[0] || '1';

    return (
        <div
            className="relative flex flex-col items-center"
            style={{
                animation: 'float 3s ease-in-out infinite',
                animationDelay: `${index * 0.3}s`
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <div className={`relative w-64 h-96 transition-transform duration-500 ${isHovered ? 'scale-105 -translate-y-4' : ''}`}>
                <div
                    className="absolute inset-0 rounded-2xl overflow-hidden shadow-2xl"
                    style={{
                        transform: isHovered ? 'perspective(1000px) rotateX(5deg)' : 'perspective(1000px) rotateX(0deg)',
                        transition: 'transform 0.5s ease-out',
                        boxShadow: `0 20px 60px ${colors.glow}, 0 0 80px ${colors.glow}`
                    }}
                >
                    <div
                        className="absolute inset-0"
                        style={{
                            background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 50%, ${colors.primary} 100%)`,
                        }}
                    >
                        <div className="absolute inset-0 opacity-30" style={{
                            backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.1) 10px, rgba(255,255,255,0.1) 20px)',
                        }}></div>

                        <div className="absolute inset-0" style={{
                            background: 'linear-gradient(180deg, rgba(255,255,255,0.2) 0%, transparent 30%, transparent 70%, rgba(0,0,0,0.3) 100%)',
                        }}></div>

                        <div
                            className="absolute top-0 left-0 right-0 h-1/3"
                            style={{
                                background: 'linear-gradient(180deg, rgba(255,255,255,0.4) 0%, transparent 100%)',
                                clipPath: 'polygon(0 0, 100% 0, 95% 100%, 5% 100%)'
                            }}
                        ></div>
                    </div>

                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-56 bg-white/90 rounded-lg shadow-inner flex items-center justify-center border-4 border-white/50"
                        style={{
                            boxShadow: 'inset 0 4px 20px rgba(0,0,0,0.3)'
                        }}
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-slate-100 to-slate-300 rounded opacity-80"></div>

                        <div className="relative z-10 flex flex-col items-center gap-4">
                            <div className="text-xs font-bold text-slate-600 tracking-widest uppercase">Series</div>
                            <div
                                className="text-7xl font-black font-tech"
                                style={{
                                    background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`,
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                    textShadow: '0 4px 8px rgba(0,0,0,0.2)',
                                    filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))'
                                }}
                            >
                                {seriesNumber}
                            </div>
                        </div>
                    </div>

                    <div className="absolute top-4 left-0 right-0 flex justify-center">
                        <div className="bg-black/70 backdrop-blur-sm px-4 py-1 rounded-full border border-white/20">
                            <div className="text-white text-xs font-bold tracking-widest uppercase">{pack.series}</div>
                        </div>
                    </div>

                    <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                        <div className="bg-black/70 backdrop-blur-sm px-3 py-1 rounded-full border border-white/20">
                            <div className="text-white text-[10px] font-bold tracking-wider uppercase">{pack.cardsPerPack} Cards</div>
                        </div>
                    </div>
                </div>
            </div>

            <div
                className="relative w-72 h-24 -mt-12 flex items-end justify-center"
                style={{
                    transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                    transition: 'transform 0.5s ease-out'
                }}
            >
                <div
                    className="absolute bottom-0 w-64 h-4 rounded-full blur-xl opacity-60"
                    style={{
                        background: `radial-gradient(ellipse at center, ${colors.glow} 0%, transparent 70%)`,
                        animation: isHovered ? 'pulse-glow 2s ease-in-out infinite' : 'pulse-glow 4s ease-in-out infinite'
                    }}
                ></div>

                <div
                    className="relative w-56 h-3 rounded-full border-2 overflow-hidden"
                    style={{
                        borderColor: colors.primary,
                        background: 'rgba(15, 23, 42, 0.8)',
                        boxShadow: `0 0 20px ${colors.glow}, inset 0 2px 10px rgba(0,0,0,0.5)`
                    }}
                >
                    <div className="absolute inset-0" style={{
                        background: `linear-gradient(90deg, transparent 0%, ${colors.glow} 50%, transparent 100%)`,
                        animation: 'scan 3s linear infinite',
                        width: '30%'
                    }}></div>

                    <div className="absolute inset-x-0 top-0 h-[1px]" style={{
                        background: `linear-gradient(90deg, transparent, ${colors.primary}, transparent)`
                    }}></div>
                </div>
            </div>

            <div className="mt-6 text-center">
                <div className="text-white text-xl font-tech font-bold uppercase tracking-wide mb-2">
                    {pack.name}
                </div>

                {isHovered && (
                    <div className="text-slate-400 text-xs mb-3 animate-fade-in-up">
                        <div className="flex justify-center gap-3 font-mono">
                            {pack.rarityWeights.common > 0 && <span className="text-slate-300">{pack.rarityWeights.common}% C</span>}
                            {pack.rarityWeights.rare > 0 && <span className="text-blue-300">{pack.rarityWeights.rare}% R</span>}
                            {pack.rarityWeights.mythic > 0 && <span className="text-yellow-300">{pack.rarityWeights.mythic}% M</span>}
                            {pack.rarityWeights.cosmic > 0 && <span className="text-fuchsia-300">{pack.rarityWeights.cosmic}% Ω</span>}
                        </div>
                    </div>
                )}

                <button
                    onClick={() => {
                        if (canAfford) {
                            audioService.play('click');
                            onPurchase();
                        }
                    }}
                    disabled={!canAfford}
                    className={`relative px-8 py-3 font-tech font-bold text-xl transition-all duration-300 ${
                        canAfford
                            ? 'hover:scale-110 active:scale-95 cursor-pointer'
                            : 'opacity-40 cursor-not-allowed'
                    }`}
                    style={{
                        clipPath: 'polygon(10% 0%, 90% 0%, 100% 50%, 90% 100%, 10% 100%, 0% 50%)',
                        background: canAfford
                            ? `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`
                            : '#334155',
                        boxShadow: canAfford
                            ? `0 0 20px ${colors.glow}, 0 4px 15px rgba(0,0,0,0.4)`
                            : 'none'
                    }}
                >
                    <span className="flex items-center gap-2">
                        <span className="text-2xl">★</span>
                        <span>{pack.cost}</span>
                    </span>
                </button>
            </div>
        </div>
    );
};

const RevealedCard: React.FC<{ card: CardData, index: number }> = ({ card, index }) => {
    const [imgError, setImgError] = useState(false);
    const [useFallbackAI, setUseFallbackAI] = useState(false);
    const [isFlipped, setIsFlipped] = useState(false);
    const tierColor = TIER_COLORS[card.tier];
    const borderColor = card.tier === 'mythic' ? '#facc15' : (card.tier === 'rare' ? '#60a5fa' : (card.tier === 'cosmic' ? '#e879f9' : '#94a3b8'));

    let displayImg = card.img;

    if (useFallbackAI && card.prompt) {
         const baseSeed = parseInt(card.id.split('_')[1] || '0');
         displayImg = `https://image.pollinations.ai/prompt/${encodeURIComponent(card.prompt)}?width=600&height=800&nologo=true&seed=${baseSeed * 999}`;
    }

    useEffect(() => {
        const flipTimer = setTimeout(() => {
            setIsFlipped(true);
        }, 300 + index * 200);

        return () => clearTimeout(flipTimer);
    }, [index]);

    return (
        <div
            className="relative group w-40 h-56 md:w-52 md:h-72"
            style={{
                animation: 'fly-in 0.6s ease-out forwards',
                animationDelay: `${index * 0.2}s`,
                opacity: 0,
                perspective: '1000px'
            }}
        >
            <div
                className="relative w-full h-full transition-transform duration-700 preserve-3d"
                style={{
                    transformStyle: 'preserve-3d',
                    transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
                }}
            >
                <div
                    className="absolute inset-0 backface-hidden rounded-xl overflow-hidden"
                    style={{
                        backfaceVisibility: 'hidden',
                        background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
                        border: '3px solid #334155',
                        boxShadow: '0 10px 40px rgba(0,0,0,0.6)'
                    }}
                >
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-6xl opacity-20">🃏</div>
                    </div>
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.1),transparent_60%)]"></div>
                </div>

                <div
                    className="absolute inset-0 backface-hidden rounded-xl border-2 shadow-[0_0_30px_rgba(0,0,0,0.5)] overflow-hidden bg-slate-900 hover:scale-105 transition-transform duration-300"
                    style={{
                        backfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                        borderColor: borderColor,
                        boxShadow: `0 0 30px ${borderColor}, 0 10px 40px rgba(0,0,0,0.6)`
                    }}
                >
                    {!imgError ? (
                        <img
                            src={displayImg}
                            alt={card.name}
                            className="absolute inset-0 w-full h-full object-cover"
                            onError={() => {
                                if (!useFallbackAI && card.prompt) {
                                    setUseFallbackAI(true);
                                } else {
                                    setImgError(true);
                                }
                            }}
                        />
                    ) : (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-800">
                            <div className="text-5xl opacity-20 grayscale">🦖</div>
                        </div>
                    )}

                    <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                            background: `radial-gradient(circle at 30% 30%, ${borderColor}33 0%, transparent 60%)`,
                            animation: 'shimmer 3s ease-in-out infinite'
                        }}
                    ></div>

                    <div className="absolute bottom-0 inset-x-0 bg-black/95 p-2 text-center border-t-2 z-10" style={{ borderColor: borderColor }}>
                        <div className={`text-[9px] uppercase font-bold ${tierColor} tracking-wider`}>{card.tier}</div>
                        <div className="text-sm font-bold text-white truncate font-tech">{card.name}</div>
                    </div>

                    {(card as any).isNew && (
                        <div className="absolute top-2 right-2 bg-cyan-400 text-black text-[9px] font-bold px-2 py-1 rounded shadow-lg animate-pulse z-10">
                            NEW
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export const PackView: React.FC<PackViewProps> = ({ stars, onPurchase }) => {
    const [viewState, setViewState] = useState<'SHOP' | 'OPENING' | 'REVEALED'>('SHOP');
    const [revealedCards, setRevealedCards] = useState<any[]>([]);
    const [openingPackId, setOpeningPackId] = useState<string | null>(null);

    const handleBuy = (pack: PackTier) => {
        if (stars < pack.cost) {
            audioService.play('click');
            return;
        }

        const cards = onPurchase(pack.cost, pack.id);

        if (cards && cards.length > 0) {
             setOpeningPackId(pack.id);
             setViewState('OPENING');
             setRevealedCards(cards);
             audioService.play('reveal');

             setTimeout(() => {
                 setViewState('REVEALED');
                 audioService.play('win');
             }, 2400);
        }
    };

    const closeReveal = () => {
        setViewState('SHOP');
        setRevealedCards([]);
        setOpeningPackId(null);
    };

    const openingPackConfig = openingPackId ? PACK_TIERS[openingPackId] : null;
    const packArray = Object.values(PACK_TIERS);

    return (
        <div className="absolute inset-0 flex flex-col overflow-hidden">
            <style>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-12px); }
                }
                @keyframes pulse-glow {
                    0%, 100% { opacity: 0.4; transform: scale(1); }
                    50% { opacity: 0.8; transform: scale(1.1); }
                }
                @keyframes scan {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(400%); }
                }
                @keyframes shake {
                    0%, 100% { transform: translate(0, 0) rotate(0deg); }
                    10% { transform: translate(-3px, -3px) rotate(-2deg); }
                    20% { transform: translate(3px, 3px) rotate(2deg); }
                    30% { transform: translate(-5px, 2px) rotate(-1deg); }
                    40% { transform: translate(5px, -2px) rotate(1deg); }
                    50% { transform: translate(-5px, -5px) rotate(-2deg); }
                    60% { transform: translate(5px, 5px) rotate(2deg); }
                    70% { transform: translate(-3px, 3px) rotate(-1deg); }
                    80% { transform: translate(3px, -3px) rotate(1deg); }
                    90% { transform: translate(-2px, 2px) rotate(0deg); }
                }
                @keyframes flash {
                    0% { opacity: 0; }
                    10% { opacity: 1; }
                    100% { opacity: 0; }
                }
                @keyframes fly-in {
                    0% { opacity: 0; transform: translateY(-100px) scale(0.5); }
                    100% { opacity: 1; transform: translateY(0) scale(1); }
                }
                @keyframes shimmer {
                    0%, 100% { opacity: 0.3; }
                    50% { opacity: 0.6; }
                }
                @keyframes fade-in-up {
                    0% { opacity: 0; transform: translateY(10px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                .backface-hidden {
                    -webkit-backface-visibility: hidden;
                    backface-visibility: hidden;
                }
                .preserve-3d {
                    transform-style: preserve-3d;
                }
            `}</style>

            <div
                className="absolute inset-0"
                style={{
                    background: 'radial-gradient(ellipse at top, #1e3a8a 0%, #0f172a 50%, #000000 100%)',
                }}
            >
                <div className="absolute inset-0 opacity-20" style={{
                    backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.2) 0%, transparent 50%), radial-gradient(circle at 80% 50%, rgba(139, 92, 246, 0.2) 0%, transparent 50%)',
                }}></div>

                <div className="absolute inset-0 opacity-5" style={{
                    backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)',
                }}></div>
            </div>

            <div className="relative z-10 flex flex-col h-full p-4 md:p-8 overflow-y-auto">
                <div className="mb-12 text-center shrink-0">
                    <h2 className="text-5xl md:text-6xl font-tech font-black italic text-white leading-none tracking-tight mb-2"
                        style={{
                            textShadow: '0 0 30px rgba(59, 130, 246, 0.5), 0 4px 10px rgba(0,0,0,0.5)'
                        }}
                    >
                        COLLECTOR'S <span className="text-cyan-400">PACKS</span>
                    </h2>
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">
                        Older cards at great prices!
                    </p>
                </div>

                <div className="flex-grow flex items-center justify-center">
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-16 md:gap-20 max-w-7xl">
                        {packArray.map((pack, index) => (
                            <Pack3D
                                key={pack.id}
                                pack={pack}
                                canAfford={stars >= pack.cost}
                                onPurchase={() => handleBuy(pack)}
                                index={index}
                            />
                        ))}
                    </div>
                </div>
            </div>

            {(viewState === 'OPENING' || viewState === 'REVEALED') && openingPackConfig && (
                <div className="fixed inset-0 bg-black/95 z-[100] flex flex-col items-center justify-center p-4 backdrop-blur-md">
                    {viewState === 'OPENING' && (
                        <div className="relative flex flex-col items-center">
                            <div
                                className="w-56 h-80 relative mb-8"
                                style={{
                                    animation: 'shake 0.4s cubic-bezier(.36,.07,.19,.97) infinite',
                                    filter: 'drop-shadow(0 0 60px rgba(255,255,255,0.3))'
                                }}
                            >
                                <div
                                    className="absolute inset-0 rounded-2xl"
                                    style={{
                                        background: `linear-gradient(135deg, ${PACK_WRAPPER_COLORS[openingPackConfig.id].primary}, ${PACK_WRAPPER_COLORS[openingPackConfig.id].secondary})`,
                                        boxShadow: `0 0 80px ${PACK_WRAPPER_COLORS[openingPackConfig.id].glow}`
                                    }}
                                >
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="text-8xl font-black font-tech text-white opacity-20">
                                            {openingPackConfig.series.match(/\d+|OMEGA/)?.[0]}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div
                                className="absolute inset-0 bg-white pointer-events-none"
                                style={{
                                    animation: 'flash 0.8s ease-out forwards',
                                    animationDelay: '1.6s'
                                }}
                            ></div>

                            <div className="text-cyan-400 font-tech text-4xl font-black italic tracking-widest animate-pulse">
                                OPENING PACK...
                            </div>
                        </div>
                    )}

                    {viewState === 'REVEALED' && (
                        <>
                            <div
                                className="absolute inset-0 bg-white pointer-events-none z-50"
                                style={{ animation: 'flash 0.6s ease-out forwards' }}
                            ></div>

                            <div className="text-center mb-12 z-10" style={{ animation: 'fade-in-up 0.6s ease-out forwards' }}>
                                <h3 className="text-4xl font-tech font-black italic text-white mb-3 uppercase tracking-wide"
                                    style={{ textShadow: '0 0 20px rgba(59, 130, 246, 0.8)' }}
                                >
                                    Pack Opened!
                                </h3>
                                <div className="h-1 w-32 bg-cyan-400 mx-auto rounded-full shadow-[0_0_20px_#22d3ee]"></div>
                            </div>

                            <div className="flex flex-wrap justify-center gap-6 mb-12 z-10">
                                {revealedCards.map((r, i) => (
                                    <RevealedCard key={i} card={r} index={i} />
                                ))}
                            </div>

                            <button
                                onClick={closeReveal}
                                className="relative px-12 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-full text-xl font-bold font-tech hover:scale-105 active:scale-95 transition-transform shadow-[0_0_30px_rgba(34,211,238,0.5)] uppercase tracking-wider z-10"
                            >
                                Continue
                            </button>
                        </>
                    )}
                </div>
            )}
        </div>
    );
};
