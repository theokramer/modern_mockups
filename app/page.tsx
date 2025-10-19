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


export default function HomePage() {
  const [prompt, setPrompt] = useState('');
  const [conversation, setConversation] = useState<ConversationEntry[]>([]);
  const [currentLayout, setCurrentLayout] = useState<MockupLayout | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0);
  const [uploadedScreenshot, setUploadedScreenshot] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      setError('Please upload a PNG, JPG, or JPEG image');
      return;
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (file.size > maxSize) {
      setError('File size must be less than 5MB');
      return;
    }

    // Convert to base64
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setUploadedScreenshot(result);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const removeScreenshot = () => {
    setUploadedScreenshot(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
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

            {/* Screenshot Upload */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Upload Screenshot
              </h2>
              
              {!uploadedScreenshot ? (
                <div className="space-y-4">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/jpg"
                      onChange={handleFileChange}
                      className="hidden"
                      id="screenshot-upload"
                    />
                    <label
                      htmlFor="screenshot-upload"
                      className="cursor-pointer block"
                    >
                      <div className="text-gray-400 mb-2">
                        <svg className="mx-auto h-12 w-12" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                          <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                      <p className="text-sm text-gray-600">
                        Click to upload your app screenshot
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        PNG, JPG, or JPEG (max 5MB)
                      </p>
                    </label>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="relative">
                    <img
                      src={uploadedScreenshot}
                      alt="Uploaded screenshot"
                      className="w-full h-32 object-cover rounded-lg border"
                    />
                    <button
                      onClick={removeScreenshot}
                      className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <p className="text-sm text-green-600">
                    ✓ Screenshot uploaded successfully
                  </p>
                </div>
              )}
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

            </div>

            {/* Canvas Preview */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Preview
              </h2>
              <MockupCanvas layout={currentLayout} isLoading={isLoading} uploadedScreenshot={uploadedScreenshot} />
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
                <li>• Phone size: "cover 80% of screen", "make phone bigger"</li>
                <li>• Iterate: "Make it bolder", "Change to blue"</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
