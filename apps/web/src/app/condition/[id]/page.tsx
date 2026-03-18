import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Condition, Ingredient, Product } from '@/lib/data';
import { Beaker, CheckCircle2, ShoppingBag, Info } from 'lucide-react';
import ProductCard from '@/components/ProductCard';

// Color mappings for styling
const colorMap: Record<string, string> = {
  rose: 'bg-rose-50 text-rose-900 border-rose-100',
  amber: 'bg-amber-50 text-amber-900 border-amber-100',
  violet: 'bg-violet-50 text-violet-900 border-violet-100',
  orange: 'bg-orange-50 text-orange-900 border-orange-100',
};

const accentMap: Record<string, string> = {
  rose: 'bg-rose-100 text-rose-700',
  amber: 'bg-amber-100 text-amber-700',
  violet: 'bg-violet-100 text-violet-700',
  orange: 'bg-orange-100 text-orange-700',
};

export default async function ConditionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [condition, ingredients, products] = await Promise.all([
    fetch(`http://localhost:3001/api/conditions/${id}`, { cache: 'no-store' }).then(res => res.json()).catch(() => null) as Promise<Condition | null>,
    fetch('http://localhost:3001/api/ingredients', { cache: 'no-store' }).then(res => res.json()).catch(() => []) as Promise<Ingredient[]>,
    fetch('http://localhost:3001/api/products', { cache: 'no-store' }).then(res => res.json()).catch(() => []) as Promise<Product[]>
  ]);

  if (!condition || Object.keys(condition).length === 0 || !condition.name) notFound();

  const beneficialIngredients = ingredients.filter((ing) =>
    ing.conditionIds?.includes(condition.id)
  );

  const recommendedProducts = products.filter((prod) =>
    prod.ingredientIds?.some((ingId) => beneficialIngredients.map(i => i.id).includes(ingId))
  );

  const uniqueProducts = Array.from(new Set(recommendedProducts));

  // Fallback styling
  const themeClass = colorMap[condition.color] || 'bg-stone-50 text-stone-900 border-stone-200';
  const accentClass = accentMap[condition.color] || 'bg-stone-200 text-stone-700';

  return (
    <div className="min-h-screen bg-white pb-20 font-sans">
      
      {/* Hero Header */}
      <div className={`pt-32 pb-24 px-6 ${themeClass} border-b`}>
        <div className="max-w-5xl mx-auto relative">
          
          <div className="flex flex-col md:flex-row items-start gap-6 md:items-center">
            <div className={`p-4 rounded-2xl ${accentClass} shadow-sm`}>
              <Info size={32} />
            </div>
            <div>
              <span className="text-sm font-bold tracking-widest uppercase opacity-60 mb-2 block">Condition</span>
              <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">{condition.name}</h1>
              <p className="text-lg md:text-xl opacity-80 max-w-2xl leading-relaxed">
                {condition.description}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 -mt-12 relative z-10">
        
        {/* Ingredients Card */}
        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-xl shadow-stone-200/40 border border-stone-100 mb-16">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-teal-50 text-teal-700 rounded-lg">
              <Beaker size={20} />
            </div>
            <h2 className="text-xl font-bold text-stone-900">Recommended Ingredients</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {beneficialIngredients.map((ing) => (
              <Link 
                key={ing.id} 
                href={`/ingredient/${ing.id}`}
                className="flex flex-col p-5 rounded-xl border border-stone-100 bg-stone-50/50 hover:bg-teal-50/30 hover:border-teal-200 hover:shadow-md transition-all duration-300 group"
              >
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-bold text-stone-800 group-hover:text-teal-700">{ing.name}</h3>
                  <CheckCircle2 size={16} className="text-teal-500 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                </div>
                <p className="text-sm text-stone-500 leading-relaxed">{ing.description}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        <div className="animate-fade-in">
          <div className="flex items-center gap-3 mb-8">
             <div className="p-2 bg-stone-100 text-stone-700 rounded-lg">
               <ShoppingBag size={20} />
             </div>
            <h2 className="text-xl font-bold text-stone-900">Products for {condition.name}</h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {uniqueProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
            {uniqueProducts.length === 0 && (
              <div className="col-span-full py-16 text-center bg-stone-50 rounded-2xl border border-dashed border-stone-200">
                <p className="text-stone-500">No specific products found in our catalog.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}