import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Ingredient, Product, Condition } from '@/lib/data';
import { Sparkles } from 'lucide-react';
import ProductCard from '@/components/ProductCard';

export default async function IngredientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [ingredient, conditions, products] = await Promise.all([
    fetch(`http://localhost:3001/api/ingredients/${id}`, { cache: 'no-store' }).then(res => res.json()).catch(() => null) as Promise<Ingredient | null>,
    fetch('http://localhost:3001/api/conditions', { cache: 'no-store' }).then(res => res.json()).catch(() => []) as Promise<Condition[]>,
    fetch('http://localhost:3001/api/products', { cache: 'no-store' }).then(res => res.json()).catch(() => []) as Promise<Product[]>
  ]);

  if (!ingredient || Object.keys(ingredient).length === 0 || !ingredient.name) notFound();

  const relatedProducts = products.filter((p) => p.ingredientIds?.includes(ingredient.id));
  const treatedConditions = conditions.filter((c) => ingredient.conditionIds?.includes(c.id));

  return (
    <div className="min-h-screen bg-white pb-20">
      {/* Hero */}
      <div className="bg-stone-900 text-white pt-32 pb-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-start gap-4 mb-6">
            <div className="p-3 bg-teal-500/20 backdrop-blur-sm rounded-2xl text-teal-300 border border-teal-500/30">
              <Sparkles size={32} />
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">{ingredient.name}</h1>
              <div className="flex flex-wrap gap-2">
                {ingredient.benefits?.map(b => (
                  <span key={b} className="px-3 py-1 bg-stone-800 rounded-full text-xs font-medium text-stone-300 border border-stone-700">{b}</span>
                ))}
              </div>
            </div>
          </div>
          <p className="text-xl text-stone-300 max-w-2xl leading-relaxed">{ingredient.description}</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-12">
        
        {/* Treats Conditions */}
        {treatedConditions.length > 0 && (
          <div className="mb-16">
            <h2 className="text-sm font-bold uppercase tracking-widest text-stone-400 mb-6">Best Used For</h2>
            <div className="flex flex-wrap gap-4">
              {treatedConditions.map(c => (
                <Link key={c.id} href={`/condition/${c.id}`} className="px-6 py-3 bg-stone-50 rounded-xl border border-stone-100 font-medium text-stone-700 hover:bg-stone-100 hover:border-stone-300 transition-colors">
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Products */}
        <h2 className="text-2xl font-bold text-stone-900 mb-8 border-b border-stone-100 pb-4">Found In These Products</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {relatedProducts.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>
    </div>
  );
}