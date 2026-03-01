import { useCallback } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  useReactFlow,
  type NodeTypes,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useMindMapStore } from '../store';
import { MindMapNode } from './MindMapNode';

const nodeTypes: NodeTypes = {
  mindmap: MindMapNode,
};

export function MindMapCanvas() {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    deleteSelected,
  } = useMindMapStore();

  const { screenToFlowPosition } = useReactFlow();

  const handlePaneDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      const position = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      addNode(position);
    },
    [screenToFlowPosition, addNode]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        const target = e.target as HTMLElement;
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;
        deleteSelected();
      }
    },
    [deleteSelected]
  );

  return (
    <div className="flex-1 relative" onKeyDown={handleKeyDown} tabIndex={0}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onPaneClick={undefined}
        onDoubleClick={handlePaneDoubleClick}
        fitView
        fitViewOptions={{ padding: 0.2, maxZoom: 1.5 }}
        deleteKeyCode={null}
        zoomOnDoubleClick={false}
        minZoom={0.1}
        maxZoom={4}
        defaultEdgeOptions={{ type: 'smoothstep' }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#e2e8f0" />
        <Controls />
        <MiniMap
          nodeColor="#3b82f6"
          maskColor="rgba(0,0,0,0.08)"
          className="!border !border-slate-200 !rounded-lg !shadow-sm"
        />
      </ReactFlow>
    </div>
  );
}
