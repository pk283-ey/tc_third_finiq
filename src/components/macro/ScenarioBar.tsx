import { useState, useRef, useEffect } from "react";
import { Bookmark, Layers, RefreshCw, Zap, Pencil, Check } from "lucide-react";
import type { Scenario } from "@/data/macroSimulatorData";

interface Props {
  scenarioName: string;
  onScenarioNameChange: (n: string) => void;
  onSave: () => void;
  onCompareToggle: () => void;
  isComparing: boolean;
  savedCount: number;
  onReset: () => void;
  onRunProjection: () => void;
  isRunning: boolean;
  lastRefreshed: string;
  onRefreshData: () => void;
}

const ScenarioBar = ({
  scenarioName, onScenarioNameChange, onSave, onCompareToggle,
  isComparing, savedCount, onReset, onRunProjection, isRunning,
  lastRefreshed, onRefreshData,
}: Props) => {
  const [editing, setEditing] = useState(false);
  const [tempName, setTempName] = useState(scenarioName);
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { if (editing) inputRef.current?.focus(); }, [editing]);

  const handleSave = () => {
    setSaved(true);
    onSave();
    setTimeout(() => setSaved(false), 1200);
  };

  const handleReset = () => {
    if (!confirmReset) { setConfirmReset(true); return; }
    onReset();
    setConfirmReset(false);
  };

  return (
    <div
      className="fixed top-16 left-0 right-0 z-30 h-[52px] flex items-center px-6 border-b"
      style={{ background: "#0F2035", borderBottomColor: "rgba(201,168,76,0.2)" }}
    >
      {/* Left spacer for panel */}
      <div className="w-[340px] shrink-0 flex items-center gap-3">
        <span className="text-[11px] uppercase tracking-wider text-muted-foreground">Active Scenario</span>
        {editing ? (
          <input
            ref={inputRef}
            value={tempName}
            onChange={e => setTempName(e.target.value)}
            onBlur={() => { setEditing(false); onScenarioNameChange(tempName); }}
            onKeyDown={e => { if (e.key === "Enter") { setEditing(false); onScenarioNameChange(tempName); } }}
            className="bg-transparent text-white text-sm font-bold border-b border-gold outline-none w-32"
          />
        ) : (
          <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 text-white text-sm font-bold hover:text-gold transition-colors">
            {scenarioName}
            <Pencil className="w-3 h-3 text-muted-foreground" />
          </button>
        )}
      </div>

      {/* Centre buttons */}
      <div className="flex-1 flex justify-center gap-2">
        <button
          onClick={handleSave}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-300 ${
            saved ? "bg-gold text-navy border-gold" : "border-gold/60 text-gold hover:bg-gold/10"
          }`}
        >
          {saved ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
          {saved ? "Saved!" : "Save Scenario"}
        </button>
        <button
          onClick={onCompareToggle}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
            isComparing ? "bg-gold text-navy border-gold" : "border-gold/60 text-gold hover:bg-gold/10"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Compare{savedCount > 0 ? ` (${savedCount})` : ""}
        </button>
        <div className="relative">
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-muted-foreground/40 text-muted-foreground hover:text-white hover:border-white/40 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset to Actuals
          </button>
          {confirmReset && (
            <div className="absolute top-full mt-1 left-0 bg-card border border-border rounded-lg p-2 text-xs shadow-lg z-50 whitespace-nowrap">
              <span className="text-foreground">Reset all changes?</span>
              <button onClick={() => { onReset(); setConfirmReset(false); }} className="ml-2 text-gold font-bold">Yes</button>
              <button onClick={() => setConfirmReset(false)} className="ml-2 text-muted-foreground">Cancel</button>
            </div>
          )}
        </div>
        <button
          onClick={onRunProjection}
          disabled={isRunning}
          className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold bg-gold text-navy hover:bg-gold/90 transition-colors disabled:opacity-60"
        >
          {isRunning ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Zap className="w-3.5 h-3.5" />
          )}
          Run Projection
        </button>
      </div>

      {/* Right side */}
      <div className="shrink-0 flex items-center gap-2">
        <span className="text-[11px] text-muted-foreground">Last Refreshed:</span>
        <span className="text-xs font-mono text-white">{lastRefreshed}</span>
        <button onClick={onRefreshData} className="text-gold hover:text-gold/80 transition-colors">
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default ScenarioBar;
