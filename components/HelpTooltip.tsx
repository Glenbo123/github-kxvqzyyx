import React, { useState } from 'react';

interface HelpTooltipProps {
  text: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

export const HelpTooltip: React.FC<HelpTooltipProps> = ({ text, position = 'top', className = '' }) => {
  const [visible, setVisible] = useState(false);

  const positionClasses: Record<string, string> = {
    top: 'bottom-full mb-2 left-1/2 -translate-x-1/2',
    bottom: 'top-full mt-2 left-1/2 -translate-x-1/2',
    left: 'right-full mr-2 top-1/2 -translate-y-1/2',
    right: 'left-full ml-2 top-1/2 -translate-y-1/2'
  };

  return (
    <div className={`group relative inline-flex items-center ${className}`}>
      <button
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        onClick={() => setVisible(!visible)}
        className="w-4 h-4 rounded-full bg-blue-500/30 border border-blue-400 text-[10px] font-bold text-blue-300 flex items-center justify-center hover:bg-blue-500/50 transition cursor-help"
      >
        ?
      </button>
      <div
        className={`absolute ${positionClasses[position]} w-48 bg-slate-950 border border-blue-400/50 p-2 rounded shadow-lg text-[11px] text-slate-300 z-50 pointer-events-none ${
          visible ? 'opacity-100 visible' : 'opacity-0 invisible'
        } transition-opacity`}
      >
        {text}
      </div>
    </div>
  );
};
