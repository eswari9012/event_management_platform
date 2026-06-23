import React from "react";
import { Check } from "lucide-react";

interface SeatMapProps {
  eventId: string;
  quantity: number;
  selectedSeats: string[];
  onSeatToggle: (seat: string) => void;
}

export const SeatMap: React.FC<SeatMapProps> = ({
  eventId,
  quantity,
  selectedSeats,
  onSeatToggle
}) => {
  const rows = ["A", "B", "C", "D"];
  const cols = Array.from({ length: 10 }, (_, i) => i + 1);

  // Deterministically block certain seats based on the eventId so the seating map looks realistically populated!
  const isSeatBlocked = (row: string, col: number) => {
    // Generate a simple hash value from event ID + row + col
    const seatId = `${row}-${col}`;
    let hash = 0;
    const combined = eventId + seatId;
    for (let i = 0; i < combined.length; i++) {
      hash = combined.charCodeAt(i) + ((hash << 5) - hash);
    }
    const val = Math.abs(Math.sin(hash));
    // roughly 30% of seats are blocked/booked already
    return val > 0.70;
  };

  const handleSeatClick = (row: string, col: number) => {
    const seatId = `${row}-${col}`;
    if (isSeatBlocked(row, col)) return;
    onSeatToggle(seatId);
  };

  return (
    <div className="space-y-6 flex flex-col items-center">
      <div className="w-full text-center">
        <h4 className="text-sm font-semibold font-display text-slate-700">Auditorium Seat Selection</h4>
        <p className="text-xs text-slate-400 mt-1">
          Select up to <strong className="text-slate-700">{quantity}</strong> seat{quantity > 1 ? "s" : ""} to pair with your tickets.
        </p>
      </div>

      {/* Screen Curved Projection Visual */}
      <div className="w-4/5 flex flex-col items-center select-none">
        <div className="w-full h-2 bg-gradient-to-r from-blue-500 via-cyan-400 to-indigo-500 rounded-full opacity-60 shadow-[0_4px_12px_rgba(59,130,246,0.3)]" />
        <span className="text-[9px] font-mono font-medium tracking-widest text-slate-400 text-center uppercase mt-1">STAGE / SCREEN FRONT</span>
      </div>

      {/* Seat Grid */}
      <div className="grid grid-cols-11 gap-2 p-4 bg-slate-50/50 rounded-2xl border border-slate-100 shadow-inner select-none max-w-full overflow-x-auto">
        {/* Placeholder Column Header */}
        <div className="w-8 h-8 flex items-center justify-center text-[10px] font-mono text-slate-400 font-semibold uppercase">Row</div>
        
        {cols.map((num) => (
          <div key={num} className="w-8 h-8 flex items-center justify-center text-[10px] font-mono text-slate-400 font-semibold">
            {num}
          </div>
        ))}

        {rows.map((row) => (
          <React.Fragment key={row}>
            {/* Row Identifier Label */}
            <div className="w-8 h-8 flex items-center justify-center text-xs font-semibold text-slate-400 uppercase">
              {row}
            </div>

            {/* Individual Seat Buttons */}
            {cols.map((col) => {
              const seatId = `${row}-${col}`;
              const isBlocked = isSeatBlocked(row, col);
              const isSelected = selectedSeats.includes(seatId);

              let btnStyle = "bg-white border-slate-200 text-slate-600 hover:bg-slate-100 hover:border-slate-300";
              if (isBlocked) {
                btnStyle = "bg-slate-200 border-slate-200 text-slate-400 cursor-not-allowed opacity-40";
              } else if (isSelected) {
                btnStyle = "bg-cyan-500 border-cyan-500 text-white hover:bg-cyan-600 shadow-sm shadow-cyan-100 scale-105";
              }

              return (
                <button
                  key={col}
                  disabled={isBlocked}
                  onClick={() => handleSeatClick(row, col)}
                  type="button"
                  className={`w-8 h-8 rounded-lg border text-[10px] font-mono font-medium flex items-center justify-center transition-all ${btnStyle}`}
                >
                  {isSelected ? <Check size={12} className="stroke-[3]" /> : col}
                </button>
              );
            })}
          </React.Fragment>
        ))}
      </div>

      {/* Legends indicator */}
      <div className="flex gap-6 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <div className="w-4.5 h-4.5 bg-white border border-slate-200 rounded-md" />
          <span>Available</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4.5 h-4.5 bg-cyan-500 rounded-md shadow-sm" />
          <span>Selected</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4.5 h-4.5 bg-slate-200 opacity-40 rounded-md" />
          <span>Booked</span>
        </div>
      </div>
    </div>
  );
};
