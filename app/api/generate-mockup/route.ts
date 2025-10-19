import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export interface ShadowStyle {
  offsetX: number;
  offsetY: number;
  blur: number;
  color: string;
}

export interface TextElement {
  text: string;
  x: number;
  y: number;
  fontSize: number;
  color: string;
  fontFamily: string;
  fontWeight?: 300 | 400 | 500 | 600 | 700 | 800 | 900;
  fontStyle?: 'normal' | 'italic' | 'oblique';
  letterSpacing?: number;
  lineHeight?: number;
  textAlign?: 'left' | 'center' | 'right';
  maxWidth?: number;
  textTransform?: 'uppercase' | 'lowercase' | 'capitalize' | 'none';
  shadow?: ShadowStyle;
  opacity?: number;
  rotation?: number;
}

export interface AdvancedBackground {
  type: 'linear-gradient' | 'radial-gradient' | 'solid';
  colors: Array<{ color: string; stop: number }>;
  angle?: number;
  centerX?: number;
  centerY?: number;
  opacity?: number;
}

export interface DecorativeElement {
  type: 'emoji' | 'circle' | 'rectangle' | 'triangle' | 'line' | 'star' | 'rounded-rect';
  x: number;
  y: number;
  width?: number;
  height?: number;
  size?: number;
  radius?: number;
  rotation: number;
  fillColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  opacity?: number;
  shadow?: ShadowStyle;
  content?: string;
  x2?: number;
  y2?: number;
  lineStyle?: 'solid' | 'dashed' | 'dotted';
  dashPattern?: number[];
}

export interface IPhoneStyle {
  x: number;
  y: number;
  rotation: number;
  scale: number;
  shadow?: ShadowStyle;
  border?: {
    width: number;
    color: string;
    style: 'solid' | 'dashed';
  };
}

export interface MockupLayout {
  background: AdvancedBackground;
  textElements: {
    headlines: TextElement[];
    subheadings: TextElement[];
    bodyText: TextElement[];
    captions: TextElement[];
  };
  iphone: IPhoneStyle;
  decorativeElements: DecorativeElement[];
}

export async function POST(request: NextRequest) {
  try {
    // Check if API key is configured
    if (!process.env.ANTHROPIC_API_KEY) {
      console.error('ANTHROPIC_API_KEY is not set');
      return NextResponse.json(
        { error: 'API key not configured. Please set ANTHROPIC_API_KEY in your environment variables.' },
        { status: 500 }
      );
    }

    const { prompt, previousLayout } = await request.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const isModification = !!previousLayout;
    
    const systemPrompt = `You are a world-class designer creating App Store mockup layouts. Your task is to analyze the user's prompt and generate a pixel-perfect layout for a 1290x2796 canvas (iPhone 14 Pro Max App Store size).

${isModification ? `
MODIFICATION MODE: The user is requesting changes to an existing mockup. You will receive the current layout JSON in the user message.
- Parse what the user wants to change (e.g., "make background 50% opacity", "change headline to bold", "move phone to bottom")
- Modify ONLY the requested elements, keep everything else exactly the same
- Return the complete modified JSON with all properties
` : `
NEW MOCKUP MODE: Creating a new mockup from scratch.
- iPhone should be the HERO element, filling most of the canvas width
- Default iPhone scale: 1.3-1.5 (large and prominent)
- Default iPhone position: centered (x: 645, y: 1400)
- Add subtle shadow to iPhone by default for depth
`}

CRITICAL REQUIREMENTS:
- Return ONLY valid JSON (no markdown, no explanations, no code blocks)
- Calculate exact pixel positions for all elements
- Ensure professional spacing, balance, and visual hierarchy
- Make layouts stunning with proper whitespace and modern design principles

JSON STRUCTURE (return exactly this format):
{
  "background": {
    "type": "linear-gradient" | "radial-gradient" | "solid",
    "colors": [
      { "color": "#hex1", "stop": 0 },
      { "color": "#hex2", "stop": 1 }
    ],
    "angle": 45,
    "opacity": 1
  },
  "textElements": {
    "headlines": [
      {
        "text": "Main Headline",
        "x": 645,
        "y": 400,
        "fontSize": 72,
        "color": "#ffffff",
        "fontFamily": "Inter",
        "fontWeight": 700,
        "fontStyle": "normal",
        "letterSpacing": 0,
        "lineHeight": 1.2,
        "textAlign": "center",
        "textTransform": "none",
        "opacity": 1,
        "rotation": 0,
        "shadow": {
          "offsetX": 2,
          "offsetY": 2,
          "blur": 4,
          "color": "rgba(0,0,0,0.3)"
        }
      }
    ],
    "subheadings": [],
    "bodyText": [],
    "captions": []
  },
  "iphone": {
    "x": 645,
    "y": 1400,
    "rotation": 0,
    "scale": 1.4,
    "shadow": {
      "offsetX": 0,
      "offsetY": 20,
      "blur": 60,
      "color": "rgba(0,0,0,0.15)"
    }
  },
  "decorativeElements": [
    {
      "type": "circle",
      "x": 200,
      "y": 300,
      "size": 40,
      "rotation": 0,
      "fillColor": "#ffd700",
      "opacity": 0.8
    }
  ]
}

CANVAS SPECIFICATIONS:
- Canvas: 1290x2796 pixels
- Center X: 645
- iPhone frame: approximately 400x800 pixels at scale 1.0

POSITIONING GUIDELINES:
- "at top" = y: 200-500
- "centered/middle" = y: 1200-1500
- "at bottom" = y: 2000-2500
- "left aligned" = textAlign: "left", x: 100-300
- "right aligned" = textAlign: "right", x: 990-1190
- "centered" = textAlign: "center", x: 645

TEXT HIERARCHY KEYWORDS:
- "headline", "title", "main text" → headlines array
- "subheading", "subtitle", "secondary text" → subheadings array
- "body text", "description", "paragraph" → bodyText array
- "caption", "small text", "footer" → captions array

FONT WEIGHT KEYWORDS:
- "thin" → 300
- "normal", "regular" → 400
- "medium" → 500
- "semibold" → 600
- "bold" → 700
- "extra bold" → 800
- "black", "heavy" → 900

FONT STYLE:
- "italic" → fontStyle: "italic"
- "oblique" → fontStyle: "oblique"

TEXT TRANSFORM:
- "uppercase", "all caps" → textTransform: "uppercase"
- "lowercase" → textTransform: "lowercase"
- "capitalize" → textTransform: "capitalize"

FONT FAMILIES (parse from prompt):
- Inter, Poppins, Roboto, Playfair Display, Montserrat, Open Sans, Lato, Raleway

SHADOW KEYWORDS:
- "with shadow", "drop shadow" → add shadow with reasonable defaults
- "subtle shadow" → low blur/opacity
- "strong shadow" → high blur/opacity

OPACITY:
- "50% opacity", "half transparent" → opacity: 0.5
- "transparent" → opacity: 0.3-0.5
- "faded" → opacity: 0.6-0.7

BACKGROUND TYPES:
- "gradient from X to Y" → linear-gradient with 2 color stops
- "gradient from X to Y to Z" → linear-gradient with 3 color stops
- "radial gradient" → type: "radial-gradient"
- "45 degree gradient" → angle: 45
- "solid color", "flat background" → type: "solid"

COLOR PARSING (convert color names to hex):
- red: #EF4444, blue: #3B82F6, green: #10B981, yellow: #F59E0B
- purple: #8B5CF6, pink: #EC4899, orange: #F97316
- navy: #1E3A8A, teal: #14B8A6, coral: #FF7F50
- lavender: #E6E6FA, mint: #98FF98, white: #FFFFFF
- black: #000000, gray/grey: #6B7280, light gray: #D1D5DB

DECORATIVE ELEMENT TYPES:
- "circles", "dots" → type: "circle"
- "rectangles", "boxes", "squares" → type: "rectangle"
- "rounded rectangles", "rounded boxes" → type: "rounded-rect" with radius
- "triangles" → type: "triangle"
- "stars" → type: "star"
- "lines", "dividers" → type: "line" with x2, y2
- "emojis" → type: "emoji" with content

IPHONE POSITIONING/STYLING:
- "phone at bottom" → y: 2000-2200
- "phone at top" → y: 400-600  
- "small phone" → scale: 0.8-1.0
- "large phone", "big phone" → scale: 1.4-1.6
- "tilted", "slightly rotated" → rotation: -10 to 10
- "rotated X degrees" → rotation: X

Generate a stunning, professional layout. If creating new mockup, make the iPhone the hero (large, centered, prominent).`;

    const userMessage = isModification
      ? `Current mockup layout:\n${JSON.stringify(previousLayout, null, 2)}\n\nUser request: ${prompt}`
      : prompt;

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 3000,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: userMessage
        }
      ]
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Claude');
    }

    // Parse the JSON response
    let layout: MockupLayout;
    try {
      // Clean up the response - remove markdown code blocks if present
      let cleanedText = content.text.trim();
      
      // Remove markdown code blocks (```json ... ``` or ``` ... ```)
      const codeBlockMatch = cleanedText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      if (codeBlockMatch) {
        cleanedText = codeBlockMatch[1].trim();
      }
      
      layout = JSON.parse(cleanedText);
    } catch (parseError) {
      console.error('Failed to parse Claude response:', content.text);
      return NextResponse.json({ error: 'Failed to parse AI response' }, { status: 500 });
    }

    return NextResponse.json({ layout });
  } catch (error) {
    console.error('Error generating mockup layout:', error);
    
    // Provide more detailed error messages
    let errorMessage = 'Failed to generate mockup layout';
    let statusCode = 500;
    
    if (error instanceof Error) {
      // Check for specific API errors
      if (error.message.includes('API key')) {
        errorMessage = 'Invalid API key. Please check your ANTHROPIC_API_KEY.';
        statusCode = 401;
      } else if (error.message.includes('rate limit') || error.message.includes('429')) {
        errorMessage = 'Rate limit exceeded. Please try again in a moment.';
        statusCode = 429;
      } else if (error.message.includes('timeout')) {
        errorMessage = 'Request timed out. Please try again.';
        statusCode = 504;
      } else {
        // Include the actual error message in development
        errorMessage = `Failed to generate mockup: ${error.message}`;
      }
    }
    
    return NextResponse.json(
      { error: errorMessage },
      { status: statusCode }
    );
  }
}
