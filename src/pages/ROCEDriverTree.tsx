import { useState, useCallback, useMemo, useEffect } from "react";
import { useLocation } from "react-router-dom";
import DashboardNavbar from "@/components/dashboard/DashboardNavbar";
import AIInsightsPanel from "@/components/dashboard/AIInsightsPanel";
import ROCEControlPanel from "@/components/roce/ROCEControlPanel";
import ROCETreeCanvas from "@/components/roce/ROCETreeCanvas";
import { buildROCETree, getAllNodes, computeCascadedValues } from "@/data/roceTreeData";
import type { TreeNode } from "@/data/roceTreeData";
import { ChevronsRight, ChevronsLeft } from "lucide-react";

const ROCEDriverTree = () => {
  const location = useLocation();
  const state = location.state as {
    industry?: string;
    turnover?: string;
    parsedData?: any;
  } | null;

  const industry = state?.industry || "Pharma";
  const turnover = state?.turnover || "₹2,000–10,000 Cr";
  const parsedData = state?.parsedData ?? null;

  const [insightsOpen, setInsightsOpen] = useState(false);
  const [levelVisibility, setLevelVisibility] = useState<Record<number, boolean>>({
    1: true, 2: true, 3: true, 4: true, 5: true,
  });
  const [pinnedNodeIds, setPinnedNodeIds] = useState<string[]>([]);
  const [simulatedValues, setSimulatedValues] = useState<Record<string, number>>({});
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());

  const tree = useMemo(() => buildROCETree(industry), [industry]);
  const allNodes = useMemo(() => getAllNodes(tree), [tree]);

  // Compute cascaded values: when a pinned node is adjusted, all ancestors update
  const cascadedValues = useMemo(
    () => computeCascadedValues(tree, simulatedValues),
    [tree, simulatedValues]
  );

  // Initialize all nodes as expanded
  useEffect(() => {
    const allIds = new Set(allNodes.filter(n => n.children.length > 0).map(n => n.id));
    setExpandedNodes(allIds);
  }, [allNodes]);

  const toggleLevel = useCallback((level: number) => {
    setLevelVisibility(prev => ({ ...prev, [level]: !prev[level] }));
  }, []);

  const toggleNodeExpand = useCallback((nodeId: string) => {
    setExpandedNodes(prev => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  }, []);

  const expandAll = useCallback(() => {
    const allIds = new Set(allNodes.filter(n => n.children.length > 0).map(n => n.id));
    setExpandedNodes(allIds);
  }, [allNodes]);

  const collapseAll = useCallback(() => {
    setExpandedNodes(new Set(["l1-roce"]));
  }, []);

  const pinNode = useCallback((nodeId: string) => {
    setPinnedNodeIds(prev => {
      if (prev.includes(nodeId)) return prev.filter(id => id !== nodeId);
      if (prev.length >= 3) return prev;
      return [...prev, nodeId];
    });
  }, []);

  const unpinNode = useCallback((nodeId: string) => {
    setPinnedNodeIds(prev => prev.filter(id => id !== nodeId));
    setSimulatedValues(prev => {
      const next = { ...prev };
      delete next[nodeId];
      return next;
    });
  }, []);

  const setSimValue = useCallback((nodeId: string, value: number) => {
    setSimulatedValues(prev => ({ ...prev, [nodeId]: value }));
  }, []);

  const resetSimulation = useCallback(() => {
    setSimulatedValues({});
  }, []);

  // Simulated ROCE from cascaded values
  const simulatedROCE = useMemo(() => {
    if (Object.keys(simulatedValues).length === 0) return null;
    return cascadedValues["l1-roce"] ?? null;
  }, [simulatedValues, cascadedValues]);

  const pinnedNodes = pinnedNodeIds.map(id => allNodes.find(n => n.id === id)).filter(Boolean) as TreeNode[];

  return (
    <div className="h-screen overflow-hidden bg-canvas flex flex-col">
      <DashboardNavbar
        industry={industry}
        turnover={turnover}
        onToggleInsights={() => setInsightsOpen(o => !o)}
        extraActions={
          <div className="flex items-center gap-1">
            <button
              onClick={expandAll}
              className="p-1.5 rounded border border-gold/40 text-gold hover:bg-gold/10 transition-colors"
              title="Expand All"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
            <button
              onClick={collapseAll}
              className="p-1.5 rounded border border-gold/40 text-gold hover:bg-gold/10 transition-colors"
              title="Collapse All"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
          </div>
        }
      />

      <div className="flex flex-1 pt-16 overflow-hidden">
        <ROCEControlPanel
          levelVisibility={levelVisibility}
          onToggleLevel={toggleLevel}
          pinnedNodes={pinnedNodes}
          onUnpinNode={unpinNode}
          allNodes={allNodes}
          onPinNode={pinNode}
          simulatedValues={simulatedValues}
          onSimValueChange={setSimValue}
          onResetSimulation={resetSimulation}
          actualROCE={tree.value ?? 0}
          simulatedROCE={simulatedROCE}
        />

        <ROCETreeCanvas
          tree={tree}
          levelVisibility={levelVisibility}
          expandedNodes={expandedNodes}
          onToggleExpand={toggleNodeExpand}
          pinnedNodeIds={pinnedNodeIds}
          onPinNode={pinNode}
          simulatedValues={simulatedValues}
          cascadedValues={cascadedValues}
        />
      </div>

      <AIInsightsPanel
        open={insightsOpen}
        onClose={() => setInsightsOpen(false)}
        parsedData={parsedData}
      />
    </div>
  );
};

export default ROCEDriverTree;
