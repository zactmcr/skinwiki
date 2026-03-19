'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Plus, CheckCircle2, Info, ShoppingCart, Sparkles } from 'lucide-react';
import { Product } from '@/lib/data';

const API_BASE = 'http://localhost:3001/api';

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`${API_BASE}/products/${id}`);
        const data = await res.json();
        setProduct(data);
      } catch (err) {
        console.error('Failed to fetch product:', err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchProduct();
  }, [id]);

  const addToRoutine = async (type: 'morning' | 'night') => {
    if (!product) return;
    setAdding(true);
    try {
      await fetch(`${API_BASE}/routines`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: product.name,
          brand: product.brand,
          time: type === 'morning' ? '8:30 AM' : '9:30 PM',
          type: type
        }),
      });
      setAdded(true);
      setTimeout(() => setAdded(false), 3000);
    } catch (err) {
      console.error('Failed to add to routine:', err);
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white pt-20">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 bg-teal-100 rounded-full mb-4 flex items-center justify-center">
            <Sparkles className="text-teal-500 animate-spin" size={24} />
          </div>
          <p className="text-stone-400 font-medium">Analyzing product data...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white pt-20 px-6">
        <h2 className="text-2xl font-bold text-stone-800 mb-4">Product not found</h2>
        <button onClick={() => router.back()} className="flex items-center gap-2 text-teal-600 font-bold hover:underline">
          <ArrowLeft size={20} /> Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pb-20 pt-32 px-6">
      <div className="max-w-4xl mx-auto">
        <button 
          onClick={() => router.back()} 
          className="flex items-center gap-2 text-stone-400 hover:text-stone-800 transition-colors mb-8 font-medium"
        >
          <ArrowLeft size={18} /> Back to Search
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
          {/* Image Column */}
          <div className="relative aspect-square rounded-3xl bg-stone-50 border border-stone-100 overflow-hidden group shadow-sm">
            <img 
              src={product.image} 
              alt={product.name} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
          </div>

          {/* Info Column */}
          <div className="flex flex-col justify-center">
            <p className="text-sm font-bold text-stone-400 uppercase tracking-widest mb-2">
              {product.brand}
            </p>
            <h1 className="text-3xl md:text-4xl font-bold text-stone-900 mb-4 leading-tight">
              {product.name}
            </h1>
            
            <div className="flex items-center gap-4 mb-8">
              <span className="text-2xl font-bold text-stone-800">
                {product.price > 0 ? `$${product.price.toFixed(2)}` : 'N/A'}
              </span>
              {product.category && (
                <span className="px-3 py-1 bg-teal-50 text-teal-700 text-xs font-bold rounded-full border border-teal-100 uppercase tracking-wider">
                  {product.category.split(':').pop()}
                </span>
              )}
            </div>

            <p className="text-stone-600 mb-8 leading-relaxed">
              {product.description || "Detailed analysis of this product's ingredients is pending. Always patch test new products before full application."}
            </p>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-stone-800 mb-2">Add to Routine</h3>
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => addToRoutine('morning')}
                  disabled={adding}
                  className="flex items-center justify-center gap-2 py-3 bg-stone-900 text-white rounded-xl font-bold hover:bg-stone-800 transition-all active:scale-95 disabled:opacity-50"
                >
                  <Plus size={18} /> Morning
                </button>
                <button 
                  onClick={() => addToRoutine('night')}
                  disabled={adding}
                  className="flex items-center justify-center gap-2 py-3 border-2 border-stone-900 text-stone-900 rounded-xl font-bold hover:bg-stone-50 transition-all active:scale-95 disabled:opacity-50"
                >
                  <Plus size={18} /> Night
                </button>
              </div>
              
              {added && (
                <div className="flex items-center gap-2 text-teal-600 font-bold justify-center mt-2 animate-bounce">
                  <CheckCircle2 size={18} /> Added to routine!
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Ingredients Analysis Section */}
        {product.description && (
          <div className="bg-stone-50 rounded-3xl p-8 border border-stone-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-white text-stone-800 rounded-xl shadow-sm">
                <Info size={24} />
              </div>
              <h2 className="text-xl font-bold text-stone-900">Ingredients Analysis</h2>
            </div>
            <p className="text-stone-700 text-sm leading-relaxed font-mono">
              {product.description}
            </p>
            <div className="mt-8 flex items-center gap-2 text-xs text-stone-400 font-medium">
              <Sparkles size={14} className="text-teal-500" />
              Powered by Open Beauty Facts & SkinWiki Science
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
