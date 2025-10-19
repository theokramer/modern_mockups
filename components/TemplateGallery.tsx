'use client';

import React from 'react';
import { templates, Template } from '@/lib/templates';

interface TemplateGalleryProps {
  onSelectTemplate: (prompt: string) => void;
}

const categoryColors: Record<Template['category'], string> = {
  minimal: 'bg-gray-100 text-gray-700',
  bold: 'bg-purple-100 text-purple-700',
  professional: 'bg-blue-100 text-blue-700',
  playful: 'bg-pink-100 text-pink-700',
  dark: 'bg-slate-700 text-white',
  classic: 'bg-green-100 text-green-700'
};

export default function TemplateGallery({ onSelectTemplate }: TemplateGalleryProps) {
  return (
    <div className="mb-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-3">
        Start with a Template
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-64 overflow-y-auto pr-2">
        {templates.map((template) => (
          <button
            key={template.id}
            onClick={() => onSelectTemplate(template.prompt)}
            className="text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200 hover:border-blue-300"
          >
            <div className="flex items-start justify-between mb-2">
              <span className="font-medium text-sm text-gray-900 line-clamp-1">
                {template.name}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${categoryColors[template.category]}`}>
                {template.category}
              </span>
            </div>
            <p className="text-xs text-gray-600 line-clamp-2">
              {template.description}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}

