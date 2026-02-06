
import React from 'react';

interface RetroCardProps {
  title?: string;
  children: React.ReactNode;
  color?: string;
  className?: string;
}

const RetroCard: React.FC<RetroCardProps> = ({ title, children, color = 'bg-white', className = '' }) => {
  return (
    <div className={`neo-brutalism ${color} overflow-hidden ${className}`}>
      {title && (
        <div className="bg-white border-b-4 border-black p-4">
          <h2 className="retro-title text-4xl font-bold uppercase tracking-tight">{title}</h2>
        </div>
      )}
      <div className="p-6">
        {children}
      </div>
    </div>
  );
};

export default RetroCard;
