// src/components/ProductCard.tsx
import React from 'react';
import { Product } from '@/lib/data';
import { Plus } from 'lucide-react';
import Link from 'next/link';

export default function ProductCard({ product }: { product: Product }) {
  return (
    <div className="group relative bg-white rounded-2xl overflow-hidden border border-stone-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      {/* Image Container with Fallback Color */}
      <div className="relative h-56 w-full bg-stone-200 overflow-hidden">
        <Link href={`/product/${product.id}`} aria-label={`View ${product.name}`}>
          <img 
            src={product.image} 
            alt={product.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
        </Link>
        <button className="absolute top-3 right-3 p-2.5 bg-white/90 backdrop-blur-sm rounded-full text-stone-800 shadow-sm hover:bg-teal-500 hover:text-white transition-colors z-10">
          <Plus size={16} strokeWidth={2.5} />
        </button>
      </div>
      
      <div className="p-5">
        <p className="text-[10px] font-bold tracking-widest text-teal-600 uppercase mb-1.5">{product.brand}</p>
        <h3 className="text-base font-bold text-stone-800 mb-3 line-clamp-1">{product.name}</h3>
        <div className="flex items-center justify-between pt-3 border-t border-stone-50">
          <span className="text-stone-900 font-semibold">${product.price.toFixed(2)}</span>
          <Link href={`/product/${product.id}`} className="text-xs font-semibold text-stone-400 group-hover:text-teal-600 transition-colors">View Details</Link>
        </div>
      </div>
    </div>
  );
}