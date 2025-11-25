import React, { useEffect, useState } from 'react';

interface Notification {
  id: string;
  text: string;
  type: 'ability' | 'win' | 'lose' | 'draw';
  x: number;
  y: number;
}

interface AbilityNotificationProps {
  notifications: Notification[];
  onRemove: (id: string) => void;
}

export const AbilityNotification: React.FC<AbilityNotificationProps> = ({ notifications, onRemove }) => {
  useEffect(() => {
    notifications.forEach(notif => {
      const timer = setTimeout(() => onRemove(notif.id), 2000);
      return () => clearTimeout(timer);
    });
  }, [notifications, onRemove]);

  return (
    <div className="fixed inset-0 pointer-events-none">
      {notifications.map(notif => (
        <div
          key={notif.id}
          className="absolute text-sm font-bold animate-fade-in-up pointer-events-none"
          style={{
            left: `${notif.x}px`,
            top: `${notif.y}px`,
            transform: 'translate(-50%, -50%)',
            animation: 'fadeInUp 1.5s ease-out forwards',
          }}
        >
          <style>{`
            @keyframes fadeInUp {
              0% { opacity: 1; transform: translate(-50%, 0); }
              100% { opacity: 0; transform: translate(-50%, -40px); }
            }
          `}</style>
          <div className={`px-3 py-1 rounded-full font-tech font-bold uppercase text-xs tracking-wider shadow-lg ${
            notif.type === 'ability' ? 'bg-purple-600/90 text-white' :
            notif.type === 'win' ? 'bg-green-600/90 text-white' :
            notif.type === 'lose' ? 'bg-red-600/90 text-white' :
            'bg-yellow-600/90 text-white'
          }`}>
            {notif.text}
          </div>
        </div>
      ))}
    </div>
  );
};
