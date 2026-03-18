'use client';

import React, { useState } from 'react';
import { Camera, Shield, Zap, Info, BarChart3, Scan } from 'lucide-react';

export default function AnalysisPage() {
  const [analyzing, setAnalyzing] = useState(false);

  const startAnalysis = () => {
    setAnalyzing(true);
    setTimeout(() => setAnalyzing(false), 3000);
  };

  return (
    <div className="min-h-screen bg-white pb-20 pt-32 px-6">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-teal-50 text-teal-600 rounded-full text-xs font-bold uppercase tracking-wider mb-4 border border-teal-100">
            <Zap size={14} />
            <span>AI Diagnostic Engine</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-stone-900 mb-4 tracking-tight">Skin Analysis</h1>
          <p className="text-stone-500 text-lg max-w-2xl mx-auto">
            Get personalized insights into your skin's health using our scientific analysis tools.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
           {/* Metric 1 */}
           <div className="p-6 bg-stone-50 rounded-3xl border border-stone-100 text-center">
             <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm text-teal-600">
               <BarChart3 size={24} />
             </div>
             <h3 className="font-bold text-stone-900 mb-1">Skin Type</h3>
             <p className="text-2xl font-black text-teal-600">Combination</p>
           </div>
           {/* Metric 2 */}
           <div className="p-6 bg-stone-50 rounded-3xl border border-stone-100 text-center">
             <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm text-rose-500">
               <Shield size={24} />
             </div>
             <h3 className="font-bold text-stone-900 mb-1">Barrier Health</h3>
             <p className="text-2xl font-black text-rose-500">84%</p>
           </div>
           {/* Metric 3 */}
           <div className="p-6 bg-stone-50 rounded-3xl border border-stone-100 text-center">
             <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm text-amber-500">
               <Info size={24} />
             </div>
             <h3 className="font-bold text-stone-900 mb-1">Hydration</h3>
             <p className="text-2xl font-black text-amber-500">Moderate</p>
           </div>
        </div>

        {/* Scanner Placeholder */}
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-teal-500 to-teal-700 rounded-[2.5rem] blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative p-12 bg-white border border-stone-100 rounded-[2rem] flex flex-col items-center text-center">
            <div className={`w-24 h-24 mb-8 rounded-full flex items-center justify-center transition-all duration-500 ${
              analyzing ? 'bg-teal-500 text-white scale-110 animate-pulse' : 'bg-stone-100 text-stone-400'
            }`}>
              {analyzing ? <Scan size={40} /> : <Camera size={40} />}
            </div>
            
            <h2 className="text-2xl font-bold text-stone-900 mb-4">
              {analyzing ? 'Scanning Skin Texture...' : 'Start New Scan'}
            </h2>
            <p className="text-stone-500 mb-8 max-w-sm">
              Use your camera to identify concerns, track progress, and get ingredient recommendations.
            </p>

            <button 
              onClick={startAnalysis}
              disabled={analyzing}
              className={`px-8 py-4 rounded-2xl font-bold text-lg shadow-xl transition-all ${
                analyzing 
                ? 'bg-stone-100 text-stone-400 cursor-not-allowed' 
                : 'bg-stone-900 text-white hover:bg-teal-600 hover:-translate-y-1 active:scale-95'
              }`}
            >
              {analyzing ? 'Analyzing...' : 'Begin Analysis'}
            </button>

            <div className="mt-8 flex items-center gap-2 text-xs text-stone-400 font-medium">
              <Shield size={14} />
              <span>Data is encrypted and stored locally for your privacy.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}