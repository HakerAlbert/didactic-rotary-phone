import React from 'react';
import * as Icons from 'lucide-react';

interface TileIconProps {
  name: string;
  className?: string;
  size?: number;
}

export const TileIcon: React.FC<TileIconProps> = ({ name, className = '', size = 20 }) => {
  // Safe lookup of Lucide icons to prevent crash
  let IconComponent = (Icons as any)[name];

  if (!IconComponent) {
    // Graceful fallbacks for key theme elements
    if (name === 'CherryBlossom') IconComponent = Icons.Flower2 || Icons.Flower;
    else if (name === 'CupSoda') IconComponent = Icons.Coffee || Icons.CupSoda;
    else IconComponent = Icons.Sparkles; // Global elegant fallback
  }

  return <IconComponent className={className} size={size} strokeWidth={2} />;
};
