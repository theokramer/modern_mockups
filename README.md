# AI Mockup Generator

A **production-ready** conversational AI-powered mockup generator for App Store screenshots. Create and refine stunning, pixel-perfect mockups through natural language using Claude AI and HTML Canvas.

> **🔒 Security:** Fully secured with rate limiting, input validation, security headers, and comprehensive production safeguards. See [SECURITY_IMPROVEMENTS.md](SECURITY_IMPROVEMENTS.md) for details.

## 🚀 Features

### Core Features
- **Conversational Interface**: Chat with AI to create and iteratively refine mockups
- **Context-Aware**: AI remembers your design and applies incremental changes
- **Advanced Styling**: Full control over fonts, weights, colors, shadows, opacity, rotation through natural language
- **Text Hierarchy**: Support for headlines, subheadings, body text, and captions with independent styling
- **Rich Decorations**: Circles, rectangles, triangles, stars, lines, emojis with advanced styling
- **Template Library**: 12 pre-built professional templates to start from
- **History Management**: Save and reload your recent mockups
- **Pixel-Perfect Rendering**: HTML Canvas API ensures crisp, high-quality mockups (1290x2796)
- **Instant Download**: One-click PNG export ready for App Store submission
- **Modern UI**: Clean, responsive interface built with Next.js 14 and Tailwind CSS

### Security & Production Features 🔒
- **Rate Limiting**: 10 requests/hour/IP (configurable)
- **Input Validation**: Protection against injection attacks
- **Security Headers**: Full suite (HSTS, CSP, X-Frame-Options, etc.)
- **Request Size Limits**: Protection against DoS attacks
- **Safe Error Handling**: No information leakage
- **Environment Validation**: Startup checks for configuration
- **Health Monitoring**: `/api/health` endpoint for uptime monitoring

## 🛠 Tech Stack

- **Frontend**: Next.js 14 with TypeScript
- **Styling**: Tailwind CSS
- **AI**: Claude API (Anthropic) for layout generation
- **Rendering**: HTML Canvas API for pixel-perfect mockups
- **State Management**: React hooks
- **Storage**: LocalStorage for history

## 📋 Prerequisites

- Node.js 18+ 
- Anthropic API key (for Claude AI)

## 🚀 Getting Started

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd improved-mockups
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env.local
   ```
   
   Add your Anthropic API key to `.env.local`:
   ```
   ANTHROPIC_API_KEY=your_anthropic_api_key_here
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🎨 How It Works

### 1. Start with a Template or Describe
- Choose from 12 professional templates (Minimal, Bold, Professional, Playful, Dark, Classic)
- Or describe your mockup in natural language

### 2. AI Understands Your Intent
- Claude AI parses your natural language prompt
- Understands fonts, colors, positioning, styling keywords
- Generates structured JSON with exact pixel positions
- Phone is the hero element by default (large, centered, prominent)

### 3. Refine Through Conversation
- Make incremental changes: "Make the background 50% opacity"
- AI maintains context of your current design
- Modify only what you specify, keep everything else the same

### 4. Canvas Rendering
- HTML Canvas renders at 1290x2796 pixels
- Advanced text rendering with font weights, styles, shadows
- Linear and radial gradients with multiple color stops
- Rich decorative elements with advanced styling
- iPhone frame with shadows and optional borders

### 5. Save & Download
- Automatic history saving (last 20 mockups)
- One-click PNG download
- Ready for App Store submission

## 📝 Natural Language Examples

### Creating a New Mockup
```
Bold Inter headline 'Focus Better' in navy at top center, 
subheading 'Your productivity companion' in gray below, 
gradient from light blue to white, 
large iPhone centered with shadow
```

### Refining an Existing Mockup
```
Make the background 50% opacity
Change headline to extra bold
Move phone to bottom
Add floating circles in soft blue
Make subheading italic
```

### Advanced Styling
```
Uppercase Poppins headline 'FITNESS TRACKER' in white with drop shadow,
gradient from teal to green at 45 degrees,
large iPhone centered with strong shadow,
circular decorations in various sizes with 60% opacity
```

## 🎯 Supported Natural Language Keywords

### Fonts
- Font families: Inter, Poppins, Roboto, Playfair Display, Montserrat, Open Sans, Lato, Raleway
- Font weights: thin (300), regular (400), medium (500), semibold (600), bold (700), extra bold (800), black (900)
- Font styles: italic, oblique

### Text Effects
- Transform: uppercase, lowercase, capitalize
- Shadows: "with shadow", "drop shadow", "subtle shadow", "strong shadow"
- Opacity: "50% opacity", "transparent", "faded"
- Letter spacing: "tight spacing", "loose spacing"

### Positioning
- Vertical: "at top", "centered", "middle", "at bottom"
- Horizontal: "left aligned", "centered", "right aligned"
- Rotation: "tilted", "rotated 15 degrees"

### Colors
Supports color names (red, blue, green, navy, teal, coral, lavender, etc.) automatically converted to hex

### Text Hierarchy
- Headlines: "headline", "title", "main text"
- Subheadings: "subheading", "subtitle", "secondary text"
- Body Text: "body text", "description", "paragraph"
- Captions: "caption", "small text", "footer"

### Backgrounds
- Linear gradients: "gradient from X to Y", "45 degree gradient"
- Radial gradients: "radial gradient from X to Y"
- Solid colors: "solid blue background", "white background"

### Decorative Elements
- Shapes: circles, rectangles, rounded rectangles, triangles, stars
- Lines: straight lines, dashed lines, dotted lines
- Emojis: any emoji character
- All support: fill color, stroke color, shadows, opacity, rotation

### iPhone Styling
- Size: "small phone", "large phone", "big phone"
- Position: "phone at bottom", "phone at top", "phone centered"
- Rotation: "tilted phone", "rotated 10 degrees"
- Effects: "with shadow", "strong shadow"
- Default: Large (scale 1.4), centered, with subtle shadow

## 📱 Canvas Specifications

- **Dimensions**: 1290 x 2796 pixels (iPhone 14 Pro Max App Store size)
- **Background**: Linear/radial gradients with multiple color stops, or solid colors
- **Text**: Multi-line wrapping, font weights, styles, shadows, opacity, rotation
- **iPhone Frame**: Large hero element by default (scale 1.3-1.5)
- **Decorations**: Circles, rectangles, stars, triangles, lines, emojis with full styling

## 🔧 API Endpoints

### POST `/api/generate-mockup`

Generates or modifies a mockup layout using Claude AI.

**Request Body:**
```json
{
  "prompt": "Bold headline Focus Better in navy, gradient blue to white",
  "previousLayout": { ... } // Optional, for modifications
}
```

**Response:**
```json
{
  "layout": {
    "background": {
      "type": "linear-gradient",
      "colors": [
        { "color": "#3B82F6", "stop": 0 },
        { "color": "#FFFFFF", "stop": 1 }
      ],
      "angle": 135,
      "opacity": 1
    },
    "textElements": {
      "headlines": [
        {
          "text": "Focus Better",
          "x": 645,
          "y": 400,
          "fontSize": 72,
          "color": "#1E3A8A",
          "fontFamily": "Inter",
          "fontWeight": 700,
          "textAlign": "center",
          "opacity": 1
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
    "decorativeElements": []
  }
}
```

## 📚 Template Library

12 pre-built templates organized by category:

- **Minimal**: Clean designs with white/light backgrounds
- **Bold**: Vibrant gradients with bold text and shapes
- **Professional**: Subtle gradients with elegant spacing
- **Playful**: Fun colors with emojis and rotated elements
- **Dark**: Dark gradients with light text
- **Classic**: Traditional App Store layout styles

## 💾 History Management

- Automatically saves last 20 generated mockups
- Stores prompt, layout data, and thumbnail preview
- Click any history item to reload and continue editing
- Delete individual items or clear all history

## 🚀 Deployment

**See [PRODUCTION_CHECKLIST.md](PRODUCTION_CHECKLIST.md) for complete deployment guide.**

### Quick Deploy to Vercel

1. **Build the application**
   ```bash
   npm install
   npm run build
   ```

2. **Deploy to Vercel** (recommended)
   ```bash
   npx vercel
   ```

3. **Set environment variables** in Vercel dashboard:
   - `ANTHROPIC_API_KEY`: Your Anthropic API key (required)

### Security & Monitoring

- **Before deploying:** Review [SECURITY_IMPROVEMENTS.md](SECURITY_IMPROVEMENTS.md)
- **Rate limiting:** Configured for 10 requests/hour/IP
- **Monitoring:** Use `/api/health` endpoint for uptime checks
- **Cost alerts:** Set up billing alerts in Anthropic dashboard

## 💡 Pro Tips

- **Start with templates**: Choose a template and customize it through conversation
- **Be specific**: "Bold Inter headline" is better than "bold text"
- **Iterate incrementally**: Make one change at a time for best results
- **Use color names**: "navy blue" works great, no need for hex codes
- **Specify hierarchy**: Clearly indicate if text is a headline, subheading, or caption
- **Experiment**: The AI understands many variations of styling keywords

## 📄 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Support

If you encounter any issues or have questions, please open an issue on GitHub.

---

**Built with ❤️ using Next.js, Claude AI, and HTML Canvas**
