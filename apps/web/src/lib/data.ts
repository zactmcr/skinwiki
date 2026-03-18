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
