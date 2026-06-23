import React from "react";

interface QrProps {
  value: string;
  size?: number;
}

export const QrCodeGenerator: React.FC<QrProps> = ({ value, size = 160 }) => {
  // Simple deterministic hash to build a robust pixel map
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = value.charCodeAt(i) + ((hash << 5) - hash);
  }

  const gridCount = 15;
  const pixels: boolean[][] = [];

  // Generate a mock authentic looking QR grid based on the hash string
  for (let r = 0; r < gridCount; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < gridCount; c++) {
      // Create classic QR finder anchors in the top-left, top-right, and bottom-left corrers
      const isAnchorTL = r < 4 && c < 4;
      const isAnchorTR = r < 4 && c >= gridCount - 4;
      const isAnchorBL = r >= gridCount - 4 && c < 4;

      if (isAnchorTL || isAnchorTR || isAnchorBL) {
        // Render precise bullseye rings for anchors
        const isCenter = (r === 1 || r === 2) && (c === 1 || c === 2);
        const isBorder = r === 0 || r === 3 || c === 0 || c === 3 || r === gridCount - 1 || r === gridCount - 4 || c === gridCount - 1 || c === gridCount - 4;
        
        if (isAnchorTL) {
          row.push((r === 1 && c === 1) || (r === 2 && c === 1) || (r === 1 && c === 2) || (r === 2 && c === 2) || r === 0 || r === 3 || c === 0 || c === 3);
        } else if (isAnchorTR) {
          row.push((r === 1 && c === gridCount - 2) || (r === 2 && c === gridCount - 2) || (r === 1 && c === gridCount - 3) || (r === 2 && c === gridCount - 3) || r === 0 || r === 3 || c === gridCount - 1 || c === gridCount - 4);
        } else {
          row.push((r === gridCount - 2 && c === 1) || (r === gridCount - 3 && c === 1) || (r === gridCount - 2 && c === 2) || (r === gridCount - 3 && c === 2) || r === gridCount - 1 || r === gridCount - 4 || c === 0 || c === 3);
        }
      } else {
        // Random looking (but deterministic) noise for other cells
        const seedValue = Math.abs(Math.sin(hash + (r * 13) + (c * 37)));
        row.push(seedValue > 0.48);
      }
    }
    pixels.push(row);
  }

  const cellSize = size / gridCount;

  return (
    <div className="flex flex-col items-center justify-center p-3 bg-white border border-slate-100 rounded-xl shadow-xs">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rounded-lg">
        <rect width={size} height={size} fill="#ffffff" />
        {pixels.map((row, r) =>
          row.map((active, c) => (
            active ? (
              <rect
                key={`${r}-${c}`}
                x={c * cellSize}
                y={r * cellSize}
                width={cellSize + 0.5} // slightly overlap to avoid gaps
                height={cellSize + 0.5}
                fill="#0f172a"
              />
            ) : null
          ))
        )}
      </svg>
      <span className="mt-2 font-mono text-[10px] tracking-widest text-slate-400 select-all uppercase">
        {value}
      </span>
    </div>
  );
};
