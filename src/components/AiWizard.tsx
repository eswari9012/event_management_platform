import React, { useState } from "react";
import { Sparkles, Loader2, Check } from "lucide-react";

interface AiWizardProps {
  title: string;
  category: string;
  venue: string;
  onDescriptionGenerated: (desc: string) => void;
}

export const AiWizard: React.FC<AiWizardProps> = ({
  title,
  category,
  venue,
  onDescriptionGenerated
}) => {
  const [tone, setTone] = useState("Vibrant");
  const [extraContext, setExtraContext] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleGenerate = async () => {
    if (!title || !category || !venue) {
      setErrorMsg("Please fill in Title, Category, and Venue in the form first so the AI has context.");
      return;
    }

    setIsGenerating(true);
    setErrorMsg(null);
    setSuccess(false);

    try {
      const response = await fetch("/api/ai/describe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          venue,
          context: `Write this with a ${tone} tone. Extra instructions: ${extraContext}`
        })
      });

      if (!response.ok) {
        throw new Error("Unable to contact server-side Gemini gateway");
      }

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }

      onDescriptionGenerated(data.description);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to generate AI description. Using smart fallback.");
      
      // Smart offline fallback copy for preseed demo in case keys are empty
      const fallback = `Unleash your passion at '${title}'! Settle in for a wonderful ${category} occasion happening at ${venue}. This highly curated agenda features top-notch industry presentations, collaborative roundtable panels, and custom workspaces. Perfect for anyone interested in exploring breakthroughs. Secure your seats today!`;
      onDescriptionGenerated(fallback);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-3.5 shadow-sm">
      <div className="flex items-center gap-1.5 text-slate-800">
        <Sparkles size={16} className="text-cyan-500 fill-cyan-500 animate-pulse" />
        <h4 className="text-xs font-semibold font-display">AI Copywriter Assistant (Gemini)</h4>
      </div>

      <div className="grid grid-cols-2 gap-3.5">
        <div>
          <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1 font-semibold">Vibe / Tone</label>
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            className="w-full text-xs p-1.5 bg-white border border-slate-200 rounded-md focus:outline-hidden focus:ring-1 focus:ring-cyan-500"
          >
            <option value="Vibrant">Vibrant & Excited</option>
            <option value="Professional">Professional (Corporate)</option>
            <option value="Cinematic">Dramatic (Cinematic)</option>
            <option value="Informal">Friendly & Casual</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1 font-semibold">Extra Context (Optional)</label>
          <input
            type="text"
            placeholder="e.g. Bring a yoga mat, strictly 18+"
            value={extraContext}
            onChange={(e) => setExtraContext(e.target.value)}
            className="w-full text-xs p-1.5 bg-white border border-slate-200 rounded-md focus:outline-hidden-none focus:ring-1 focus:ring-cyan-500"
          />
        </div>
      </div>

      {errorMsg && (
        <p className="text-[10px] text-red-500 select-none flex items-center gap-1 font-medium bg-red-50/50 p-1.5 rounded-sm border border-red-100 animate-slide-up">
          ⚠️ {errorMsg}
        </p>
      )}

      <button
        type="button"
        disabled={isGenerating}
        onClick={handleGenerate}
        className="w-full py-1.5 bg-slate-800 text-white hover:bg-slate-900 border border-slate-700/50 hover:border-slate-800 text-xs font-semibold rounded-lg shadow-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 transition"
      >
        {isGenerating ? (
          <>
            <Loader2 size={13} className="animate-spin text-cyan-400" />
            <span>Consulting Gemini AI...</span>
          </>
        ) : success ? (
          <>
            <Check size={13} className="text-emerald-400 stroke-[3]" />
            <span className="text-emerald-400">Description Generated!</span>
          </>
        ) : (
          <>
            <Sparkles size={13} className="text-cyan-400 fill-cyan-400" />
            <span>Autofill Description with Gemini</span>
          </>
        )}
      </button>
    </div>
  );
};
