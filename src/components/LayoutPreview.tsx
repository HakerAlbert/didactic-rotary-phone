import React from 'react';
import { GameLayout } from '../types';

interface LayoutPreviewProps {
  layout: GameLayout;
  size?: number;
}

export const LayoutPreview: React.FC<LayoutPreviewProps> = ({ layout, size = 48 }) => {
  // Sort tiles by Z (lowest first) so upper layers overlay lower ones in SVG
  const sortedTiles = [...layout.tiles].sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x);

  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 100 100" 
      className="overflow-visible select-none pointer-events-none drop-shadow-sm"
    >
      <defs>
        <linearGradient id="lightTileGrad0" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e8dec5" />
          <stop offset="100%" stopColor="#d1c4a5" />
        </linearGradient>
        <linearGradient id="lightTileGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fdf9ee" />
          <stop offset="100%" stopColor="#ebdcb8" />
        </linearGradient>
        <linearGradient id="lightTileGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fffcf5" />
          <stop offset="100%" stopColor="#f3e5be" />
        </linearGradient>
        <linearGradient id="lightTileGrad3" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffd700" />
          <stop offset="100%" stopColor="#daa520" />
        </linearGradient>
      </defs>

      {sortedTiles.map((tile) => {
        // Tile dimensions in viewBox units (0-100 scale)
        const w = 12;
        const h = 18;
        const x = tile.x - w / 2;
        const y = tile.y - h / 2;
        const zOffset = tile.z * 1.5;

        // Color based on Z layer
        let fill = "url(#lightTileGrad0)";
        let stroke = "#a69374";
        if (tile.z === 1) {
          fill = "url(#lightTileGrad1)";
          stroke = "#c4b08c";
        } else if (tile.z === 2) {
          fill = "url(#lightTileGrad2)";
          stroke = "#b89e6e";
        } else if (tile.z >= 3) {
          fill = "url(#lightTileGrad3)";
          stroke = "#996b00";
        }

        return (
          <g key={tile.id} transform={`translate(0, ${-zOffset})`}>
            {/* Tile shadow */}
            <rect
              x={x + 1}
              y={y + 1.5}
              width={w}
              height={h}
              rx={1.5}
              fill="rgba(80,50,20,0.15)"
            />
            {/* Tile body */}
            <rect
              x={x}
              y={y}
              width={w}
              height={h}
              rx={1.5}
              fill={fill}
              stroke={stroke}
              strokeWidth={0.6}
            />
            {/* Top highlight line for 3D feel */}
            <line
              x1={x + 1}
              y1={y + 0.8}
              x2={x + w - 1}
              y2={y + 0.8}
              stroke="rgba(255,255,255,0.7)"
              strokeWidth={0.5}
            />
          </g>
        );
      })}
    </svg>
  );
};
