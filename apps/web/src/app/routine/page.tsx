'use client';

import React from 'react';
import { Sun, Moon, Plus, CheckCircle2, Clock, MoreVertical } from 'lucide-react';

const routineSteps = {
  morning: [
    { id: 1, name: 'Gentle Cleanser', brand: 'CeraVe', time: '8:00 AM', completed: true },
    { id: 2, name: 'Vitamin C Serum', brand: 'SkinCeuticals', time: '8:05 AM', completed: true },
    { id: 3, name: 'Moisturizer', brand: 'La Roche-Posay', time: '8:10 AM', completed: false },
    { id: 4, name: 'SPF 50+', brand: 'EltaMD', time: '8:15 AM', completed: false },
  ],
  night: [
    { id: 5, name: 'Oil Cleanser', brand: 'Anua', time: '9:00 PM', completed: false },
    { id: 6, name: 'Retinol 0.5%', brand: 'Obagi', time: '9:10 PM', completed: false },
    { id: 7, name: 'Night Cream', brand: 'Kiehl\'s', time: '9:20 PM', completed: false },
  ]
};

export default function RoutinePage() {
  return (
    <div className="min-h-screen bg-stone-50/50 pb-20 pt-32 px-6">
      <div className="max-w-4xl mx-auto">
        <header className="mb-12">
          <h1 className="text-4xl font-bold text-stone-900 mb-2 tracking-tight">Daily Routine</h1>
          <p className="text-stone-500">Manage your personalized skincare schedule.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Morning Routine */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 text-amber-600 rounded-xl">
                  <Sun size={24} />
                </div>
                <h2 className="text-xl font-bold text-stone-800">Morning</h2>
              </div>
              <button className="p-2 text-stone-400 hover:text-teal-600 transition-colors">
                <Plus size={20} />
              </button>
            </div>

            <div className="space-y-4">
              {routineSteps.morning.map((step) => (
                <div 
                  key={step.id} 
                  className={`group relative flex items-center justify-between p-4 bg-white border rounded-2xl transition-all ${
                    step.completed ? 'border-teal-100 shadow-sm opacity-75' : 'border-stone-200 hover:border-teal-200 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <button className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                      step.completed ? 'bg-teal-500 border-teal-500 text-white' : 'border-stone-200 hover:border-teal-500'
                    }`}>
                      {step.completed && <CheckCircle2 size={14} />}
                    </button>
                    <div>
                      <h3 className={`font-semibold text-stone-800 ${step.completed ? 'line-through text-stone-400' : ''}`}>
                        {step.name}
                      </h3>
                      <p className="text-xs text-stone-500 font-medium uppercase tracking-wider">{step.brand}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-stone-400 flex items-center gap-1">
                      <Clock size={12} />
                      {step.time}
                    </span>
                    <button className="opacity-0 group-hover:opacity-100 p-1 text-stone-300 hover:text-stone-600 transition-all">
                      <MoreVertical size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Night Routine */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-100 text-indigo-600 rounded-xl">
                  <Moon size={24} />
                </div>
                <h2 className="text-xl font-bold text-stone-800">Night</h2>
              </div>
              <button className="p-2 text-stone-400 hover:text-teal-600 transition-colors">
                <Plus size={20} />
              </button>
            </div>

            <div className="space-y-4">
              {routineSteps.night.map((step) => (
                <div 
                  key={step.id} 
                  className="group relative flex items-center justify-between p-4 bg-white border border-stone-200 rounded-2xl hover:border-teal-200 hover:shadow-md transition-all"
                >
                  <div className="flex items-center gap-4">
                    <button className="w-6 h-6 rounded-full border-2 border-stone-200 hover:border-teal-500 flex items-center justify-center transition-colors">
                    </button>
                    <div>
                      <h3 className="font-semibold text-stone-800">{step.name}</h3>
                      <p className="text-xs text-stone-500 font-medium uppercase tracking-wider">{step.brand}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-stone-400 flex items-center gap-1">
                      <Clock size={12} />
                      {step.time}
                    </span>
                    <button className="opacity-0 group-hover:opacity-100 p-1 text-stone-300 hover:text-stone-600 transition-all">
                      <MoreVertical size={16} />
                    </button>
                  </div>
                </div>
              ))}
              <div className="p-8 border-2 border-dashed border-stone-200 rounded-3xl flex flex-col items-center justify-center text-center group hover:border-teal-300 transition-colors cursor-pointer">
                <div className="w-12 h-12 bg-stone-100 text-stone-400 rounded-full flex items-center justify-center mb-4 group-hover:bg-teal-50 group-hover:text-teal-500 transition-colors">
                  <Plus size={24} />
                </div>
                <p className="text-sm font-bold text-stone-400 group-hover:text-teal-600 transition-colors">Add Step</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}