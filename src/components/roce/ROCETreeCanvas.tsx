import { useState, useRef, useCallback } from "react";
import { Plus, Minus, Maximize2 } from "lucide-react";
import type { TreeNode } from "@/data/roceTreeData";
import ROCETreeNode from "./ROCETreeNode";

interface Props {
  tree: TreeNode;
  levelVisibility: Record<number, boolean>;
  expandedNodes: Set<string>;
  onToggleExpand: (id: string) => void;
  pinnedNodeIds: string[];
  onPinNode: (id: string) => void;
  simulatedValues: Record<string, number>;
  cascadedValues: Record<string, number>;
}

interface PositionedNode {
  node: TreeNode;
  x: number;
  y: number;
  children: PositionedNode[];
  visible: boolean;
}

const NODE_WIDTH = 180;
const NODE_HEIGHT = 88;
const H_GAP = 60;
const V_GAP = 16;

const layoutTree = (
  node: TreeNode,
  levelVisibility: Record<number, boolean>,
  expandedNodes: Set<string>,
  x: number = 0,
): { positioned: PositionedNode; height: number } => {
  const visible = levelVisibility[node.level] !== false;
  const isExpanded = expandedNodes.has(node.id);
  const childrenVisible = visible && isExpanded && node.children.length > 0;

  if (!childrenVisible || node.children.length === 0) {
    return {
      positioned: { node, x, y: 0, children: [], visible },
      height: NODE_HEIGHT,
    };
  }

  const childX = x + NODE_WIDTH + H_GAP;
  const childLayouts: { positioned: PositionedNode; height: number }[] = [];

  for (const child of node.children) {
    if (levelVisibility[child.level] === false) continue;
    childLayouts.push(layoutTree(child, levelVisibility, expandedNodes, childX));
  }

  if (childLayouts.length === 0) {
    return {
      positioned: { node, x, y: 0, children: [], visible },
      height: NODE_HEIGHT,
    };
  }

  const totalChildHeight = childLayouts.reduce((sum, cl) => sum + cl.height, 0) + (childLayouts.length - 1) * V_GAP;
  let currentY = -totalChildHeight / 2;

  const positionedChildren: PositionedNode[] = [];
  for (const cl of childLayouts) {
    cl.positioned.y = currentY + cl.height / 2;
    positionedChildren.push(cl.positioned);
    currentY += cl.height + V_GAP;
  }

  return {
    positioned: { node, x, y: 0, children: positionedChildren, visible },
    height: Math.max(NODE_HEIGHT, totalChildHeight),
  };
};

const flattenPositioned = (pn: PositionedNode, parentY: number = 0) => {
  const absY = parentY + pn.y;
  const result: (PositionedNode & { absY: number })[] = [{ ...pn, absY }];
  const connections: { from: { x: number; y: number }; to: { x: number; y: number }; toNodeId: string }[] = [];

  for (const child of pn.children) {
    const childAbsY = absY + child.y;
    connections.push({
      from: { x: pn.x + NODE_WIDTH, y: absY },
      to: { x: child.x, y: childAbsY },
      toNodeId: child.node.id,
    });
    const childResult = flattenPositioned(child, absY);
    result.push(...childResult.nodes);
    connections.push(...childResult.connections);
  }

  return { nodes: result, connections };
};

const ROCETreeCanvas = ({
  tree,
  levelVisibility,
  expandedNodes,
  onToggleExpand,
  pinnedNodeIds,
  onPinNode,
  simulatedValues,
  cascadedValues,
}: Props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pan, setPan] = useState({ x: 80, y: 0 });
  const [zoom, setZoom] = useState(0.85);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  const { positioned } = layoutTree(tree, levelVisibility, expandedNodes);
  const { nodes, connections } = flattenPositioned(positioned);

  const maxX = Math.max(...nodes.map(n => n.x)) + NODE_WIDTH + 100;
  const minY = Math.min(...nodes.map(n => n.absY)) - NODE_HEIGHT;
  const maxY = Math.max(...nodes.map(n => n.absY)) + NODE_HEIGHT;
  const canvasHeight = maxY - minY + 200;
  const offsetY = canvasHeight / 2;

  // Check if a node is in the simulation cascade path
  const isInCascadePath = (nodeId: string): boolean => {
    return cascadedValues[nodeId] !== undefined || simulatedValues[nodeId] !== undefined;
  };

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('[data-tree-node]')) return;
    setIsPanning(true);
    setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  }, [pan]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isPanning) return;
    setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
  }, [isPanning, panStart]);

  const handleMouseUp = useCallback(() => setIsPanning(false), []);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.05 : 0.05;
    setZoom(z => Math.min(1.5, Math.max(0.3, z + delta)));
  }, []);

  const fitToScreen = useCallback(() => {
    setZoom(0.85);
    setPan({ x: 80, y: 0 });
  }, []);

  return (
    <main
      ref={containerRef}
      className="flex-1 ml-[320px] overflow-hidden relative bg-canvas cursor-grab active:cursor-grabbing select-none"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
    >
      {/* Zoom controls */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-1 bg-white border border-border rounded-lg shadow-md p-1">
        <button onClick={() => setZoom(z => Math.min(1.5, z + 0.1))} className="p-1.5 hover:bg-muted rounded transition-colors" title="Zoom In">
          <Plus className="w-4 h-4 text-navy" />
        </button>
        <button onClick={() => setZoom(z => Math.max(0.3, z - 0.1))} className="p-1.5 hover:bg-muted rounded transition-colors" title="Zoom Out">
          <Minus className="w-4 h-4 text-navy" />
        </button>
        <div className="h-px bg-border" />
        <button onClick={fitToScreen} className="p-1.5 hover:bg-muted rounded transition-colors" title="Fit to Screen">
          <Maximize2 className="w-4 h-4 text-navy" />
        </button>
      </div>

      {/* Tree */}
      <div
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: "0 50%",
          width: maxX + 200,
          height: canvasHeight,
          position: "relative",
          transition: isPanning ? "none" : "transform 0.2s ease-out",
        }}
      >
        {/* SVG for connectors */}
        <svg
          className="absolute inset-0 pointer-events-none"
          width={maxX + 200}
          height={canvasHeight}
          style={{ overflow: "visible" }}
        >
          {connections.map((conn, i) => {
            const fromX = conn.from.x;
            const fromY = conn.from.y + offsetY;
            const toX = conn.to.x;
            const toY = conn.to.y + offsetY;
            const midX = (fromX + toX) / 2;

            const isCascade = isInCascadePath(conn.toNodeId);

            return (
              <path
                key={i}
                d={`M ${fromX} ${fromY} C ${midX} ${fromY}, ${midX} ${toY}, ${toX} ${toY}`}
                fill="none"
                stroke={isCascade ? "hsl(43, 60%, 60%)" : "hsl(216, 40%, 25%)"}
                strokeWidth={2}
                className="transition-colors duration-300"
              />
            );
          })}
        </svg>

        {/* Nodes */}
        {nodes.map(pn => {
          if (!pn.visible) return null;
          // Use cascaded value if available, then direct sim, then original
          const effectiveSimValue = cascadedValues[pn.node.id] ?? simulatedValues[pn.node.id];
          return (
            <div
              key={pn.node.id}
              data-tree-node
              style={{
                position: "absolute",
                left: pn.x,
                top: pn.absY + offsetY - NODE_HEIGHT / 2,
                width: NODE_WIDTH,
              }}
              className="transition-all duration-200"
            >
              <ROCETreeNode
                node={pn.node}
                isExpanded={expandedNodes.has(pn.node.id)}
                isPinned={pinnedNodeIds.includes(pn.node.id)}
                simulatedValue={effectiveSimValue}
                onToggleExpand={() => onToggleExpand(pn.node.id)}
                onPin={() => onPinNode(pn.node.id)}
                onHover={setHoveredNodeId}
              />
            </div>
          );
        })}
      </div>
    </main>
  );
};

export default ROCETreeCanvas;
