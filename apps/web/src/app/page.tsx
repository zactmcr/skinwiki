'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, ArrowRight, Activity, Sparkles } from 'lucide-react';
import { Ingredient, Product, Condition } from '@/lib/data';

export default function Home() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{
    conditions: Condition[];
    ingredients: Ingredient[];
    products: Product[];
  }>({ conditions: [], ingredients: [], products: [] });
  
  const [isSearching, setIsSearching] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!query) {
      setResults({ conditions: [], ingredients: [], products: [] });
      setIsSearching(false);
      setIsLoading(false);
      return;
    }

    setIsSearching(true);
    setIsLoading(true);
    const lowerQuery = query.toLowerCase();

    fetch(`http://localhost:3001/api/search?q=${encodeURIComponent(lowerQuery)}`)
      .then(res => res.json())
      .then(data => {
        setResults(data);
        setIsLoading(false);
      })
      .catch(err => {
        console.error('Error fetching search results:', err);
        setResults({ conditions: [], ingredients: [], products: [] });
        setIsLoading(false);
      });

  }, [query]);

  const hasResults = results.conditions?.length > 0 || results.ingredients?.length > 0 || results.products?.length > 0;

  return (
    <div className="min-h-screen bg-white text-stone-800 font-sans selection:bg-teal-100">
      {/* Main Content (added padding-top to account for fixed Navbar) */}
      <main className="pt-32 pb-20 px-6">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold text-stone-900 mb-6 tracking-tight">
            Heal your skin,<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-500 to-teal-700">
              scientifically.
            </span>
          </h1>
          <p className="text-lg text-stone-500 mb-10 max-w-xl mx-auto">
            Search for skin conditions (e.g., Acne, Eczema) or ingredients to find the perfect routine.
          </p>

          {/* Search Bar */}
          <div className="relative max-w-2xl mx-auto group z-20">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Search className="text-stone-400 group-focus-within:text-teal-500 transition-colors" size={20} />
            </div>
            <input 
              type="text"
              placeholder="Try 'Acne' or 'Niacinamide'..." 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full py-4 pl-12 pr-12 rounded-2xl bg-stone-50 border border-stone-200 text-stone-800 text-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all shadow-sm hover:shadow-md"
            />
            {/* Inline Loading Spinner */}
            <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
              {isLoading && (
                <Sparkles className="animate-spin text-teal-500" size={20} />
              )}
            </div>
          </div>
        </div>

        {/* Search Results Grid */}
        <div className={`max-w-4xl mx-auto transition-opacity duration-300 ${isLoading ? 'opacity-50' : 'opacity-100'}`}>
          {isSearching && !isLoading && !hasResults && query && (
             <div className="text-center py-12 opacity-50">
               No results found for "{query}"
             </div>
          )}

          {/* 1. Conditions Section */}
          {results.conditions?.length > 0 && (
            <div className="mb-10 animate-fade-in">
              <h3 className="text-sm font-bold text-stone-400 uppercase tracking-wider mb-4 ml-1">Skin Conditions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.conditions.map(c => (
                  <Link key={c.id} href={`/condition/${c.id}`} className="flex items-center justify-between p-5 bg-rose-50/50 border border-rose-100 rounded-2xl hover:shadow-md hover:bg-rose-50 transition-all group">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-rose-100 text-rose-600 rounded-lg">
                        <Activity size={20} />
                      </div>
                      <span className="font-semibold text-stone-800">{c.name}</span>
                    </div>
                    <ArrowRight size={18} className="text-rose-300 group-hover:text-rose-600 transition-colors" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* 2. Ingredients Section */}
          {results.ingredients?.length > 0 && (
            <div className="mb-10 animate-fade-in">
              <h3 className="text-sm font-bold text-stone-400 uppercase tracking-wider mb-4 ml-1">Active Ingredients</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.ingredients.map(i => (
                  <Link key={i.id} href={`/ingredient/${i.id}`} className="flex items-center justify-between p-5 bg-teal-50/50 border border-teal-100 rounded-2xl hover:shadow-md hover:bg-teal-50 transition-all group">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-teal-100 text-teal-600 rounded-lg">
                        <Sparkles size={20} />
                      </div>
                      <div>
                         <span className="font-semibold text-stone-800 block">{i.name}</span>
                         <span className="text-xs text-stone-500">{i.benefits[0]}</span>
                      </div>
                    </div>
                    <ArrowRight size={18} className="text-teal-300 group-hover:text-teal-600 transition-colors" />
                  </Link>
                ))}
              </div>
            </div>
          )}

           {/* 3. Products Section */}
           {results.products?.length > 0 && (
            <div className="animate-fade-in">
              <h3 className="text-sm font-bold text-stone-400 uppercase tracking-wider mb-4 ml-1">Products</h3>
              <div className="grid grid-cols-1 gap-3">
                {results.products.map(p => (
                  <Link key={p.id} href={`/product/${p.id}`} className="flex items-center justify-between p-4 bg-white border border-stone-100 rounded-xl hover:border-teal-200 hover:shadow-sm transition-all group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-stone-100 rounded-lg overflow-hidden border border-stone-100">
                        <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      </div>
                      <div>
                         <p className="text-xs font-bold text-stone-400 uppercase tracking-wider">{p.brand}</p>
                         <p className="font-semibold text-stone-800 group-hover:text-teal-700 transition-colors">{p.name}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-stone-500">{p.price > 0 ? `$${p.price.toFixed(2)}` : 'N/A'}</span>
                      <ArrowRight size={18} className="text-stone-300 group-hover:text-teal-500 transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
          
          {/* Empty State / Suggestions */}
          {!isSearching && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 opacity-60 mt-10">
              {['Acne', 'Retinol', 'Eczema', 'Vitamin C'].map((term) => (
                <button 
                  key={term}
                  onClick={() => setQuery(term)}
                  className="p-4 rounded-xl border border-stone-100 bg-stone-50 text-stone-600 hover:border-teal-200 hover:bg-teal-50 transition-colors text-sm font-medium"
                >
                  {term}
                </button>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}