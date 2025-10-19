'use client';

import React, { useState, useRef, useEffect } from 'react';
import MockupCanvas from '@/components/MockupCanvas';
import TemplateGallery from '@/components/TemplateGallery';
import HistoryPanel from '@/components/HistoryPanel';
import { MockupLayout } from '@/app/api/generate-mockup/route';
import { saveToHistory, HistoryItem } from '@/lib/history';

interface ConversationEntry {
  prompt: string;
  layout: MockupLayout;
}

const EXAMPLE_PROMPTS = [
  "Bold Inter headline 'Focus Better' in navy at top center, subheading 'Your productivity companion' in gray below, gradient from light blue to white, large iPhone centered with shadow",
  "Uppercase Poppins headline 'FITNESS TRACKER' in white with drop shadow, gradient from teal to green, large iPhone centered, circular decorations in various sizes",
  "Playfair Display headline 'Meditation' in dark purple at top, italic caption 'Find your peace' below, radial gradient from white to lavender, iPhone centered with subtle shadow",
  "Bold headline 'Shop Smart' in black at top, subheading 'Save up to 50%' in coral, white background, iPhone at bottom right tilted 5 degrees, rounded rectangle decorations"
];

export default function HomePage() {
  const [prompt, setPrompt] = useState('');
  const [conversation, setConversation] = useState<ConversationEntry[]>([]);
  const [currentLayout, setCurrentLayout] = useState<MockupLayout | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0);

  const saveThumbnail = (layout: MockupLayout, promptText: string) => {
    // Wait a bit for canvas to render, then save
    setTimeout(() => {
      const canvas = document.querySelector('canvas');
      if (canvas) {
        try {
          const thumbnail = canvas.toDataURL('image/png', 0.3); // Lower quality for storage
          saveToHistory(promptText, layout, thumbnail);
          setHistoryRefreshKey(k => k + 1);
        } catch (err) {
          console.error('Failed to save thumbnail:', err);
        }
      }
    }, 500);
  };

  const generateMockup = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/generate-mockup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          previousLayout: currentLayout, // Pass previous layout for modifications
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate mockup');
      }

      const data = await response.json();
      const newLayout = data.layout;
      
      setCurrentLayout(newLayout);
      setConversation(prev => [...prev, { prompt, layout: newLayout }]);
      
      // Save to history
      saveThumbnail(newLayout, prompt);
      
      // Clear prompt for next input
      setPrompt('');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate mockup. Please try again.';
      setError(errorMessage);
      console.error('Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadHistory = (item: HistoryItem) => {
    setCurrentLayout(item.layout);
    setConversation([{ prompt: item.prompt, layout: item.layout }]);
  };

  const handleSelectTemplate = (templatePrompt: string) => {
    setPrompt(templatePrompt);
  };

  const handleExampleClick = (examplePrompt: string) => {
    setPrompt(examplePrompt);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      generateMockup();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-gray-900 mb-3">
            AI Mockup Generator
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Create stunning App Store screenshots through conversation. 
            Start with a template or describe your vision in natural language.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {/* Left Column: Templates and Controls */}
          <div className="lg:col-span-2 space-y-6">
            {/* Templates */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <TemplateGallery onSelectTemplate={handleSelectTemplate} />
            </div>

            {/* Conversation & Prompt Input */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                {conversation.length === 0 ? 'Create Your Mockup' : 'Refine Your Design'}
              </h2>

              {/* Conversation History */}
              {conversation.length > 0 && (
                <div className="mb-4 space-y-2 max-h-32 overflow-y-auto">
                  {conversation.map((entry, index) => (
                    <div key={index} className="text-sm bg-gray-50 rounded-lg p-3">
                      <p className="text-gray-600 italic">"{entry.prompt}"</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Prompt Input */}
              <div className="mb-4">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={conversation.length === 0 
                    ? "Describe your mockup (e.g., 'Bold headline Focus Better in navy at top, gradient from blue to white, large iPhone centered with shadow')"
                    : "Refine your mockup (e.g., 'Make the background 50% opacity', 'Change headline to bold', 'Move phone to bottom')"
                  }
                  className="w-full h-24 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm text-gray-900"
                  disabled={isLoading}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {conversation.length === 0 
                    ? "Tip: Describe fonts, colors, positioning, and styling in natural language" 
                    : "The AI remembers your previous design. Just describe what you want to change!"}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={generateMockup}
                  disabled={isLoading || !prompt.trim()}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-3 px-6 rounded-lg transition-all disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Generating...' : conversation.length === 0 ? 'Generate Mockup' : 'Update Mockup'}
                </button>
                
                {conversation.length > 0 && (
                  <button
                    onClick={() => {
                      setConversation([]);
                      setCurrentLayout(null);
                      setPrompt('');
                    }}
                    className="px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50"
                  >
                    Start Over
                  </button>
                )}
              </div>

              {/* Error Message */}
              {error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              )}

              {/* Example Prompts */}
              {conversation.length === 0 && (
                <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quick examples:
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {EXAMPLE_PROMPTS.map((example, index) => (
                      <button
                        key={index}
                        onClick={() => handleExampleClick(example)}
                        className="text-left p-2 text-xs bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200 hover:border-blue-300 text-gray-900"
                      >
                        {example}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Canvas Preview */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Preview
              </h2>
              <MockupCanvas layout={currentLayout} isLoading={isLoading} />
            </div>
          </div>

          {/* Right Column: History */}
          <div className="lg:col-span-1">
            <div key={historyRefreshKey}>
              <HistoryPanel onLoadHistory={handleLoadHistory} />
            </div>
            
            {/* Tips Card */}
            <div className="mt-6 bg-white rounded-lg shadow-sm p-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-2">💡 Pro Tips</h3>
              <ul className="text-xs text-gray-600 space-y-1">
                <li>• Specify fonts: "Inter", "Poppins", "Playfair Display"</li>
                <li>• Control weight: "bold", "light", "extra bold"</li>
                <li>• Add effects: "with shadow", "50% opacity", "uppercase"</li>
                <li>• Position elements: "at top", "centered", "bottom right"</li>
                <li>• Iterate: "Make it bolder", "Change to blue"</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
