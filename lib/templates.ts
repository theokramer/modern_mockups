export interface Template {
  id: string;
  name: string;
  category: 'social' | 'productivity' | 'fitness' | 'finance' | 'shopping';
  description: string;
  prompt: string;
}

export const templates: Template[] = [
  {
    id: 'social-warm',
    name: 'Social Connect',
    category: 'social',
    description: 'Warm, inviting design perfect for social and messaging apps',
    prompt: 'Large bold Poppins headline "Stay Connected" in white at top center with subtle drop shadow, subheading "Share moments with friends" in light gray below, warm gradient from #FF6B6B to #FF8E8E at 135 degrees, prominent iPhone centered covering 70% of screen with soft shadow (offsetY: 20, blur: 40, color: rgba(0,0,0,0.15)), heart emoji floating at top right with 60% opacity, circular decorations in coral (#FF6B6B) and peach (#FFB3BA) with various sizes and rotations, generous whitespace around all elements'
  },
  {
    id: 'productivity-clean',
    name: 'Productivity Focus',
    category: 'productivity',
    description: 'Clean, focused design ideal for task and productivity apps',
    prompt: 'Large semibold Inter headline "Work Smarter" in #1A1A1A at top center, subheading "Organize your day, achieve your goals" in #6B7280 below, clean gradient from #F8FAFC to #E2E8F0, prominent iPhone centered covering 65% of screen with professional shadow (offsetY: 15, blur: 30, color: rgba(0,0,0,0.1)), thin rectangular accent lines in #3B82F6 with 40% opacity positioned strategically, minimal decorative elements, maximum whitespace for premium feel'
  },
  {
    id: 'fitness-energy',
    name: 'Fitness Power',
    category: 'fitness',
    description: 'Energetic, motivating design for health and fitness apps',
    prompt: 'Uppercase bold Inter headline "GET FIT" in white at top center with strong drop shadow (offsetX: 2, offsetY: 4, blur: 8, color: rgba(0,0,0,0.3)), subheading "Transform your body" in #F0FDF4 below, dynamic gradient from #10B981 to #059669 at 45 degrees, large iPhone centered covering 75% of screen with dramatic shadow (offsetY: 25, blur: 50, color: rgba(0,0,0,0.2)), circular energy bursts in #10B981 and #34D399 with varying sizes and 70% opacity, lightning bolt emoji for energy, bold composition with high contrast'
  },
  {
    id: 'finance-trust',
    name: 'Finance Secure',
    category: 'finance',
    description: 'Professional, trustworthy design for banking and finance apps',
    prompt: 'Large bold Inter headline "Bank Securely" in #1E3A8A at top center, subheading "Your money, protected 24/7" in #64748B below, professional gradient from #F1F5F9 to #E2E8F0, prominent iPhone centered covering 68% of screen with strong professional shadow (offsetY: 20, blur: 45, color: rgba(0,0,0,0.15)), shield emoji positioned at top left with 80% opacity, subtle rounded rectangles in #3B82F6 with 30% opacity as trust indicators, clean typography hierarchy, premium spacing throughout'
  },
  {
    id: 'shopping-vibrant',
    name: 'Shopping Delight',
    category: 'shopping',
    description: 'Vibrant, engaging design perfect for e-commerce and shopping apps',
    prompt: 'Bold Poppins headline "Shop Smart" in #1F2937 at top center, subheading "Save up to 50% on everything" in #F59E0B below, vibrant gradient from #FEF3C7 to #FDE68A at 90 degrees, large iPhone at bottom right tilted 8 degrees covering 70% of screen with playful shadow (offsetX: 10, offsetY: 20, blur: 35, color: rgba(0,0,0,0.2)), shopping bag emoji and star emojis floating with various rotations and 60% opacity, colorful circular decorations in #F59E0B and #EC4899, energetic composition with dynamic elements'
  }
];

export function getTemplatesByCategory(category: Template['category']): Template[] {
  return templates.filter(t => t.category === category);
}

export function getTemplateById(id: string): Template | undefined {
  return templates.find(t => t.id === id);
}

