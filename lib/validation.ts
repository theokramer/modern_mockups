/**
 * Input validation and sanitization utilities
 * Protects against injection attacks and malformed data
 */

import { MockupLayout } from '@/app/api/generate-mockup/route';

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

/**
 * Validate and sanitize user prompt
 */
export function validatePrompt(prompt: unknown): string {
  // Type check
  if (typeof prompt !== 'string') {
    throw new ValidationError('Prompt must be a string');
  }
  
  // Trim whitespace
  const cleaned = prompt.trim();
  
  // Check if empty
  if (cleaned.length === 0) {
    throw new ValidationError('Prompt cannot be empty');
  }
  
  // Check minimum length
  if (cleaned.length < 3) {
    throw new ValidationError('Prompt must be at least 3 characters');
  }
  
  // Check maximum length (prevent huge prompts)
  const MAX_PROMPT_LENGTH = 2000;
  if (cleaned.length > MAX_PROMPT_LENGTH) {
    throw new ValidationError(`Prompt must be less than ${MAX_PROMPT_LENGTH} characters`);
  }
  
  // Check for suspicious patterns (basic prompt injection detection)
  const suspiciousPatterns = [
    /ignore\s+previous\s+instructions/i,
    /disregard\s+all\s+previous/i,
    /forget\s+everything/i,
    /system\s*:/i,
    /assistant\s*:/i,
    /<\s*script/i,
  ];
  
  for (const pattern of suspiciousPatterns) {
    if (pattern.test(cleaned)) {
      throw new ValidationError('Prompt contains suspicious content');
    }
  }
  
  return cleaned;
}

/**
 * Validate previousLayout structure
 */
export function validatePreviousLayout(layout: unknown): MockupLayout | null {
  if (layout === null || layout === undefined) {
    return null;
  }
  
  if (typeof layout !== 'object') {
    throw new ValidationError('Previous layout must be an object');
  }
  
  const obj = layout as any;
  
  // Basic structure validation
  if (!obj.background || typeof obj.background !== 'object') {
    throw new ValidationError('Previous layout missing valid background');
  }
  
  if (!obj.textElements || typeof obj.textElements !== 'object') {
    throw new ValidationError('Previous layout missing valid textElements');
  }
  
  if (!obj.iphone || typeof obj.iphone !== 'object') {
    throw new ValidationError('Previous layout missing valid iphone');
  }
  
  if (!Array.isArray(obj.decorativeElements)) {
    throw new ValidationError('Previous layout missing valid decorativeElements array');
  }
  
  // Size check (prevent huge payloads)
  const jsonString = JSON.stringify(layout);
  const MAX_LAYOUT_SIZE = 100000; // 100KB
  if (jsonString.length > MAX_LAYOUT_SIZE) {
    throw new ValidationError('Previous layout is too large');
  }
  
  return layout as MockupLayout;
}

/**
 * Validate AI-generated layout response
 */
export function validateLayoutResponse(layout: unknown): MockupLayout {
  if (!layout || typeof layout !== 'object') {
    throw new ValidationError('Layout must be an object');
  }
  
  const obj = layout as any;
  
  // Validate background
  if (!obj.background || typeof obj.background !== 'object') {
    throw new ValidationError('Layout missing valid background');
  }
  
  const bg = obj.background;
  if (!bg.type || !['linear-gradient', 'radial-gradient', 'solid'].includes(bg.type)) {
    throw new ValidationError('Background type must be linear-gradient, radial-gradient, or solid');
  }
  
  if (!Array.isArray(bg.colors) || bg.colors.length === 0) {
    throw new ValidationError('Background must have colors array');
  }
  
  // Validate each color stop
  for (const colorStop of bg.colors) {
    if (!colorStop.color || typeof colorStop.color !== 'string') {
      throw new ValidationError('Invalid color in background');
    }
    if (typeof colorStop.stop !== 'number' || colorStop.stop < 0 || colorStop.stop > 1) {
      throw new ValidationError('Color stop must be between 0 and 1');
    }
  }
  
  // Validate textElements
  if (!obj.textElements || typeof obj.textElements !== 'object') {
    throw new ValidationError('Layout missing valid textElements');
  }
  
  // Normalize: ensure all required arrays exist (fill in missing ones with empty arrays)
  const textArrays = ['headlines', 'subheadings', 'bodyText', 'captions'];
  for (const key of textArrays) {
    if (!obj.textElements[key]) {
      obj.textElements[key] = [];
    } else if (!Array.isArray(obj.textElements[key])) {
      throw new ValidationError(`textElements.${key} must be an array`);
    }
    
    // Validate each text element
    for (const textEl of obj.textElements[key]) {
      if (typeof textEl.text !== 'string') {
        throw new ValidationError('Text element must have text string');
      }
      if (typeof textEl.x !== 'number' || typeof textEl.y !== 'number') {
        throw new ValidationError('Text element must have x and y coordinates');
      }
      if (typeof textEl.fontSize !== 'number' || textEl.fontSize <= 0) {
        throw new ValidationError('Text element must have valid fontSize');
      }
      if (typeof textEl.color !== 'string') {
        throw new ValidationError('Text element must have color');
      }
    }
  }
  
  // Validate iPhone
  if (!obj.iphone || typeof obj.iphone !== 'object') {
    throw new ValidationError('Layout missing valid iphone');
  }
  
  const iphone = obj.iphone;
  if (typeof iphone.x !== 'number' || typeof iphone.y !== 'number') {
    throw new ValidationError('iPhone must have x and y coordinates');
  }
  if (typeof iphone.rotation !== 'number') {
    throw new ValidationError('iPhone must have rotation');
  }
  if (typeof iphone.scale !== 'number' || iphone.scale <= 0) {
    throw new ValidationError('iPhone must have valid scale');
  }
  
  // Validate decorativeElements (normalize if missing)
  if (!obj.decorativeElements) {
    obj.decorativeElements = [];
  } else if (!Array.isArray(obj.decorativeElements)) {
    throw new ValidationError('Layout decorativeElements must be an array');
  }
  
  const validTypes = ['emoji', 'circle', 'rectangle', 'triangle', 'line', 'star', 'rounded-rect'];
  for (const el of obj.decorativeElements) {
    if (!el.type || !validTypes.includes(el.type)) {
      throw new ValidationError('Decorative element must have valid type');
    }
    if (typeof el.x !== 'number' || typeof el.y !== 'number') {
      throw new ValidationError('Decorative element must have x and y coordinates');
    }
  }
  
  return layout as MockupLayout;
}

/**
 * Validate request body size
 */
export function validateRequestSize(body: string, maxSizeBytes: number = 50000): void {
  const size = new Blob([body]).size;
  if (size > maxSizeBytes) {
    throw new ValidationError(`Request body too large: ${size} bytes (max: ${maxSizeBytes})`);
  }
}

/**
 * Sanitize string for safe logging (remove sensitive data)
 */
export function sanitizeForLogging(str: string, maxLength: number = 200): string {
  let sanitized = str.replace(/api[_-]?key["\s:=]+[\w-]+/gi, 'api_key=***');
  sanitized = sanitized.replace(/token["\s:=]+[\w-]+/gi, 'token=***');
  sanitized = sanitized.replace(/password["\s:=]+[\w-]+/gi, 'password=***');
  
  if (sanitized.length > maxLength) {
    return sanitized.substring(0, maxLength) + '...';
  }
  
  return sanitized;
}

