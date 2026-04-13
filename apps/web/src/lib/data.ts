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
  description?: string;
  category?: string;
}

export interface DailyLog {
  id: string;
  date: string;
  note: string;
  history?: { note: string; timestamp: number }[];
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
