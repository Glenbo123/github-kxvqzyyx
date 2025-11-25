import React, { useState } from 'react';
import { audioService } from '../services/audioService';

export const HelpPanel: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<'stats' | 'abilities' | 'tips'>('stats');

  const statInfo = {
    size: 'Determines raw mass and physical presence. Boosts defense and trample effects.',
    speed: 'Agility and reaction time. Enables quick strikes and evasion tactics.',
    armour: 'Defensive capability. Reduces damage taken and increases survivability.',
    weapon: 'Offensive power. Increases damage output in power-based exchanges.',
    intel: 'Mental fortitude and strategy. Enhances ability effectiveness.',
    ferocity: 'Aggression and willingness to fight. Amplifies offensive abilities.'
  };

  const abilityCategories = [
    { name: 'Power Abilities', abilities: ['blood_scent: +10 to power stats', 'smash: 40% crit chance with weapon'] },
    { name: 'Defense Abilities', abilities: ['immortal: Cap damage at 10 max', 'trample: Auto-win on size ties'] },
    { name: 'Agility Abilities', abilities: ['snatch: +15 vs small enemies', 'dive: +10 bonus first round'] },
    { name: 'Support Abilities', abilities: ['pack: +5 to all stats', 'teamwork: +5 passive bonus'] },
    { name: 'Special Abilities', abilities: ['entropy: Random ±5 swings', 'frost: Bonus in arctic', 'heat: Bonus in land/underground'] }
  ];

  const tips = [
    'Type advantages apply: Power > Defense > Agility > Power (cycle)',
    'Biome bonuses grant +10 in favorable environments',
    'Overdrive meter builds 40% on wins, 10% on losses',
    'Use overdrive for +25 stat boost when at 100%',
    'Max level creatures unlock evolution (+15% stats)',
    'Hybrids combine stats of two max-level creatures',
    'Each battle rewards 10 XP for wins, 2 XP for losses',
    'Collect duplicates to level creatures and unlock evolution',
    'Type advantage grants +15 to your stat value',
    'CPU picks the stat their best stat falls under'
  ];

  return (
    <>
      <button
        onClick={() => {
          audioService.play('click');
          setVisible(!visible);
        }}
        className="fixed bottom-20 right-4 w-12 h-12 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-lg shadow-[0_0_20px_rgba(59,130,246,0.4)] hover:shadow-[0_0_30px_rgba(59,130,246,0.6)] transition z-40 flex items-center justify-center"
        title="Help & Reference"
      >
        ?
      </button>

      {visible && (
        <div className="fixed inset-0 z-[140] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 pointer-events-auto">
          <div className="bg-slate-900 border-2 border-blue-500 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-hidden shadow-[0_0_40px_rgba(59,130,246,0.3)] flex flex-col animate-fade-in-up">
            {/* Header */}
            <div className="flex justify-between items-center p-4 border-b border-blue-500/20 shrink-0">
              <h2 className="text-xl font-tech font-bold text-blue-300 uppercase tracking-wider">Reference Guide</h2>
              <button
                onClick={() => {
                  audioService.play('click');
                  setVisible(false);
                }}
                className="text-2xl text-slate-400 hover:text-white transition"
              >
                ✕
              </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 p-4 pb-2 border-b border-slate-700/50 shrink-0">
              {(['stats', 'abilities', 'tips'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded font-bold uppercase text-xs tracking-wider transition ${
                    activeTab === tab
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="flex-grow overflow-y-auto p-4 custom-scrollbar">
              {activeTab === 'stats' && (
                <div className="space-y-3">
                  {Object.entries(statInfo).map(([stat, desc]) => (
                    <div key={stat} className="bg-slate-800/50 p-3 rounded border border-slate-700">
                      <div className="text-sm font-bold text-blue-300 uppercase mb-1">{stat}</div>
                      <div className="text-xs text-slate-300 leading-relaxed">{desc}</div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'abilities' && (
                <div className="space-y-4">
                  {abilityCategories.map((cat, i) => (
                    <div key={i} className="bg-slate-800/50 p-3 rounded border border-slate-700">
                      <div className="text-sm font-bold text-yellow-400 uppercase mb-2">{cat.name}</div>
                      <ul className="space-y-1">
                        {cat.abilities.map((ab, j) => (
                          <li key={j} className="text-xs text-slate-300 leading-relaxed flex gap-2">
                            <span className="text-blue-400">•</span>
                            <span>{ab}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'tips' && (
                <ul className="space-y-2">
                  {tips.map((tip, i) => (
                    <li key={i} className="flex gap-3 p-2 bg-slate-800/30 rounded border-l-2 border-blue-500">
                      <span className="text-blue-400 font-bold flex-shrink-0">{i + 1}.</span>
                      <span className="text-xs text-slate-300 leading-relaxed">{tip}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
