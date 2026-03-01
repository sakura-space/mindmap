import { useState, useRef, useEffect, useCallback } from 'react';
import { Handle, Position, NodeResizer, type NodeProps } from '@xyflow/react';
import { useMindMapStore } from '../store';
import type { MindMapNodeData } from '../types';

export function MindMapNode({ id, data, selected }: NodeProps) {
  const nodeData = data as unknown as MindMapNodeData;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(nodeData.label);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const updateNodeLabel = useMindMapStore((s) => s.updateNodeLabel);

  useEffect(() => {
    setDraft(nodeData.label);
  }, [nodeData.label]);

  useEffect(() => {
    if (editing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [editing]);

  const commitEdit = useCallback(() => {
    const trimmed = draft.trim() || 'New Idea';
    updateNodeLabel(id, trimmed);
    setDraft(trimmed);
    setEditing(false);
  }, [draft, id, updateNodeLabel]);

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditing(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      commitEdit();
    }
    if (e.key === 'Escape') {
      setDraft(nodeData.label);
      setEditing(false);
    }
  };

  return (
    <>
      <NodeResizer
        minWidth={80}
        minHeight={36}
        isVisible={selected}
        lineClassName="border-blue-400"
        handleClassName="h-3 w-3 bg-white border-2 border-blue-400 rounded"
      />
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-blue-400 !border-2 !border-white"
      />
      <div
        className="min-w-[80px] min-h-[36px] h-full w-full flex items-center justify-center px-3 py-2 rounded-lg shadow-md cursor-default select-none"
        style={{
          background: selected
            ? 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)'
            : 'linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%)',
          border: selected ? '2px solid #3b82f6' : '2px solid #cbd5e1',
        }}
        onDoubleClick={handleDoubleClick}
      >
        {editing ? (
          <textarea
            ref={textareaRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={handleKeyDown}
            className="w-full h-full resize-none bg-transparent text-center text-sm font-medium text-gray-800 outline-none leading-tight"
            rows={2}
          />
        ) : (
          <span className="text-sm font-medium text-gray-800 text-center leading-tight break-words whitespace-pre-wrap">
            {nodeData.label}
          </span>
        )}
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !bg-blue-400 !border-2 !border-white"
      />
    </>
  );
}
