import React, { useState } from 'react';
import { RoundResult } from '../types';
import { audioService } from '../services/audioService';

interface MatchHistoryProps {
  history: RoundResult[];
  visible: boolean;
  onClose: () => void;
}

export const MatchHistory: React.FC<MatchHistoryProps> = ({ history, visible, onClose }) => {
  const [expandedRound, setExpandedRound] = useState<number | null>(null);

  if (!visible || history.length === 0) return null;

  const playerWins = history.filter(r => r.winner === 'PLAYER').length;
  const cpuWins = history.filter(r => r.winner === 'CPU').length;
  const draws = history.filter(r => r.winner === 'DRAW').length;

  return (
    <div className="fixed inset-0 z-[140] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 pointer-events-auto">
      <div className="bg-slate-900 border-2 border-blue-500 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-hidden shadow-[0_0_40px_rgba(59,130,246,0.3)] flex flex-col animate-fade-in-up">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-blue-500/20 shrink-0">
          <h2 className="text-xl font-tech font-bold text-blue-300 uppercase tracking-wider">Match History</h2>
          <button
            onClick={() => {
              audioService.play('click');
              onClose();
            }}
            className="text-2xl text-slate-400 hover:text-white transition"
          >
            ✕
          </button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-2 p-4 border-b border-slate-700/50 shrink-0 bg-slate-800/30">
          <div className="text-center">
            <div className="text-3xl font-tech font-bold text-green-400">{playerWins}</div>
            <div className="text-[10px] text-slate-400 uppercase font-bold">Your Wins</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-tech font-bold text-yellow-400">{draws}</div>
            <div className="text-[10px] text-slate-400 uppercase font-bold">Draws</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-tech font-bold text-red-400">{cpuWins}</div>
            <div className="text-[10px] text-slate-400 uppercase font-bold">CPU Wins</div>
          </div>
        </div>

        {/* History List */}
        <div className="flex-grow overflow-y-auto p-4 custom-scrollbar">
          <div className="space-y-2">
            {history.map((round, i) => {
              const isExpanded = expandedRound === i;
              const winnerColor = round.winner === 'PLAYER' ? 'text-green-400' : (round.winner === 'CPU' ? 'text-red-400' : 'text-yellow-400');

              return (
                <div
                  key={i}
                  className="bg-slate-800/50 border border-slate-700 rounded overflow-hidden transition"
                >
                  <button
                    onClick={() => setExpandedRound(isExpanded ? null : i)}
                    className="w-full p-3 flex justify-between items-center hover:bg-slate-800 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-sm font-tech font-bold text-slate-400">Round {round.round}</div>
                      <div className={`text-xs font-bold uppercase ${winnerColor}`}>
                        {round.winner === 'DRAW' ? 'DRAW' : `${round.winner} WINS`}
                      </div>
                    </div>
                    <div className={`transition transform ${isExpanded ? 'rotate-180' : ''}`}>▼</div>
                  </button>

                  {isExpanded && (
                    <div className="bg-slate-900/50 p-3 border-t border-slate-700 space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Stat Chosen:</span>
                        <span className="text-white font-bold uppercase">{round.statChosen}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Chosen By:</span>
                        <span className={`font-bold uppercase ${round.chooser === 'PLAYER' ? 'text-blue-400' : 'text-red-400'}`}>
                          {round.chooser}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs bg-slate-800/50 p-2 rounded">
                        <span className="text-blue-400 font-bold">You: {round.pVal}</span>
                        <span className="text-red-400 font-bold">CPU: {round.cVal}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
