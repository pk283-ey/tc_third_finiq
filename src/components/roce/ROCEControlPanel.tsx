import { useState } from "react";
import { X, Search, RotateCcw } from "lucide-react";
import type { TreeNode } from "@/data/roceTreeData";

interface Props {
  levelVisibility: Record<number, boolean>;
  onToggleLevel: (level: number) => void;
  pinnedNodes: TreeNode[];
  onUnpinNode: (id: string) => void;
  allNodes: TreeNode[];
  onPinNode: (id: string) => void;
  simulatedValues: Record<string, number>;
  onSimValueChange: (id: string, value: number) => void;
  onResetSimulation: () => void;
  actualROCE: number;
  simulatedROCE: number | null;
}

const levelDescriptions: Record<number, { label: string; desc: string }> = {
  1: { label: "L1 · ROCE", desc: "Return on Capital Employed" },
  2: { label: "L2 · EBIT & Capital Employed", desc: "Primary decomposition" },
  3: { label: "L3 · Revenue, Cost, Assets, WC", desc: "Core financial drivers" },
  4: { label: "L4 · Industry Sub-Drivers", desc: "Sector-specific breakdown" },
  5: { label: "L5 · Operational Levers", desc: "Granular action items" },
};

const ROCEControlPanel = ({
  levelVisibility,
  onToggleLevel,
  pinnedNodes,
  onUnpinNode,
  allNodes,
  onPinNode,
  simulatedValues,
  onSimValueChange,
  onResetSimulation,
  actualROCE,
  simulatedROCE,
}: Props) => {
  const [search, setSearch] = useState("");

  const filteredNodes = search.trim()
    ? allNodes.filter(n => n.name.toLowerCase().includes(search.toLowerCase()))
    : [];

  const roceDelta = simulatedROCE !== null ? simulatedROCE - actualROCE : 0;

  return (
    <aside className="fixed left-0 top-16 bottom-0 w-[320px] bg-navy z-30 border-r border-white/5 flex flex-col overflow-y-auto">
      {/* SECTION A: Level Visibility */}
      <div className="px-5 pt-5 pb-4">
        <span className="text-[11px] font-bold text-gold uppercase tracking-[0.15em]">Tree Levels</span>
        <p className="text-[12px] text-white/40 mt-0.5 mb-3">Toggle which levels are visible on the canvas.</p>

        <div className="flex flex-col gap-2">
          {[1, 2, 3, 4, 5].map(level => {
            const info = levelDescriptions[level];
            const isOn = levelVisibility[level];
            const isLocked = level === 1;
            return (
              <div key={level} className="flex items-center justify-between">
                <div>
                  <p className="text-[13px] font-bold text-white">{info.label}</p>
                  <p className="text-[11px] text-white/40">{info.desc}</p>
                </div>
                <button
                  onClick={() => !isLocked && onToggleLevel(level)}
                  disabled={isLocked}
                  className={`w-10 h-5 rounded-full transition-colors relative ${
                    isOn ? "bg-gold" : "bg-white/20"
                  } ${isLocked ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                    isOn ? "translate-x-5" : "translate-x-0.5"
                  }`} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="h-px bg-white/10 mx-5" />

      {/* SECTION B: Node Focus */}
      <div className="px-5 py-4">
        <span className="text-[11px] font-bold text-gold uppercase tracking-[0.15em]">Node Focus</span>
        <p className="text-[12px] text-white/40 mt-0.5 mb-3">Pin up to 3 nodes to track their values and run simulations.</p>

        {/* Search */}
        <div className="relative mb-3">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/40" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search a driver node..."
            className="w-full bg-white border border-navy/30 rounded-md pl-8 pr-3 py-1.5 text-xs text-navy placeholder:text-navy/40 outline-none focus:ring-2 focus:ring-gold"
          />
          {filteredNodes.length > 0 && search.trim() && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-navy/20 rounded-md shadow-lg max-h-40 overflow-y-auto z-10">
              {filteredNodes.slice(0, 8).map(node => (
                <button
                  key={node.id}
                  onClick={() => { onPinNode(node.id); setSearch(""); }}
                  className="w-full text-left px-3 py-1.5 text-xs text-navy hover:bg-gold/10 transition-colors flex items-center gap-2"
                >
                  <span className="text-[9px] font-mono font-bold text-gold bg-gold/10 px-1.5 py-0.5 rounded">L{node.level}</span>
                  {node.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Pinned Nodes */}
        {pinnedNodes.length === 0 ? (
          <p className="text-[12px] text-white/30 italic">Click any node on the tree to pin it here.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {pinnedNodes.map(node => {
              const simVal = simulatedValues[node.id];
              const displayVal = simVal ?? node.value;
              return (
                <div key={node.id} className="bg-white/5 rounded-lg p-3 relative border border-white/10">
                  <button
                    onClick={() => onUnpinNode(node.id)}
                    className="absolute top-2 right-2 text-white/30 hover:text-white/60 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[13px] font-bold text-white">{node.name}</span>
                    <span className="text-[9px] font-mono font-bold text-gold bg-gold/10 px-1.5 py-0.5 rounded">L{node.level}</span>
                  </div>
                  <p className="text-[15px] font-mono font-semibold text-gold">
                    {displayVal !== null ? displayVal.toLocaleString("en-IN") : "—"} {node.unit}
                  </p>
                  <div className="mt-2">
                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gold rounded-full transition-all"
                        style={{ width: `${Math.min(100, Math.max(5, Math.abs((node.value ?? 0) / actualROCE * 3)))}%` }}
                      />
                    </div>
                    <p className="text-[9px] text-white/30 mt-0.5">Contribution to ROCE</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="h-px bg-white/10 mx-5" />

      {/* SECTION C: Simulation Sliders */}
      {pinnedNodes.length > 0 && (
        <div className="px-5 py-4">
          <span className="text-[11px] font-bold text-gold uppercase tracking-[0.15em]">Simulate Impact</span>
          <p className="text-[12px] text-white/40 mt-0.5 mb-3">Adjust driver values to see real-time impact on ROCE.</p>

          <div className="flex flex-col gap-4">
            {pinnedNodes.map(node => {
              if (node.value === null) return null;
              const min = Math.round(node.value * 0.6);
              const max = Math.round(node.value * 1.4);
              const current = simulatedValues[node.id] ?? node.value;
              const currentROCE = simulatedROCE ?? actualROCE;
              const impactPP = currentROCE - actualROCE;

              return (
                <div key={node.id}>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[13px] font-bold text-white">{node.name}</span>
                    <span className="text-[9px] font-mono font-bold text-gold bg-gold/10 px-1.5 py-0.5 rounded">L{node.level}</span>
                  </div>
                  <div className="relative">
                    <input
                      type="range"
                      min={min}
                      max={max}
                      value={current}
                      onChange={e => onSimValueChange(node.id, parseFloat(e.target.value))}
                      className="w-full h-1.5 appearance-none rounded-full bg-white/10 cursor-pointer
                        [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
                        [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gold [&::-webkit-slider-thumb]:shadow-lg
                        [&::-webkit-slider-thumb]:cursor-grab"
                      style={{
                        background: `linear-gradient(to right, hsl(43, 45%, 54%) 0%, hsl(43, 45%, 54%) ${((current - min) / (max - min)) * 100}%, rgba(255,255,255,0.1) ${((current - min) / (max - min)) * 100}%, rgba(255,255,255,0.1) 100%)`
                      }}
                    />
                    <div className="flex justify-between text-[11px] text-white/30 mt-0.5 font-mono">
                      <span>{min.toLocaleString("en-IN")}</span>
                      <span className="text-gold font-semibold">{current.toLocaleString("en-IN")} {node.unit}</span>
                      <span>{max.toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-[11px] text-white/40">ROCE Impact:</span>
                    <span className={`text-[13px] font-mono font-bold ${
                      impactPP > 0 ? "text-emerald-400" : impactPP < 0 ? "text-red-400" : "text-white/40"
                    }`}>
                      {impactPP > 0 ? "+" : ""}{impactPP.toFixed(1)} pp
                      {impactPP > 0 ? " ▲" : impactPP < 0 ? " ▼" : ""}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ROCE Summary Box */}
          <div className="mt-4 p-3 rounded-lg border border-gold/40 bg-gold/5">
            <span className="text-[11px] text-white/40 uppercase tracking-wider">Simulated ROCE</span>
            <p className="text-[28px] font-mono font-bold text-gold leading-tight mt-0.5">
              {(simulatedROCE ?? actualROCE).toFixed(1)}%
            </p>
            <p className="text-[13px] text-white/40 font-mono mt-0.5">
              Actual ROCE: {actualROCE.toFixed(1)}%
            </p>
            {simulatedROCE !== null && (
              <span className={`inline-block mt-1 text-[11px] font-mono font-bold px-2 py-0.5 rounded-full ${
                roceDelta > 0 ? "bg-emerald-500/15 text-emerald-400" : roceDelta < 0 ? "bg-red-500/15 text-red-400" : "bg-white/10 text-white/40"
              }`}>
                {roceDelta > 0 ? "+" : ""}{roceDelta.toFixed(1)} pp vs Actual
              </span>
            )}
          </div>
        </div>
      )}

      {/* Reset — always visible when any simulation exists */}
      <div className="px-5 py-4">
        <button
          onClick={onResetSimulation}
          className={`flex items-center gap-1.5 text-gold text-[12px] hover:text-gold/80 transition-colors ${
            Object.keys(simulatedValues).length === 0 ? "opacity-40 pointer-events-none" : ""
          }`}
        >
          <RotateCcw className="w-3 h-3" />
          Reset All Sliders
        </button>
      </div>
    </aside>
  );
};

export default ROCEControlPanel;
