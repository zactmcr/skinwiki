// src/components/IngredientResult.tsx
import React from 'react';
import { Ingredient, Product } from '@/lib/data';
import ProductCard from './ProductCard'; // Ensure ProductCard is also set up correctly
import { Sparkles } from 'lucide-react';

interface Props {
  ingredient: Ingredient;
  products: Product[];
}

// CHANGED: Named export (removed 'default')
export function IngredientResult({ ingredient, products }: Props) {
  return (
    <div className="mb-12 animate-fade-in">
      {/* Ingredient Header */}
      <div className="bg-gradient-to-br from-stone-50 to-stone-100 rounded-3xl p-8 mb-8 border border-stone-100">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-teal-100 text-teal-700 rounded-2xl">
            <Sparkles size={24} />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-stone-800 mb-2">{ingredient.name}</h2>
            <p className="text-stone-600 leading-relaxed max-w-2xl mb-4">{ingredient.description}</p>
            <div className="flex flex-wrap gap-2">
              {ingredient.benefits.map((benefit) => (
                <span key={benefit} className="px-3 py-1 bg-white border border-stone-200 text-stone-600 text-xs font-medium rounded-full shadow-sm">
                  {benefit}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Associated Products */}
      <h3 className="text-xl font-semibold text-stone-800 mb-6 pl-2 border-l-4 border-teal-500">
        Found in these products
      </h3>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.length > 0 ? (
          products.map((product) => <ProductCard key={product.id} product={product} />)
        ) : (
          <div className="col-span-full text-center py-10 bg-stone-50 rounded-xl border border-dashed border-stone-300">
            <p className="text-stone-500">No products currently in stock with this ingredient.</p>
          </div>
        )}
      </div>
    </div>
  );
}