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

// --- DATA ---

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