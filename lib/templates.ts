export interface Template {
  id: string;
  name: string;
  category: 'minimal' | 'bold' | 'professional' | 'playful' | 'dark' | 'classic';
  description: string;
  prompt: string;
}

export const templates: Template[] = [
  {
    id: 'minimal-clean',
    name: 'Minimal Clean',
    category: 'minimal',
    description: 'Clean white background with centered headline',
    prompt: 'Bold Inter headline "Focus" in black at top center, light gray caption "Stay productive" below, white background, large iPhone centered with subtle shadow'
  },
  {
    id: 'bold-gradient',
    name: 'Bold Gradient',
    category: 'bold',
    description: 'Vibrant gradient with bold text and shapes',
    prompt: 'Extra bold Poppins headline "Transform" in white at top with drop shadow, gradient from purple to pink, large iPhone centered, floating circles in light colors with opacity'
  },
  {
    id: 'professional-blue',
    name: 'Professional Blue',
    category: 'professional',
    description: 'Subtle blue gradient with elegant spacing',
    prompt: 'Semibold Inter headline "Elevate Your Business" in navy at top center, light subheading "Professional tools for modern teams" in gray below, gradient from light blue to white, iPhone centered with shadow'
  },
  {
    id: 'playful-colorful',
    name: 'Playful & Colorful',
    category: 'playful',
    description: 'Fun colors with emojis and rotated elements',
    prompt: 'Bold Poppins headline "Have Fun!" in purple at top, gradient from yellow to pink, iPhone tilted 5 degrees, star emojis and circles floating around with various rotations'
  },
  {
    id: 'dark-modern',
    name: 'Dark Modern',
    category: 'dark',
    description: 'Dark gradient with light text',
    prompt: 'Bold Inter headline "Innovation" in white at top with subtle shadow, gradient from dark purple to black, iPhone centered large scale with strong shadow, thin lines as decorative elements'
  },
  {
    id: 'app-store-classic',
    name: 'App Store Classic',
    category: 'classic',
    description: 'Traditional App Store layout style',
    prompt: 'Bold headline "Download Now" in dark blue at top center, regular subheading "Available on iOS" in gray, gradient from white to light blue, iPhone at bottom center with shadow'
  },
  {
    id: 'fitness-energy',
    name: 'Fitness Energy',
    category: 'bold',
    description: 'Energetic design for fitness apps',
    prompt: 'Uppercase bold Inter headline "GET FIT" in white with drop shadow, gradient from teal to green at 45 degrees, large iPhone centered, circular shapes in various sizes with green and blue colors'
  },
  {
    id: 'meditation-calm',
    name: 'Meditation Calm',
    category: 'minimal',
    description: 'Peaceful design with soft colors',
    prompt: 'Light Playfair Display headline "Find Peace" in dark purple at top, italic caption "Meditation made simple" in light gray, radial gradient from white to lavender, iPhone centered, subtle circle shapes'
  },
  {
    id: 'shopping-vibrant',
    name: 'Shopping Vibrant',
    category: 'playful',
    description: 'Bright and inviting for e-commerce',
    prompt: 'Bold Poppins headline "Shop Smart" in navy at top, subheading "Save up to 50%" in coral below, gradient from white to soft pink, iPhone at bottom right tilted, shopping emoji and rounded rectangles as decorations'
  },
  {
    id: 'productivity-sharp',
    name: 'Productivity Sharp',
    category: 'professional',
    description: 'Clean and focused for productivity apps',
    prompt: 'Semibold Inter headline "Work Smarter" in black at top left, body text "Organize your day" in dark gray, light gray background, iPhone at bottom right, thin rectangular lines as accents'
  },
  {
    id: 'social-friendly',
    name: 'Social Friendly',
    category: 'playful',
    description: 'Warm and inviting for social apps',
    prompt: 'Bold Poppins headline "Connect" in white with shadow, gradient from orange to pink, large iPhone centered, heart emoji and circles floating with various opacities and rotations'
  },
  {
    id: 'finance-trust',
    name: 'Finance Trust',
    category: 'professional',
    description: 'Professional and trustworthy',
    prompt: 'Bold Inter headline "Secure Banking" in navy at top center, subheading "Your money, protected" in gray, gradient from white to light blue, iPhone centered with strong shadow, subtle rounded rectangles'
  }
];

export function getTemplatesByCategory(category: Template['category']): Template[] {
  return templates.filter(t => t.category === category);
}

export function getTemplateById(id: string): Template | undefined {
  return templates.find(t => t.id === id);
}

