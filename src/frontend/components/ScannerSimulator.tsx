import React, { useState } from "react";
import { QrCode, CheckCircle2, ShieldAlert, Loader2, ArrowRight } from "lucide-react";
import { Booking } from "../types";

interface ScannerSimulatorProps {
  onScanSuccess: () => void;
  availableBookings?: Booking[];
}

export const ScannerSimulator: React.FC<ScannerSimulatorProps> = ({
  onScanSuccess,
  availableBookings = []
}) => {
  const [scannedCode, setScannedCode] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [feedback, setFeedback] = useState<{
    status: "idle" | "success" | "error";
    message: string;
    booking?: Booking;
  }>({ status: "idle", message: "" });

  const handleVerify = async (code: string) => {
    if (!code) return;
    setIsValidating(true);
    setFeedback({ status: "idle", message: "" });

    try {
      const response = await fetch("/api/organizer/verify-ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketCodeOrId: code })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to scan ticket code");
      }

      setFeedback({
        status: "success",
        message: data.message || "Entry Allowed! Ticket is mathematically verified.",
        booking: data.booking
      });

      onScanSuccess();
    } catch (err: any) {
      console.error(err);
      setFeedback({
        status: "error",
        message: err.message || "Invalid ticket signature or validation failure."
      });
    } finally {
      setIsValidating(false);
    }
  };

  const handleQuickSelect = (code: string) => {
    setScannedCode(code);
    handleVerify(code);
  };

  return (
    <div className="p-5 bg-slate-900 text-slate-100 rounded-2xl border border-slate-800 shadow-xl space-y-4 max-w-md mx-auto">
      {/* Device Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-cyan-950 text-cyan-400 rounded-lg">
            <QrCode size={16} />
          </div>
          <div>
            <h4 className="text-xs font-semibold font-display text-slate-200">Terminal GateScanner Pro</h4>
            <p className="text-[9px] font-mono text-cyan-400 uppercase tracking-widest leading-none">Status: Connected</p>
          </div>
        </div>
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
      </div>

      {/* Manual Input Container */}
      <div className="space-y-2">
        <label className="block text-[9px] font-mono text-slate-400 uppercase font-semibold">Enter Code / Scan Hash</label>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="e.g. EHB-QR-214481-TECH"
            value={scannedCode}
            onChange={(e) => setScannedCode(e.target.value)}
            disabled={isValidating}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 font-mono focus:outline-hidden focus:border-cyan-500 placeholder-slate-600 uppercase"
          />
          <button
            onClick={() => handleVerify(scannedCode)}
            disabled={isValidating || !scannedCode}
            className="bg-cyan-500 hover:bg-cyan-600 disabled:opacity-50 text-slate-950 font-semibold text-xs px-3 rounded-lg flex items-center gap-1 cursor-pointer transition"
          >
            {isValidating ? (
              <Loader2 size={12} className="animate-spin text-slate-950" />
            ) : (
              "Verify"
            )}
          </button>
        </div>
      </div>

      {/* Feedback States screen */}
      <div className="min-h-24 bg-slate-950 rounded-xl border border-slate-800/80 p-4 flex flex-col justify-center items-center">
        {feedback.status === "idle" && !isValidating && (
          <div className="text-center space-y-1">
            <QrCode size={28} className="mx-auto text-slate-700 animate-pulse" />
            <p className="text-[11px] text-slate-400 font-medium">Capture ticket QR from client</p>
            <p className="text-[9px] text-slate-500">Scan QR codes to log real-time entries</p>
          </div>
        )}

        {isValidating && (
          <div className="text-center space-y-2">
            <Loader2 size={24} className="mx-auto animate-spin text-cyan-400" />
            <p className="text-[10px] text-slate-300 font-mono uppercase tracking-wider">Verifying Cryptography...</p>
          </div>
        )}

        {feedback.status === "success" && feedback.booking && (
          <div className="text-center space-y-2 animate-scale-up">
            <CheckCircle2 size={28} className="mx-auto text-emerald-400" />
            <div>
              <p className="text-[11px] font-bold text-emerald-400 font-display">{feedback.message}</p>
              <p className="text-[9px] text-slate-400 mt-1 uppercase font-mono">
                Booking ID: {feedback.booking.id}
              </p>
              <div className="bg-slate-900 border border-slate-800/80 p-2 rounded-lg mt-3 text-left space-y-1 max-w-full">
                <p className="text-[10px] text-slate-300 font-semibold truncate">Event: {feedback.booking.eventTitle}</p>
                <div className="flex justify-between text-[9px] text-slate-400">
                  <span>Name: {feedback.booking.userName}</span>
                  <span>Qty: {feedback.booking.ticketQuantity} ticket(s)</span>
                </div>
                {feedback.booking.seatsBooked.length > 0 && (
                  <p className="text-[8px] font-mono text-cyan-400 mt-1">
                    Allocated Seats: {feedback.booking.seatsBooked.join(", ")}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {feedback.status === "error" && (
          <div className="text-center space-y-2 animate-scale-up">
            <ShieldAlert size={28} className="mx-auto text-rose-500" />
            <div>
              <p className="text-[11px] font-bold text-rose-400 font-display">{feedback.message}</p>
              <p className="text-[9px] text-slate-500 mt-1">Check signature keys or confirm payment status.</p>
            </div>
          </div>
        )}
      </div>

      {/* Quick Access Simulator help for ease of testing */}
      {availableBookings.length > 0 && (
        <div id="quick-tickets" className="space-y-1.5 pt-2">
          <p className="text-[8px] font-mono text-slate-400 uppercase font-semibold">Demo Sandbox: Available Active Tickets</p>
          <div className="grid grid-cols-1 gap-1 max-h-24 overflow-y-auto pr-1">
            {availableBookings.map((b) => (
              <button
                key={b.id}
                onClick={() => handleQuickSelect(b.qrCode)}
                disabled={isValidating}
                className="w-full bg-slate-950 border border-slate-800/80 hover:border-cyan-500/50 p-1.5 rounded-lg text-left text-[9px] flex items-center justify-between cursor-pointer group transition"
              >
                <div className="truncate pr-2">
                  <div className="text-slate-300 font-semibold truncate group-hover:text-cyan-400 flex items-center gap-1">
                    <span>{b.userName}</span>
                    <span className="text-[8px] font-mono text-slate-500">({b.ticketQuantity} ticket)</span>
                  </div>
                  <div className="text-slate-500 font-mono truncate">{b.qrCode}</div>
                </div>
                <ArrowRight size={10} className="text-slate-600 group-hover:text-cyan-400 select-none flex-shrink-0 transition" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
