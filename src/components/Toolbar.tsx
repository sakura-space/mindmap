import { useRef, useState } from 'react';
import { FilePlus, Download, Upload, Map } from 'lucide-react';
import { useMindMapStore } from '../store';
import type { Node, Edge } from '@xyflow/react';
import type { MindMapNodeData } from '../types';

export function Toolbar() {
  const { mapTitle, setMapTitle, newMap, loadMap, nodes, edges } =
    useMindMapStore();
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(mapTitle);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTitleBlur = () => {
    const trimmed = titleDraft.trim() || 'Untitled Mind Map';
    setMapTitle(trimmed);
    setTitleDraft(trimmed);
    setEditingTitle(false);
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === 'Escape') {
      handleTitleBlur();
    }
  };

  const handleNew = () => {
    if (nodes.length === 0 || confirm('Start a new mind map? Current map will be cleared.')) {
      newMap();
    }
  };

  const handleExport = () => {
    const data = { title: mapTitle, nodes, edges };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${mapTitle.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target?.result as string);
        const importedNodes = (parsed.nodes ?? []) as Node<MindMapNodeData>[];
        const importedEdges = (parsed.edges ?? []) as Edge[];
        loadMap(importedNodes, importedEdges, parsed.title);
      } catch {
        alert('Invalid mind map file.');
      }
    };
    reader.readAsText(file);
    // reset so same file can be re-imported
    e.target.value = '';
  };

  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-white border-b border-slate-200 shadow-sm z-10">
      <Map className="w-5 h-5 text-blue-500 shrink-0" />

      {/* Title */}
      {editingTitle ? (
        <input
          autoFocus
          value={titleDraft}
          onChange={(e) => setTitleDraft(e.target.value)}
          onBlur={handleTitleBlur}
          onKeyDown={handleTitleKeyDown}
          className="text-base font-semibold text-gray-800 border-b-2 border-blue-400 outline-none bg-transparent min-w-[120px] max-w-xs"
        />
      ) : (
        <span
          className="text-base font-semibold text-gray-800 cursor-pointer hover:text-blue-600 transition-colors truncate max-w-xs"
          onDoubleClick={() => {
            setTitleDraft(mapTitle);
            setEditingTitle(true);
          }}
          title="Double-click to rename"
        >
          {mapTitle}
        </span>
      )}

      <div className="flex-1" />

      <button
        onClick={handleNew}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-slate-100 rounded-md transition-colors"
        title="New map"
      >
        <FilePlus className="w-4 h-4" />
        New
      </button>

      <button
        onClick={handleExport}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-slate-100 rounded-md transition-colors"
        title="Export as JSON"
      >
        <Download className="w-4 h-4" />
        Export
      </button>

      <button
        onClick={() => fileInputRef.current?.click()}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-slate-100 rounded-md transition-colors"
        title="Import JSON"
      >
        <Upload className="w-4 h-4" />
        Import
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleImport}
      />
    </div>
  );
}
