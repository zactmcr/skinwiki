'use client';

import React from 'react';
import { Sun, Moon } from 'lucide-react';
import RoutineStepCard from './RoutineStepCard';
import { RoutineStep } from '@/lib/data';

interface RoutineGroupProps {
  type: 'morning' | 'night';
  steps: RoutineStep[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, updates: any) => void;
}

export default function RoutineGroup({ 
  type, 
  steps, 
  onToggle, 
  onDelete, 
  onUpdate 
}: RoutineGroupProps) {
  const isMorning = type === 'morning';
  const Icon = isMorning ? Sun : Moon;
  const bgColor = isMorning ? 'bg-amber-50 text-amber-600' : 'bg-indigo-50 text-indigo-600';

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 md:gap-3">
          <div className={`p-2 md:p-2.5 rounded-xl md:rounded-2xl ${bgColor} border border-current opacity-20`}>
            <Icon size={18} className="md:w-5 md:h-5" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-black text-stone-900 capitalize tracking-tight">{type}</h2>
            <p className="text-[8px] md:text-[10px] font-bold text-stone-400 uppercase tracking-[0.2em]">
              {steps.length} Products Registered
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 md:gap-4">
        {steps.map((step) => (
          <RoutineStepCard 
            key={step.id} 
            step={step} 
            onToggle={onToggle} 
            onDelete={onDelete} 
            onUpdate={onUpdate} 
          />
        ))}
        {steps.length === 0 && (
          <div className="p-12 border-2 border-dashed border-stone-100 rounded-[2rem] flex flex-col items-center justify-center text-center">
            <Icon size={32} className="text-stone-200 mb-4" />
            <p className="text-stone-400 font-bold text-sm">No {type} products scheduled.</p>
          </div>
        )}
      </div>
    </div>
  );
}
