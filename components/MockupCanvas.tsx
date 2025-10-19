'use client';

import React, { useRef, useEffect, useState } from 'react';
import { 
  MockupLayout, 
  TextElement, 
  AdvancedBackground, 
  DecorativeElement, 
  IPhoneStyle, 
  ShadowStyle 
} from '@/app/api/generate-mockup/route';

interface MockupCanvasProps {
  layout: MockupLayout | null;
  isLoading: boolean;
  uploadedScreenshot?: string | null;
}

const CANVAS_WIDTH = 1290;
const CANVAS_HEIGHT = 2796;

export default function MockupCanvas({ layout, isLoading, uploadedScreenshot }: MockupCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [iphoneImage, setIphoneImage] = useState<HTMLImageElement | null>(null);
  const [screenshotImage, setScreenshotImage] = useState<HTMLImageElement | null>(null);

  // Load iPhone frame image
  useEffect(() => {
    const img = new Image();
    img.onload = () => setIphoneImage(img);
    img.src = '/iphone-frame.png';
    img.crossOrigin = 'anonymous';
  }, []);

  // Load uploaded screenshot
  useEffect(() => {
    if (uploadedScreenshot) {
      const img = new Image();
      img.onload = () => setScreenshotImage(img);
      img.src = uploadedScreenshot;
      img.crossOrigin = 'anonymous';
    } else {
      setScreenshotImage(null);
    }
  }, [uploadedScreenshot]);

  const drawAdvancedBackground = (ctx: CanvasRenderingContext2D, background: AdvancedBackground) => {
    ctx.save();
    
    if (background.type === 'linear-gradient') {
      const angle = background.angle || 0;
      const angleRad = (angle - 90) * (Math.PI / 180);
      
      const length = Math.abs(CANVAS_WIDTH * Math.cos(angleRad)) + Math.abs(CANVAS_HEIGHT * Math.sin(angleRad));
      const x1 = CANVAS_WIDTH / 2 - (Math.cos(angleRad) * length) / 2;
      const y1 = CANVAS_HEIGHT / 2 - (Math.sin(angleRad) * length) / 2;
      const x2 = CANVAS_WIDTH / 2 + (Math.cos(angleRad) * length) / 2;
      const y2 = CANVAS_HEIGHT / 2 + (Math.sin(angleRad) * length) / 2;
      
      const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
      background.colors.forEach(colorStop => {
        gradient.addColorStop(colorStop.stop, colorStop.color);
      });
      ctx.fillStyle = gradient;
    } else if (background.type === 'radial-gradient') {
      const centerX = (background.centerX || 0.5) * CANVAS_WIDTH;
      const centerY = (background.centerY || 0.5) * CANVAS_HEIGHT;
      const radius = Math.max(CANVAS_WIDTH, CANVAS_HEIGHT);
      
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
      background.colors.forEach(colorStop => {
        gradient.addColorStop(colorStop.stop, colorStop.color);
      });
      ctx.fillStyle = gradient;
    } else {
      ctx.fillStyle = background.colors[0]?.color || '#FFFFFF';
    }
    
    if (background.opacity !== undefined && background.opacity < 1) {
      ctx.globalAlpha = background.opacity;
    }
    
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.restore();
  };

  const applyTextShadow = (ctx: CanvasRenderingContext2D, shadow?: ShadowStyle) => {
    if (shadow) {
      ctx.shadowColor = shadow.color;
      ctx.shadowBlur = shadow.blur;
      ctx.shadowOffsetX = shadow.offsetX;
      ctx.shadowOffsetY = shadow.offsetY;
    }
  };

  const wrapText = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) => {
    const words = text.split(' ');
    let line = '';
    let currentY = y;
    
    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' ';
      const metrics = ctx.measureText(testLine);
      
      if (metrics.width > maxWidth && i > 0) {
        ctx.fillText(line, x, currentY);
        line = words[i] + ' ';
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, currentY);
  };

  const drawAdvancedText = (ctx: CanvasRenderingContext2D, textElement: TextElement) => {
    ctx.save();
    
    // Apply opacity
    if (textElement.opacity !== undefined) {
      ctx.globalAlpha = textElement.opacity;
    }
    
    // Translate and rotate
    ctx.translate(textElement.x, textElement.y);
    if (textElement.rotation) {
      ctx.rotate((textElement.rotation * Math.PI) / 180);
    }
    
    // Set font properties
    const fontWeight = textElement.fontWeight || 400;
    const fontStyle = textElement.fontStyle || 'normal';
    ctx.font = `${fontStyle} ${fontWeight} ${textElement.fontSize}px ${textElement.fontFamily}`;
    ctx.fillStyle = textElement.color;
    ctx.textAlign = (textElement.textAlign as CanvasTextAlign) || 'center';
    ctx.textBaseline = 'middle';
    
    // Apply letter spacing if needed
    if (textElement.letterSpacing) {
      ctx.letterSpacing = `${textElement.letterSpacing}px`;
    }
    
    // Apply text transform
    let displayText = textElement.text;
    if (textElement.textTransform === 'uppercase') {
      displayText = displayText.toUpperCase();
    } else if (textElement.textTransform === 'lowercase') {
      displayText = displayText.toLowerCase();
    } else if (textElement.textTransform === 'capitalize') {
      displayText = displayText.replace(/\b\w/g, c => c.toUpperCase());
    }
    
    // Apply shadow
    applyTextShadow(ctx, textElement.shadow);
    
    // Draw text (with or without wrapping)
    if (textElement.maxWidth) {
      const lineHeight = textElement.lineHeight ? textElement.fontSize * textElement.lineHeight : textElement.fontSize * 1.2;
      wrapText(ctx, displayText, 0, 0, textElement.maxWidth, lineHeight);
    } else {
      ctx.fillText(displayText, 0, 0);
    }
    
    ctx.restore();
  };

  const drawIPhoneWithStyling = (ctx: CanvasRenderingContext2D, iphone: IPhoneStyle) => {
    if (!iphoneImage) return;

    ctx.save();
    ctx.translate(iphone.x, iphone.y);
    ctx.rotate((iphone.rotation * Math.PI) / 180);
    ctx.scale(iphone.scale, iphone.scale);
    
    // Draw screenshot first (behind the iPhone frame)
    if (screenshotImage) {
      const iphoneWidth = iphoneImage.width;
      const iphoneHeight = iphoneImage.height;
      
      // Calculate screen area within iPhone frame
      // These values are calculated as percentages of the iPhone frame dimensions
      // iPhone 14/15 Pro has approximately 6.1" screen with proper bezels
      const screenInsetTop = iphoneHeight * 0.08; // ~8% for notch/Dynamic Island area
      const screenInsetSides = iphoneWidth * 0.03; // ~3% for side bezels
      const screenInsetBottom = iphoneHeight * 0.04; // ~4% for bottom bezel
      
      const screenX = -iphoneWidth / 2 + screenInsetSides;
      const screenY = -iphoneHeight / 2 + screenInsetTop;
      const screenWidth = iphoneWidth - (screenInsetSides * 2);
      const screenHeight = iphoneHeight - screenInsetTop - screenInsetBottom;
      
      // Create clipping path for screen area
      ctx.save();
      ctx.beginPath();
      ctx.rect(screenX, screenY, screenWidth, screenHeight);
      ctx.clip();
      
      // Calculate aspect ratio preserving scaling
      const screenshotAspect = screenshotImage.width / screenshotImage.height;
      const screenAspect = screenWidth / screenHeight;
      
      let drawWidth = screenWidth;
      let drawHeight = screenHeight;
      let drawX = screenX;
      let drawY = screenY;
      
      if (screenshotAspect > screenAspect) {
        // Screenshot is wider, fit to width
        drawHeight = screenWidth / screenshotAspect;
        drawY = screenY + (screenHeight - drawHeight) / 2;
      } else {
        // Screenshot is taller, fit to height
        drawWidth = screenHeight * screenshotAspect;
        drawX = screenX + (screenWidth - drawWidth) / 2;
      }
      
      // Draw screenshot with proper scaling
      ctx.drawImage(screenshotImage, drawX, drawY, drawWidth, drawHeight);
      
      ctx.restore(); // Restore clipping
    }
    
    // Apply shadow if present
    if (iphone.shadow) {
      ctx.shadowColor = iphone.shadow.color;
      ctx.shadowBlur = iphone.shadow.blur;
      ctx.shadowOffsetX = iphone.shadow.offsetX;
      ctx.shadowOffsetY = iphone.shadow.offsetY;
    }
    
    // Draw iPhone frame
    const iphoneWidth = iphoneImage.width;
    const iphoneHeight = iphoneImage.height;
    ctx.drawImage(iphoneImage, -iphoneWidth / 2, -iphoneHeight / 2, iphoneWidth, iphoneHeight);
    
    // Draw border if present
    if (iphone.border) {
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.strokeStyle = iphone.border.color;
      ctx.lineWidth = iphone.border.width;
      if (iphone.border.style === 'dashed') {
        ctx.setLineDash([10, 5]);
      }
      ctx.strokeRect(-iphoneWidth / 2, -iphoneHeight / 2, iphoneWidth, iphoneHeight);
    }
    
    ctx.restore();
  };

  const drawDecorativeShape = (ctx: CanvasRenderingContext2D, element: DecorativeElement) => {
    ctx.save();
    
    // Apply opacity
    if (element.opacity !== undefined) {
      ctx.globalAlpha = element.opacity;
    }
    
    // Translate and rotate
    ctx.translate(element.x, element.y);
    ctx.rotate((element.rotation * Math.PI) / 180);
    
    // Apply shadow
    if (element.shadow) {
      ctx.shadowColor = element.shadow.color;
      ctx.shadowBlur = element.shadow.blur;
      ctx.shadowOffsetX = element.shadow.offsetX;
      ctx.shadowOffsetY = element.shadow.offsetY;
    }
    
    ctx.beginPath();
    
    if (element.type === 'emoji') {
      const size = element.size || 40;
      ctx.font = `${size}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = element.fillColor || '#000000';
      ctx.fillText(element.content || '', 0, 0);
    } else if (element.type === 'circle') {
      const radius = (element.size || 50) / 2;
      ctx.arc(0, 0, radius, 0, 2 * Math.PI);
      
      if (element.fillColor) {
        ctx.fillStyle = element.fillColor;
        ctx.fill();
      }
      if (element.strokeColor && element.strokeWidth) {
        ctx.strokeStyle = element.strokeColor;
        ctx.lineWidth = element.strokeWidth;
        ctx.stroke();
      }
    } else if (element.type === 'rectangle') {
      const width = element.width || element.size || 100;
      const height = element.height || element.size || 100;
      ctx.rect(-width / 2, -height / 2, width, height);
      
      if (element.fillColor) {
        ctx.fillStyle = element.fillColor;
        ctx.fill();
      }
      if (element.strokeColor && element.strokeWidth) {
        ctx.strokeStyle = element.strokeColor;
        ctx.lineWidth = element.strokeWidth;
        ctx.stroke();
      }
    } else if (element.type === 'rounded-rect') {
      const width = element.width || element.size || 100;
      const height = element.height || element.size || 100;
      const radius = element.radius || 10;
      
      ctx.moveTo(-width / 2 + radius, -height / 2);
      ctx.lineTo(width / 2 - radius, -height / 2);
      ctx.quadraticCurveTo(width / 2, -height / 2, width / 2, -height / 2 + radius);
      ctx.lineTo(width / 2, height / 2 - radius);
      ctx.quadraticCurveTo(width / 2, height / 2, width / 2 - radius, height / 2);
      ctx.lineTo(-width / 2 + radius, height / 2);
      ctx.quadraticCurveTo(-width / 2, height / 2, -width / 2, height / 2 - radius);
      ctx.lineTo(-width / 2, -height / 2 + radius);
      ctx.quadraticCurveTo(-width / 2, -height / 2, -width / 2 + radius, -height / 2);
      ctx.closePath();
      
      if (element.fillColor) {
        ctx.fillStyle = element.fillColor;
        ctx.fill();
      }
      if (element.strokeColor && element.strokeWidth) {
        ctx.strokeStyle = element.strokeColor;
        ctx.lineWidth = element.strokeWidth;
        ctx.stroke();
      }
    } else if (element.type === 'triangle') {
      const size = element.size || 50;
      ctx.moveTo(0, -size / 2);
      ctx.lineTo(size / 2, size / 2);
      ctx.lineTo(-size / 2, size / 2);
      ctx.closePath();
      
      if (element.fillColor) {
        ctx.fillStyle = element.fillColor;
        ctx.fill();
      }
      if (element.strokeColor && element.strokeWidth) {
        ctx.strokeStyle = element.strokeColor;
        ctx.lineWidth = element.strokeWidth;
        ctx.stroke();
      }
    } else if (element.type === 'star') {
      const size = element.size || 50;
      const spikes = 5;
      const outerRadius = size / 2;
      const innerRadius = size / 4;
      
      for (let i = 0; i < spikes * 2; i++) {
        const radius = i % 2 === 0 ? outerRadius : innerRadius;
        const angle = (i * Math.PI) / spikes;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.closePath();
      
      if (element.fillColor) {
        ctx.fillStyle = element.fillColor;
        ctx.fill();
      }
      if (element.strokeColor && element.strokeWidth) {
        ctx.strokeStyle = element.strokeColor;
        ctx.lineWidth = element.strokeWidth;
        ctx.stroke();
      }
    } else if (element.type === 'line' && element.x2 !== undefined && element.y2 !== undefined) {
      ctx.moveTo(0, 0);
      ctx.lineTo(element.x2 - element.x, element.y2 - element.y);
      
      ctx.strokeStyle = element.strokeColor || element.fillColor || '#000000';
      ctx.lineWidth = element.strokeWidth || 2;
      
      if (element.lineStyle === 'dashed') {
        ctx.setLineDash(element.dashPattern || [5, 5]);
      } else if (element.lineStyle === 'dotted') {
        ctx.setLineDash(element.dashPattern || [2, 3]);
      }
      
      ctx.stroke();
    }
    
    ctx.restore();
  };

  const renderCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !layout) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;

    // Enable high-quality rendering
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Draw background
    drawAdvancedBackground(ctx, layout.background);

    // Draw decorative elements first (behind text)
    layout.decorativeElements.forEach(element => {
      drawDecorativeShape(ctx, element);
    });

    // Draw text elements in hierarchy order (captions first, headlines last for proper layering)
    layout.textElements.captions.forEach(caption => {
      drawAdvancedText(ctx, caption);
    });
    
    layout.textElements.bodyText.forEach(body => {
      drawAdvancedText(ctx, body);
    });
    
    layout.textElements.subheadings.forEach(subheading => {
      drawAdvancedText(ctx, subheading);
    });
    
    layout.textElements.headlines.forEach(headline => {
      drawAdvancedText(ctx, headline);
    });

    // Draw iPhone last (on top)
    drawIPhoneWithStyling(ctx, layout.iphone);
  };

  useEffect(() => {
    if (layout && iphoneImage) {
      renderCanvas();
    }
  }, [layout, iphoneImage, screenshotImage]);

  const downloadImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = 'app-store-mockup.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96 bg-gray-100 rounded-lg">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Generating your mockup...</p>
        </div>
      </div>
    );
  }

  if (!layout) {
    return (
      <div className="flex items-center justify-center h-96 bg-gray-100 rounded-lg">
        <p className="text-gray-500">Your mockup will appear here</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg shadow-lg p-4">
        <canvas
          ref={canvasRef}
          className="max-w-full h-auto border rounded"
          style={{ maxHeight: '600px' }}
        />
      </div>
      <button
        onClick={downloadImage}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
      >
        Download PNG
      </button>
    </div>
  );
}
