import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
  type NodeChange,
  type EdgeChange,
  type Connection,
} from '@xyflow/react';
import { type MindMapNodeData } from './types';

type MindMapNode = Node<MindMapNodeData>;

interface MindMapState {
  nodes: MindMapNode[];
  edges: Edge[];
  mapTitle: string;
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  addNode: (position: { x: number; y: number }) => void;
  updateNodeLabel: (id: string, label: string) => void;
  deleteSelected: () => void;
  setNodes: (nodes: MindMapNode[]) => void;
  setEdges: (edges: Edge[]) => void;
  setMapTitle: (title: string) => void;
  loadMap: (nodes: MindMapNode[], edges: Edge[], title?: string) => void;
  newMap: () => void;
}

let nodeIdCounter = 1;

const makeId = () => `node_${Date.now()}_${nodeIdCounter++}`;

export const useMindMapStore = create<MindMapState>()(
  persist(
    (set, get) => ({
      nodes: [],
      edges: [],
      mapTitle: 'Untitled Mind Map',

      onNodesChange: (changes: NodeChange[]) => {
        set({ nodes: applyNodeChanges(changes, get().nodes) as unknown as MindMapNode[] });
      },

      onEdgesChange: (changes: EdgeChange[]) => {
        set({ edges: applyEdgeChanges(changes, get().edges) });
      },

      onConnect: (connection: Connection) => {
        set({ edges: addEdge({ ...connection, animated: false }, get().edges) });
      },

      addNode: (position) => {
        const newNode: MindMapNode = {
          id: makeId(),
          type: 'mindmap',
          position,
          data: { label: 'New Idea' },
        };
        set({ nodes: [...get().nodes, newNode] });
      },

      updateNodeLabel: (id, label) => {
        set({
          nodes: get().nodes.map((n) =>
            n.id === id ? { ...n, data: { ...n.data, label } } : n
          ),
        });
      },

      deleteSelected: () => {
        const { nodes, edges } = get();
        const selectedNodeIds = new Set(
          nodes.filter((n) => n.selected).map((n) => n.id)
        );
        set({
          nodes: nodes.filter((n) => !n.selected),
          edges: edges.filter(
            (e) =>
              !e.selected &&
              !selectedNodeIds.has(e.source) &&
              !selectedNodeIds.has(e.target)
          ),
        });
      },

      setNodes: (nodes) => set({ nodes }),
      setEdges: (edges) => set({ edges }),
      setMapTitle: (mapTitle) => set({ mapTitle }),

      loadMap: (nodes, edges, title) => {
        set({ nodes, edges, mapTitle: title ?? 'Imported Map' });
      },

      newMap: () => {
        set({ nodes: [], edges: [], mapTitle: 'Untitled Mind Map' });
      },
    }),
    {
      name: 'mindmap-storage',
      partialize: (state) => ({
        nodes: state.nodes,
        edges: state.edges,
        mapTitle: state.mapTitle,
      }),
    }
  )
);
