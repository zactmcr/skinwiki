'use client';

import React, { useState, useEffect } from 'react';
import { Camera, Shield, Zap, Info, BarChart3, Scan, Calendar, MessageSquare, Sparkles } from 'lucide-react';

const API_BASE = 'http://localhost:3001/api';

export default function AnalysisPage() {
  const [analyzing, setAnalyzing] = useState(false);
  const [logs, setLogs] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);

  const fetchLogs = async () => {
    try {
      const res = await fetch(`${API_BASE}/logs`);
      const data = await res.json();
      setLogs(data);
      
      const summaryRes = await fetch(`${API_BASE}/logs/summary`);
      const summaryData = await summaryRes.json();
      setSummary(summaryData);
    } catch (err) {
      console.error('Failed to fetch logs:', err);
    }
  };

  useEffect(() => {
    fetchLogs();
    // Listen for chat updates
    window.addEventListener('routineUpdated', fetchLogs);
    window.addEventListener('logsUpdated', fetchLogs);
    return () => {
      window.removeEventListener('routineUpdated', fetchLogs);
      window.removeEventListener('logsUpdated', fetchLogs);
    };
  }, []);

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
            Get personalized insights into your skin's health using our scientific analysis tools and daily logs.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
           <div className="p-6 bg-stone-50 rounded-3xl border border-stone-100 text-center">
             <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm text-teal-600">
               <BarChart3 size={24} />
             </div>
             <h3 className="font-bold text-stone-900 mb-1">Skin Type</h3>
             <p className="text-2xl font-black text-teal-600">Combination</p>
           </div>
           <div className="p-6 bg-stone-50 rounded-3xl border border-stone-100 text-center">
             <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm text-rose-500">
               <Shield size={24} />
             </div>
             <h3 className="font-bold text-stone-900 mb-1">Barrier Health</h3>
             <p className="text-2xl font-black text-rose-500">84%</p>
           </div>
           <div className="p-6 bg-stone-50 rounded-3xl border border-stone-100 text-center">
             <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm text-amber-500">
               <Info size={24} />
             </div>
             <h3 className="font-bold text-stone-900 mb-1">Hydration</h3>
             <p className="text-2xl font-black text-amber-500">Moderate</p>
           </div>
        </div>

        {/* AI Summary Section */}
        {summary && (
          <div className="mb-16 p-8 bg-teal-600 rounded-[2.5rem] text-white shadow-xl shadow-teal-200/50 relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <Sparkles className="text-teal-200" size={24} />
                <h2 className="text-xl font-bold">AI Skin Insight</h2>
              </div>
              <p className="text-teal-50 leading-relaxed mb-6 text-lg italic">
                "{summary.summary}"
              </p>
              <div className="flex flex-wrap gap-2">
                {summary.repeatingThemes?.map((theme: string, i: number) => (
                  <span key={i} className="px-3 py-1 bg-white/20 rounded-full text-xs font-semibold backdrop-blur-sm">
                    # {theme}
                  </span>
                ))}
              </div>
            </div>
            <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-teal-500/30 rounded-full blur-3xl"></div>
          </div>
        )}

        {/* Scanner Placeholder */}
        <div className="relative group mb-16">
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
            <button 
              onClick={startAnalysis}
              disabled={analyzing}
              className="px-8 py-4 bg-stone-900 text-white rounded-2xl font-bold text-lg shadow-xl hover:bg-teal-600 transition-all"
            >
              {analyzing ? 'Analyzing...' : 'Begin Analysis'}
            </button>
          </div>
        </div>

        {/* Daily Logs Section */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <Calendar className="text-stone-400" />
              <h2 className="text-2xl font-bold text-stone-900">Daily Logs</h2>
            </div>
          </div>

          <div className="grid gap-4">
            {logs.map((log) => (
              <div key={log.id} className="p-6 bg-white border border-stone-100 rounded-3xl shadow-sm hover:shadow-md transition-shadow">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center shrink-0">
                    <MessageSquare size={18} className="text-stone-400" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-1">{log.date}</p>
                    <p className="text-stone-800 leading-relaxed">{log.note}</p>
                  </div>
                </div>
              </div>
            ))}
            {logs.length === 0 && (
              <div className="text-center py-12 bg-stone-50 rounded-3xl border border-dashed border-stone-200">
                <p className="text-stone-400">No logs yet. Tell the AI how your skin is doing!</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
