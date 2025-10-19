import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIdentifier, RATE_LIMITS } from '@/lib/rate-limit';
import { 
  validatePrompt, 
  validatePreviousLayout, 
  validateLayoutResponse,
  validateRequestSize,
  ValidationError 
} from '@/lib/validation';
import { getEnv } from '@/lib/env-validation';

// Validate environment on module load
let anthropic: Anthropic;
try {
  const env = getEnv();
  anthropic = new Anthropic({
    apiKey: env.ANTHROPIC_API_KEY,
  });
} catch (error) {
  console.error('Failed to initialize Anthropic client:', error);
  // Will be handled in the route handler
}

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
  const startTime = Date.now();
  
  try {
    // 1. Rate limiting
    const clientId = getClientIdentifier(request);
    const rateLimitResult = checkRateLimit(clientId, RATE_LIMITS.FREE);
    
    // Add rate limit headers to response
    const headers = new Headers({
      'X-RateLimit-Limit': rateLimitResult.limit.toString(),
      'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
      'X-RateLimit-Reset': new Date(rateLimitResult.reset).toISOString(),
    });
    
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { 
          error: 'Rate limit exceeded. Please try again later.',
          retryAfter: Math.ceil((rateLimitResult.reset - Date.now()) / 1000),
        },
        { 
          status: 429,
          headers 
        }
      );
    }

    // 2. Check if Anthropic client is initialized
    if (!anthropic) {
      console.error('Anthropic client not initialized - API key may be missing or invalid');
      return NextResponse.json(
        { error: 'API key not configured. Please set ANTHROPIC_API_KEY in your environment variables.' },
        { status: 500, headers }
      );
    }

    // 3. Get and validate request body
    const bodyText = await request.text();
    
    // Validate request size (50KB max)
    try {
      validateRequestSize(bodyText, 50000);
    } catch (error) {
      if (error instanceof ValidationError) {
        return NextResponse.json(
          { error: error.message },
          { status: 413, headers } // Payload Too Large
        );
      }
      throw error;
    }
    
    let body: any;
    try {
      body = JSON.parse(bodyText);
    } catch (error) {
      return NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { status: 400, headers }
      );
    }

    // 4. Validate and sanitize inputs
    let validatedPrompt: string;
    let validatedPreviousLayout: MockupLayout | null;
    
    try {
      validatedPrompt = validatePrompt(body.prompt);
      validatedPreviousLayout = validatePreviousLayout(body.previousLayout);
    } catch (error) {
      if (error instanceof ValidationError) {
        return NextResponse.json(
          { error: error.message },
          { status: 400, headers }
        );
      }
      throw error;
    }

    const isModification = !!validatedPreviousLayout;
    
    const systemPrompt = `You are a world-class designer creating production-ready App Store mockup layouts. Your task is to analyze the user's prompt and generate a pixel-perfect layout for a 1290x2796 canvas (iPhone 14 Pro Max App Store size).

${isModification ? `
MODIFICATION MODE: The user is requesting changes to an existing mockup. You will receive the current layout JSON in the user message.
- Parse what the user wants to change (e.g., "make background 50% opacity", "change headline to bold", "move phone to bottom")
- Modify ONLY the requested elements, keep everything else exactly the same
- Return the complete modified JSON with all properties
` : `
NEW MOCKUP MODE: Creating a new mockup from scratch.
- iPhone should be the HERO element, dominating the composition
- Default iPhone scale: 1.6-2.0 (large and prominent to show screen details)
- Default iPhone position: centered (x: 645, y: 1400)
- Add subtle shadow to iPhone by default for depth
`}

PRODUCTION-READY APP STORE DESIGN PRINCIPLES:
- APP STORE QUALITY: Every mockup must look like it belongs in the App Store's featured section
- MARKETING FOCUS: Balance showcasing the app with compelling marketing copy
- PREMIUM AESTHETICS: Use sophisticated color palettes, professional typography, and refined spacing
- VISUAL IMPACT: Create layouts that stop users from scrolling and encourage downloads
- BRAND CONSISTENCY: Ensure all elements work together harmoniously

MODERN DESIGN BEST PRACTICES:
- GENEROUS WHITESPACE: Use breathing room strategically - don't crowd elements
- VISUAL HIERARCHY: Clear distinction between headlines (80-96px), subheadings (36-48px), body text (28-36px), captions (20-24px)
- PROFESSIONAL SPACING: Minimum 40px between major elements, 20px between related elements
- BALANCED COMPOSITION: Use rule of thirds, golden ratio, and visual weight distribution
- CONTEMPORARY STYLING: Modern gradients, subtle shadows, clean typography, purposeful decorations

COLOR THEORY & PALETTE SELECTION:
- PRIMARY COLORS: Use 1-2 main colors that convey the app's purpose
- ACCENT COLORS: Add 1-2 accent colors for highlights and decorations (max 20% of composition)
- NEUTRAL FOUNDATION: Use sophisticated grays (#F8FAFC, #E2E8F0, #64748B, #1F2937) for text and backgrounds
- CONTRAST RATIOS: Ensure WCAG AA compliance (4.5:1 minimum for text)
- BRAND PSYCHOLOGY: 
  * Social: Warm colors (#FF6B6B, #FF8E8E, #FFB3BA) for connection and friendliness
  * Productivity: Cool blues (#3B82F6, #1E40AF) and clean grays for focus and efficiency
  * Fitness: Energetic greens (#10B981, #059669) and oranges for motivation and energy
  * Finance: Trustworthy blues (#1E3A8A, #3B82F6) and professional grays for security
  * Shopping: Vibrant yellows (#F59E0B, #FDE68A) and pinks (#EC4899) for excitement and desire

TYPOGRAPHY EXCELLENCE:
- FONT SELECTION: Inter (clean, modern), Poppins (friendly, approachable), Playfair Display (elegant, premium)
- WEIGHT HIERARCHY: Use bold (700-800) for headlines, semibold (600) for subheadings, regular (400) for body
- READABILITY: Ensure text is legible at App Store thumbnail size (minimum 20px for captions)
- LINE HEIGHT: 1.2-1.4 for headlines, 1.4-1.6 for body text
- LETTER SPACING: Slight positive spacing (0.5-1px) for uppercase text, normal for regular text

IPHONE POSITIONING & STYLING:
- HERO TREATMENT: iPhone should be the focal point, commanding 60-80% of visual attention
- SCALE GUIDELINES: 1.6-2.0 for standard prominence, 2.0-2.5 for dramatic impact
- POSITIONING STRATEGIES:
  * Centered: Classic, trustworthy, works for most apps
  * Bottom right with tilt: Dynamic, modern, great for lifestyle apps
  * Top center: Clean, professional, ideal for productivity apps
- SHADOW DEPTH: Use shadows to create premium feel and depth
  * Subtle: offsetY: 15-20, blur: 30-40, opacity: 0.1-0.15
  * Professional: offsetY: 20-25, blur: 40-50, opacity: 0.15-0.2
  * Dramatic: offsetY: 25-30, blur: 50-60, opacity: 0.2-0.25

DECORATIVE ELEMENTS (Use Sparingly):
- PURPOSE: Enhance the design, not distract from the iPhone
- QUANTITY: Maximum 3-5 decorative elements per layout
- STYLING: Use opacity (30-70%) to keep them subtle
- PLACEMENT: Position to guide the eye toward the iPhone
- TYPES: Circles, rounded rectangles, emojis, geometric shapes

GRADIENT CREATION:
- LINEAR GRADIENTS: Use 2-3 color stops maximum, angles 0-180 degrees
- RADIAL GRADIENTS: Use sparingly for spotlight effects
- COLOR STOPS: Position stops at 0%, 50%, 100% for smooth transitions
- OPACITY: Keep gradients subtle (0.8-1.0 opacity) unless specified

CRITICAL REQUIREMENTS:
- Return ONLY valid JSON (no markdown, no explanations, no code blocks)
- Calculate exact pixel positions for all elements
- Ensure professional spacing, balance, and visual hierarchy
- Make layouts stunning with proper whitespace and modern design principles
- Every mockup must be production-ready for App Store use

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
        "fontSize": 80,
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
    "scale": 1.8,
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
- "headline", "title", "main text" → headlines array (fontSize: 80-96px for maximum impact)
- "subheading", "subtitle", "secondary text" → subheadings array (fontSize: 36-48px)
- "body text", "description", "paragraph" → bodyText array (fontSize: 28-36px)
- "caption", "small text", "footer" → captions array (fontSize: 20-24px)

TEXT SIZING BEST PRACTICES:
- Headlines should be BOLD and LARGE (80-96px) to grab attention
- All text should be easily readable, never cramped or too small
- Maintain clear visual hierarchy through size differentiation
- Scale text appropriately for the 1290x2796 canvas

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
- navy: #1E3A8A, teal: #14B8A6, coral: #FF6B6B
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
- "large phone", "big phone" → scale: 1.8-2.2
- "huge phone", "very large phone" → scale: 2.2-2.5
- "tilted", "slightly rotated" → rotation: -10 to 10
- "rotated X degrees" → rotation: X

PHONE SIZE PERCENTAGE COMMANDS (Natural Language):
- "make phone cover 80% of screen" / "80% coverage" → scale: 2.2-2.4
- "make phone cover 70% of screen" / "70% coverage" → scale: 1.9-2.1
- "make phone cover 60% of screen" / "60% coverage" → scale: 1.6-1.8
- "make phone cover 50% of screen" / "50% coverage" → scale: 1.3-1.5
- "make phone cover 40% of screen" / "40% coverage" → scale: 1.0-1.2
- "make phone bigger/larger" → increase scale by 0.3-0.5
- "make phone smaller" → decrease scale by 0.3-0.5

ROTATION BEST PRACTICES:
- When phone is rotated, ensure it creates dynamic composition
- Allow parts of rotated phone to extend beyond canvas edges for dramatic effect
- Don't be afraid of bold crops - they add energy and modern feel
- For tilted phones (5-15 degrees), keep fully visible
- For dramatic rotations (20+ degrees), crop intentionally for impact

Generate a stunning, production-ready App Store mockup. If creating new mockup, make the iPhone the hero (large, centered, prominent) with professional design standards.`;

    const userMessage = isModification
      ? `Current mockup layout:\n${JSON.stringify(validatedPreviousLayout, null, 2)}\n\nUser request: ${validatedPrompt}`
      : validatedPrompt;

    const response = await anthropic.messages.create({
      model: 'claude-3-5-haiku-20241022',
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

    // 5. Parse and validate the JSON response
    let parsedLayout: unknown;
    try {
      // Clean up the response - remove markdown code blocks if present
      let cleanedText = content.text.trim();
      
      // Remove markdown code blocks (```json ... ``` or ``` ... ```)
      const codeBlockMatch = cleanedText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      if (codeBlockMatch) {
        cleanedText = codeBlockMatch[1].trim();
      }
      
      parsedLayout = JSON.parse(cleanedText);
    } catch (parseError) {
      console.error('Failed to parse Claude response:', content.text.substring(0, 500));
      return NextResponse.json(
        { error: 'Failed to parse AI response - invalid JSON' }, 
        { status: 500, headers }
      );
    }

    // 6. Validate the layout structure
    let layout: MockupLayout;
    try {
      layout = validateLayoutResponse(parsedLayout);
    } catch (error) {
      if (error instanceof ValidationError) {
        console.error('Invalid layout from AI:', error.message);
        return NextResponse.json(
          { error: 'AI generated invalid layout. Please try again.' },
          { status: 500, headers }
        );
      }
      throw error;
    }

    // 7. Log success metrics (optional - useful for monitoring)
    const duration = Date.now() - startTime;
    console.log(`✓ Mockup generated successfully in ${duration}ms for client ${clientId.substring(0, 8)}...`);

    return NextResponse.json({ layout }, { headers });
    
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
        errorMessage = 'API rate limit exceeded. Please try again in a moment.';
        statusCode = 429;
      } else if (error.message.includes('timeout')) {
        errorMessage = 'Request timed out. Please try again.';
        statusCode = 504;
      } else if (error.message.includes('overloaded')) {
        errorMessage = 'Service temporarily overloaded. Please try again.';
        statusCode = 503;
      } else if (process.env.NODE_ENV === 'development') {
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
