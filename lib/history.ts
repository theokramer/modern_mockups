import { MockupLayout } from '@/app/api/generate-mockup/route';

export interface HistoryItem {
  id: string;
  prompt: string;
  layout: MockupLayout;
  timestamp: number;
  thumbnail: string; // base64 data URL
}

const HISTORY_KEY = 'mockup-history';
const MAX_HISTORY_ITEMS = 20;

export function saveToHistory(prompt: string, layout: MockupLayout, thumbnail: string): void {
  try {
    const history = getHistory();
    
    const newItem: HistoryItem = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      prompt,
      layout,
      timestamp: Date.now(),
      thumbnail
    };
    
    // Add to beginning of array
    history.unshift(newItem);
    
    // Keep only MAX_HISTORY_ITEMS
    if (history.length > MAX_HISTORY_ITEMS) {
      history.splice(MAX_HISTORY_ITEMS);
    }
    
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch (error) {
    console.error('Failed to save to history:', error);
  }
}

export function getHistory(): HistoryItem[] {
  try {
    const stored = localStorage.getItem(HISTORY_KEY);
    if (!stored) return [];
    
    return JSON.parse(stored);
  } catch (error) {
    console.error('Failed to load history:', error);
    return [];
  }
}

export function deleteFromHistory(id: string): void {
  try {
    const history = getHistory();
    const filtered = history.filter(item => item.id !== id);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Failed to delete from history:', error);
  }
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (error) {
    console.error('Failed to clear history:', error);
  }
}

