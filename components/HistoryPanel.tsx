'use client';

import React, { useState, useEffect } from 'react';
import { getHistory, deleteFromHistory, clearHistory, HistoryItem } from '@/lib/history';
import { MockupLayout } from '@/app/api/generate-mockup/route';

interface HistoryPanelProps {
  onLoadHistory: (item: HistoryItem) => void;
}

export default function HistoryPanel({ onLoadHistory }: HistoryPanelProps) {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    setHistory(getHistory());
  }, [refreshKey]);

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteFromHistory(id);
    setRefreshKey(k => k + 1);
  };

  const handleClearAll = () => {
    if (confirm('Clear all history? This cannot be undone.')) {
      clearHistory();
      setRefreshKey(k => k + 1);
    }
  };

  if (history.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-4 text-center">
        <p className="text-gray-500 text-sm">No history yet</p>
        <p className="text-gray-400 text-xs mt-1">Your generated mockups will appear here</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-900">Recent Mockups</h3>
        <button
          onClick={handleClearAll}
          className="text-xs text-red-600 hover:text-red-700"
        >
          Clear All
        </button>
      </div>
      
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {history.map((item) => (
          <div
            key={item.id}
            onClick={() => onLoadHistory(item)}
            className="group relative cursor-pointer border border-gray-200 rounded-lg p-2 hover:border-blue-400 hover:bg-blue-50 transition-all"
          >
            <div className="flex items-start gap-2">
              <img
                src={item.thumbnail}
                alt="Mockup preview"
                className="w-16 h-16 object-cover rounded border border-gray-200"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-700 line-clamp-2 mb-1">
                  {item.prompt}
                </p>
                <p className="text-xs text-gray-400">
                  {new Date(item.timestamp).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={(e) => handleDelete(item.id, e)}
                className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 transition-opacity"
                title="Delete"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

