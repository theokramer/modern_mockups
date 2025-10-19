'use client';

import React from 'react';
import { templates, Template } from '@/lib/templates';

interface TemplateGalleryProps {
  onSelectTemplate: (prompt: string) => void;
}

const categoryColors: Record<Template['category'], string> = {
  social: 'bg-pink-100 text-pink-700 border-pink-200',
  productivity: 'bg-blue-100 text-blue-700 border-blue-200',
  fitness: 'bg-green-100 text-green-700 border-green-200',
  finance: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  shopping: 'bg-yellow-100 text-yellow-700 border-yellow-200'
};

export default function TemplateGallery({ onSelectTemplate }: TemplateGalleryProps) {
  return (
    <div className="mb-6">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">
          Choose Your Perfect Template
        </h3>
        <p className="text-gray-600">
          Production-ready App Store mockups designed for maximum impact
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map((template) => (
          <button
            key={template.id}
            onClick={() => onSelectTemplate(template.prompt)}
            className="text-left p-6 bg-white hover:bg-gray-50 rounded-xl transition-all duration-200 border-2 border-gray-200 hover:border-blue-300 hover:shadow-lg group"
          >
            <div className="flex items-start justify-between mb-3">
              <h4 className="font-bold text-lg text-gray-900 group-hover:text-blue-600 transition-colors">
                {template.name}
              </h4>
              <span className={`text-xs px-3 py-1 rounded-full font-medium border ${categoryColors[template.category]}`}>
                {template.category}
              </span>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">
              {template.description}
            </p>
            <div className="mt-4 flex items-center text-blue-600 text-sm font-medium group-hover:text-blue-700">
              <span>Generate Mockup</span>
              <svg className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

