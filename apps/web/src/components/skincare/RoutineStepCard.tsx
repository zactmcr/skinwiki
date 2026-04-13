'use client';

import React, { useState } from 'react';
import { Clock, CheckCircle2, AlertCircle, Timer, Trash2, Edit2, Droplets, Sun } from 'lucide-react';
import { RoutineStep } from '@/lib/data';

interface RoutineStepCardProps {
  step: RoutineStep;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, updates: any) => void;
  isCompact?: boolean;
}

export default function RoutineStepCard({ 
  step, 
  onToggle, 
  onDelete, 
  onUpdate,
  isCompact = false 
}: RoutineStepCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  // Simulated "Skin Intel" Logic (will be dynamic later)
  const needsDampSkin = step.name.toLowerCase().includes('hyaluronic') || step.name.toLowerCase().includes('serum');
  const needsSPF = step.name.toLowerCase().includes('retinol') || step.name.toLowerCase().includes('acid');
  const waitTime = step.name.toLowerCase().includes('active') ? 15 : 0;

  return (
    <div 
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onUpdate(step.id, null)} // Use null to signal opening an edit UI
      className={`group relative p-3 md:p-4 bg-white border transition-all duration-300 cursor-pointer ${
        step.completed 
          ? 'border-teal-100 bg-stone-50/30' 
          : 'border-stone-200 hover:border-teal-500 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)]'
      } ${isCompact ? 'rounded-xl' : 'rounded-2xl md:rounded-[2rem]'}`}
    >
      <div className="flex items-start gap-3 md:gap-4">
        {/* Interaction Area */}
        <button 
          onClick={(e) => { e.stopPropagation(); onToggle(step.id); }}
          className={`shrink-0 w-8 h-8 md:w-10 md:h-10 rounded-xl md:rounded-2xl border-2 flex items-center justify-center transition-all ${
            step.completed 
              ? 'bg-teal-500 border-teal-500 text-white rotate-0' 
              : 'border-stone-100 text-transparent hover:border-teal-500 hover:text-teal-500 -rotate-12 hover:rotate-0'
          }`}
        >
          <CheckCircle2 size={18} strokeWidth={2.5} className={step.completed ? 'opacity-100' : 'opacity-0 hover:opacity-100'} />
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-0.5 md:mb-1">
            <span className={`text-[8px] md:text-[10px] font-black uppercase tracking-widest ${step.completed ? 'text-stone-400' : 'text-teal-600'}`}>
              {step.completed ? 'Applied' : 'Ready'}
            </span>
            <div className="flex items-center gap-2">
               {step.frequency && step.frequency !== 'daily' && (
                 <span className="text-[8px] md:text-[10px] font-black bg-teal-50 text-teal-600 px-1.5 py-0.5 rounded-md uppercase tracking-tighter">
                   {step.frequency}
                 </span>
               )}
               <span className="text-[8px] md:text-[10px] font-bold text-stone-400 flex items-center gap-1">
                 <Clock size={10} /> {step.time}
               </span>
            </div>
          </div>

          <h3 className={`text-sm md:text-lg font-bold truncate leading-tight ${step.completed ? 'text-stone-400 line-through' : 'text-stone-900'}`}>
            {step.name}
          </h3>
          <p className="text-[9px] md:text-xs font-bold text-stone-400 uppercase tracking-tighter mb-2 md:mb-3">
            {step.brand}
          </p>

          {/* Technical Badges - Hide on ultra-small or keep compact */}
          {!isCompact && (
            <div className="flex flex-wrap gap-1.5">
              {needsDampSkin && (
                <div className="flex items-center gap-1 px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded-md text-[7px] md:text-[9px] font-black uppercase tracking-tighter border border-blue-100">
                  <Droplets size={8} className="md:w-[10px]" /> Damp
                </div>
              )}
              {needsSPF && (
                <div className="flex items-center gap-1 px-1.5 py-0.5 bg-amber-50 text-amber-600 rounded-md text-[7px] md:text-[9px] font-black uppercase tracking-tighter border border-amber-100">
                  <Sun size={8} className="md:w-[10px]" /> SPF
                </div>
              )}
              {waitTime > 0 && (
                <div className="flex items-center gap-1 px-1.5 py-0.5 bg-stone-100 text-stone-600 rounded-md text-[7px] md:text-[9px] font-black uppercase tracking-tighter">
                  <Timer size={8} className="md:w-[10px]" /> {waitTime}m
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className={`flex flex-col gap-1 transition-opacity duration-200 ${isHovered ? 'opacity-100' : 'opacity-0 md:opacity-0 group-hover:opacity-100'}`}>
           <button 
             onClick={(e) => { e.stopPropagation(); onDelete(step.id); }}
             className="p-1.5 text-stone-300 hover:text-rose-500 rounded-lg hover:bg-rose-50"
           >
             <Trash2 size={14} className="md:w-4 md:h-4" />
           </button>
        </div>
      </div>
    </div>
  );
}
