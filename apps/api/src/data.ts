// src/lib/data.ts

export interface Condition {
  id: string;
  name: string;
  description: string;
  color: string; // For UI styling
}

export interface Ingredient {
  id: string;
  name: string;
  description: string;
  benefits: string[];
  conditionIds: string[]; // specific link to conditions
}

export interface Product {
  id: string;
  brand: string;
  name: string;
  price: number;
  image: string;
  ingredientIds: string[];
}

export interface RoutineStep {
  id: string;
  name: string;
  brand: string;
  time: string;
  completed: boolean;
  type: 'morning' | 'night';
  frequency: 'daily' | 'weekly' | 'biweekly' | 'monthly';
  daysOfWeek?: number[]; // 0-6 (Sunday-Saturday)
  dayOfMonth?: number; // 1-31
}

export interface DailyLog {
  id: string;
  date: string;
  note: string;
  history?: { note: string; timestamp: number }[];
}

// --- DATA ---

export const dailyLogs: DailyLog[] = [
  { id: '1', date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0], note: 'Skin feels a bit dry after using the new cleanser.' },
  { id: '2', date: new Date(Date.now() - 86400000).toISOString().split('T')[0], note: 'Moisturizer is helping, redness is going down.' },
];

export const routines: RoutineStep[] = [
  { id: '1', name: 'Gentle Cleanser', brand: 'CeraVe', time: '8:00 AM', completed: true, type: 'morning', frequency: 'daily' },
  { id: '2', name: 'Vitamin C Serum', brand: 'SkinCeuticals', time: '8:05 AM', completed: true, type: 'morning', frequency: 'daily' },
  { id: '3', name: 'Moisturizer', brand: 'La Roche-Posay', time: '8:10 AM', completed: false, type: 'morning', frequency: 'daily' },
  { id: '4', name: 'SPF 50+', brand: 'EltaMD', time: '8:15 AM', completed: false, type: 'morning', frequency: 'daily' },
  { id: '5', name: 'Oil Cleanser', brand: 'Anua', time: '9:00 PM', completed: false, type: 'night', frequency: 'daily' },
  { id: '6', name: 'Retinol 0.5%', brand: 'Obagi', time: '9:10 PM', completed: false, type: 'night', frequency: 'daily' },
  { id: '7', name: 'Night Cream', brand: 'Kiehl\'s', time: '9:20 PM', completed: false, type: 'night', frequency: 'daily' },
  // Occasional Items
  { id: '8', name: 'AHA/BHA Peeling Solution', brand: 'The Ordinary', time: '8:00 PM', completed: false, type: 'night', frequency: 'weekly', daysOfWeek: [0, 3] },
  { id: '9', name: 'Clay Detox Mask', brand: 'Aztec Secret', time: '7:30 PM', completed: false, type: 'night', frequency: 'weekly', daysOfWeek: [6] },
  { id: '10', name: 'Hydrating Sheet Mask', brand: 'Dr. Jart+', time: '9:30 PM', completed: false, type: 'night', frequency: 'biweekly', daysOfWeek: [2, 5] },
  { id: '11', name: 'Professional Grade Peel', brand: 'Dermalogica', time: '8:00 PM', completed: false, type: 'night', frequency: 'monthly', dayOfMonth: 1 },
  { id: '12', name: 'Silk Pillowcase Change', brand: 'Slip', time: '10:00 PM', completed: false, type: 'night', frequency: 'weekly', daysOfWeek: [0] },
];

export const conditions = [
  {
    id: 'acne',
    name: 'Acne & Blemishes',
    description: 'A condition where hair follicles become plugged with oil and dead skin cells, causing pimples.',
    color: 'rose', 
  },
  {
    id: 'eczema',
    name: 'Eczema',
    description: 'A condition that makes skin red and itchy. It is common in children but can occur at any age.',
    color: 'amber',
  },
  {
    id: 'aging',
    name: 'Fine Lines & Aging',
    description: 'Natural reduction in collagen and elastin causing wrinkles and loss of firmness.',
    color: 'violet',
  },
  {
    id: 'hyperpigmentation',
    name: 'Hyperpigmentation',
    description: 'Patches of skin become darker in color than the normal surrounding skin.',
    color: 'orange', // We will map this to bg-orange-100
  }
];

export const ingredients: Ingredient[] = [
  {
    id: 'niacinamide',
    name: 'Niacinamide',
    description: 'A form of vitamin B3 that supports the skin barrier and improves texture.',
    benefits: ['Pore Reduction', 'Brightening', 'Oil Control'],
    conditionIds: ['acne', 'hyperpigmentation', 'aging'],
  },
  {
    id: 'hyaluronic-acid',
    name: 'Hyaluronic Acid',
    description: 'A humectant that draws moisture into the skin for deep hydration.',
    benefits: ['Hydration', 'Plumping', 'Smoothing'],
    conditionIds: ['eczema', 'aging'],
  },
  {
    id: 'salicylic-acid',
    name: 'Salicylic Acid',
    description: 'A beta hydroxy acid (BHA) that exfoliates deep within pores.',
    benefits: ['Acne Fighting', 'Exfoliation', 'Blackhead Removal'],
    conditionIds: ['acne'],
  },
  {
    id: 'retinol',
    name: 'Retinol',
    description: 'A derivative of vitamin A that accelerates cell turnover.',
    benefits: ['Anti-Aging', 'Texture Smoothing', 'Collagen Production'],
    conditionIds: ['aging', 'acne', 'hyperpigmentation'],
  },
  {
    id: 'ceramides',
    name: 'Ceramides',
    description: 'Lipids that help form the skin\'s barrier and help skin retain moisture.',
    benefits: ['Barrier Repair', 'Moisture Retention'],
    conditionIds: ['eczema', 'aging'],
  }
];

export const products = [
  {
    id: 'p1',
    brand: 'Glow Science',
    name: 'B3 Clarity Serum',
    price: 28.00,
    // Updated Image
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=600',
    ingredientIds: ['niacinamide', 'hyaluronic-acid'],
  },
  {
    id: 'p2',
    brand: 'Pure & Simple',
    name: 'Deep Hydration Gel',
    price: 18.50,
    // Updated Image
    image: 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?auto=format&fit=crop&q=80&w=600',
    ingredientIds: ['hyaluronic-acid', 'ceramides'],
  },
  {
    id: 'p3',
    brand: 'DermaFix',
    name: 'Acne Control Cleanser',
    price: 22.00,
    // Updated Image
    image: 'https://images.unsplash.com/photo-1567721913486-6585f069b332?auto=format&fit=crop&q=80&w=600',
    ingredientIds: ['salicylic-acid', 'niacinamide'],
  },
  {
    id: 'p4',
    brand: 'Timeless',
    name: 'Nightly Renewal Cream',
    price: 45.00,
    // Updated Image
    image: 'https://images.unsplash.com/photo-1629198688000-71f23e745b6e?auto=format&fit=crop&q=80&w=600',
    ingredientIds: ['retinol', 'hyaluronic-acid'],
  },
];