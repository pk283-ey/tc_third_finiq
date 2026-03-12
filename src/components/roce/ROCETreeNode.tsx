import { useState } from "react";
import { ChevronRight } from "lucide-react";
import type { TreeNode } from "@/data/roceTreeData";

interface Props {
  node: TreeNode;
  isExpanded: boolean;
  isPinned: boolean;
  simulatedValue?: number;
  onToggleExpand: () => void;
  onPin: () => void;
  onHover: (id: string | null) => void;
}

const ROCETreeNode = ({
  node,
  isExpanded,
  isPinned,
  simulatedValue,
  onToggleExpand,
  onPin,
  onHover,
}: Props) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const isL1 = node.level === 1;
  const hasChildren = node.children.length > 0;
  const isSimulated = simulatedValue !== undefined;
  const displayValue = simulatedValue ?? node.value;
  const hiddenCount = hasChildren ? node.children.length : 0;

  const borderColor =
    node.benchmarkStatus === "above"
      ? "border-l-emerald-500"
      : node.benchmarkStatus === "near"
      ? "border-l-amber-400"
      : "border-l-red-500";

  return (
    <div
      className={`group relative rounded-lg border bg-white transition-all duration-200 cursor-pointer
        ${isL1 ? "border-gold border-2 shadow-lg" : "border-navy/15 border-l-4 " + borderColor}
        ${isPinned ? "ring-2 ring-gold bg-gold-light shadow-md" : "hover:shadow-lg hover:border-gold/50"}
        ${isSimulated ? "ring-1 ring-amber-400/50" : ""}
      `}
      style={isL1 ? { width: 190, minHeight: 84 } : undefined}
      onClick={(e) => {
        e.stopPropagation();
        onPin();
      }}
      onMouseEnter={() => {
        onHover(node.id);
        setShowTooltip(true);
      }}
      onMouseLeave={() => {
        onHover(null);
        setShowTooltip(false);
      }}
    >
      {/* SIM badge */}
      {isSimulated && (
        <span className="absolute -top-1.5 -right-1.5 text-[8px] font-bold bg-amber-400 text-navy px-1.5 py-0.5 rounded-full shadow">
          SIM
        </span>
      )}

      <div className="px-3 py-2">
        {/* Name */}
        <p className={`font-bold text-navy truncate ${isL1 ? "text-[14px]" : "text-[12px]"}`}>
          {node.name}
        </p>

        {/* Value */}
        <div className="flex items-baseline gap-1 mt-0.5">
          <span className={`font-mono font-bold ${isSimulated ? "text-gold" : "text-gold"} ${isL1 ? "text-[20px]" : "text-[16px]"}`}>
            {displayValue !== null ? (
              node.unit === "%" ? `${displayValue.toFixed(1)}` :
              typeof displayValue === 'number' ? displayValue.toLocaleString("en-IN") : "—"
            ) : "—"}
          </span>
          <span className="text-[11px] text-muted-foreground">{node.unit}</span>
        </div>

        {/* MoM delta */}
        <div className="flex items-center gap-1 mt-0.5">
          <span className={`text-[10px] font-mono font-semibold ${
            node.momChange > 0 ? "text-emerald-600" : node.momChange < 0 ? "text-red-500" : "text-muted-foreground"
          }`}>
            {node.momChange > 0 ? "▲" : node.momChange < 0 ? "▼" : "–"}
            {Math.abs(node.momChange)}%
          </span>
          {node.isEstimated && (
            <span className="text-[9px] text-amber-500" title="Industry benchmark estimate">ⓘ</span>
          )}
        </div>
      </div>

      {/* Expand/Collapse chevron */}
      {hasChildren && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleExpand();
          }}
          className="absolute right-1 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-navy/5 transition-colors"
        >
          <ChevronRight className={`w-3.5 h-3.5 text-navy/40 transition-transform duration-200 ${
            isExpanded ? "rotate-90" : ""
          }`} />
          {!isExpanded && hiddenCount > 0 && (
            <span className="absolute -bottom-1 -right-1 text-[8px] font-bold bg-navy text-white px-1 py-0 rounded-full min-w-[14px] text-center">
              +{hiddenCount}
            </span>
          )}
        </button>
      )}

      {/* Formula tooltip on hover */}
      {showTooltip && node.formula && (
        <div className="absolute left-1/2 -translate-x-1/2 -top-10 z-50 pointer-events-none">
          <div className="bg-navy border border-gold/30 rounded-md px-2.5 py-1 shadow-lg whitespace-nowrap">
            <span className="text-[10px] font-mono text-white/80">{node.formula}</span>
          </div>
          <div className="w-2 h-2 bg-navy border-b border-r border-gold/30 rotate-45 mx-auto -mt-1" />
        </div>
      )}

      {/* Selected pulsing glow */}
      {isPinned && (
        <div className="absolute inset-0 rounded-lg animate-pill-glow pointer-events-none" />
      )}
    </div>
  );
};

export default ROCETreeNode;
