import React from 'react';
import { CardData, CollectionItem, Tier } from '../types';
import { getLevelFromXP } from '../services/gameLogic';

interface CollectionStatsProps {
  collection: Record<string, CollectionItem>;
  fullRoster: CardData[];
}

export const CollectionStats: React.FC<CollectionStatsProps> = ({ collection, fullRoster }) => {
  const stats = {
    total: Object.keys(collection).length,
    byTier: { common: 0, rare: 0, mythic: 0, cosmic: 0 },
    evolved: 0,
    maxLevel: 0,
    avgLevel: 0,
    totalDupes: 0
  };

  let levelSum = 0;

  Object.entries(collection).forEach(([id, item]) => {
    const card = fullRoster.find(c => c.id === id);
    if (card) {
      stats.byTier[card.tier]++;
      if (item.evolved) stats.evolved++;

      const { level, max } = getLevelFromXP(item.xp, card.tier);
      if (level === max) stats.maxLevel++;
      levelSum += level;
      stats.totalDupes += item.duplicates || 0;
    }
  });

  stats.avgLevel = stats.total > 0 ? Math.round(levelSum / stats.total * 10) / 10 : 0;

  const tierColors = {
    common: 'text-slate-400',
    rare: 'text-blue-400',
    mythic: 'text-yellow-400',
    cosmic: 'text-fuchsia-400'
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
      <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
        <div className="text-[10px] text-slate-400 uppercase font-bold mb-1">Total Creatures</div>
        <div className="text-2xl font-tech font-bold text-white">{stats.total}</div>
      </div>

      <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
        <div className="text-[10px] text-slate-400 uppercase font-bold mb-1">Average Level</div>
        <div className="text-2xl font-tech font-bold text-blue-400">{stats.avgLevel}</div>
      </div>

      <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
        <div className="text-[10px] text-slate-400 uppercase font-bold mb-1">Max Level</div>
        <div className="text-2xl font-tech font-bold text-yellow-400">{stats.maxLevel}</div>
      </div>

      <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
        <div className="text-[10px] text-slate-400 uppercase font-bold mb-1">Evolved</div>
        <div className="text-2xl font-tech font-bold text-purple-400">{stats.evolved}</div>
      </div>

      {(Object.keys(stats.byTier) as Tier[]).map(tier => (
        <div key={tier} className={`bg-slate-800/50 p-2 rounded border border-slate-700 text-center`}>
          <div className={`text-[9px] font-bold uppercase mb-1 ${tierColors[tier]}`}>{tier}</div>
          <div className={`text-xl font-tech font-bold ${tierColors[tier]}`}>{stats.byTier[tier]}</div>
        </div>
      ))}

      <div className="bg-slate-800/50 p-2 rounded border border-slate-700">
        <div className="text-[10px] text-slate-400 uppercase font-bold mb-1">Duplicates</div>
        <div className="text-xl font-tech font-bold text-green-400">{stats.totalDupes}</div>
      </div>
    </div>
  );
};
