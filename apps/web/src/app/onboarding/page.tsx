// src/app/onboarding/page.tsx
'use client';

import React, { useState } from 'react';
import { useAuth, UserProfile } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { MapPin, CloudSun, User, Target, Check, ArrowRight, ChevronLeft } from 'lucide-react';

const STEPS = [
  { id: 1, title: 'Location & Climate' },
  { id: 2, title: 'Skin Profile' },
  { id: 3, title: 'Your Goals' }
];

export default function OnboardingPage() {
  const { user, updateProfile } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(1);
  
  // Temporary state for the form
  const [data, setData] = useState({
    location: '',
    climate: 'temperate' as UserProfile['climate'],
    skinType: 'normal' as UserProfile['skinType'],
    goals: [] as string[],
  });

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      // Final submit
      updateProfile({
        ...data,
        isOnboarded: true
      });
      router.push('/profile');
    }
  };

  const toggleGoal = (goal: string) => {
    setData(prev => ({
      ...prev,
      goals: prev.goals.includes(goal) 
        ? prev.goals.filter(g => g !== goal)
        : [...prev.goals, goal]
    }));
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col items-center pt-20 px-4 font-sans text-stone-800">
      
      {/* Progress Bar */}
      <div className="w-full max-w-xl mb-10">
        <div className="flex justify-between mb-2">
          {STEPS.map((s) => (
            <span key={s.id} className={`text-xs font-bold uppercase tracking-wider ${step >= s.id ? 'text-teal-600' : 'text-stone-300'}`}>
              {s.title}
            </span>
          ))}
        </div>
        <div className="h-2 bg-stone-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-teal-500 transition-all duration-500 ease-out"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>
      </div>

      {/* Card */}
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-xl border border-stone-100 p-8 md:p-10 relative">
        
        {/* Back Button */}
        {step > 1 && (
          <button onClick={() => setStep(step - 1)} className="absolute top-8 left-8 text-stone-400 hover:text-stone-600">
            <ChevronLeft />
          </button>
        )}

        {/* STEP 1: Location */}
        {step === 1 && (
          <div className="animate-fade-in">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-2xl w-fit mb-6"><MapPin size={28} /></div>
            <h2 className="text-3xl font-bold text-stone-900 mb-3">Where do you live?</h2>
            <p className="text-stone-500 mb-8">Your environment plays a huge role in your skin's health.</p>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="font-bold text-sm text-stone-700">City / Region</label>
                <input 
                  type="text" 
                  value={data.location}
                  onChange={(e) => setData({...data, location: e.target.value})}
                  placeholder="e.g. London, UK"
                  className="w-full p-4 rounded-xl bg-stone-50 border border-stone-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="font-bold text-sm text-stone-700">How would you describe the climate?</label>
                <div className="grid grid-cols-2 gap-3">
                  {['dry', 'humid', 'temperate', 'polluted'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setData({...data, climate: type as any})}
                      className={`p-4 rounded-xl border text-left transition-all ${
                        data.climate === type 
                        ? 'border-teal-500 bg-teal-50 text-teal-800 ring-1 ring-teal-500' 
                        : 'border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      <span className="capitalize font-medium">{type}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Skin Type */}
        {step === 2 && (
          <div className="animate-fade-in">
            <div className="p-3 bg-rose-100 text-rose-600 rounded-2xl w-fit mb-6"><User size={28} /></div>
            <h2 className="text-3xl font-bold text-stone-900 mb-3">Your Skin Type</h2>
            <p className="text-stone-500 mb-8">Help us understand your baseline.</p>
            
            <div className="grid grid-cols-1 gap-3">
              {[
                { id: 'dry', label: 'Dry', desc: 'Feels tight, flaky, or rough.' },
                { id: 'oily', label: 'Oily', desc: 'Shiny, larger pores, prone to breakouts.' },
                { id: 'combination', label: 'Combination', desc: 'Oily T-zone, dry cheeks.' },
                { id: 'sensitive', label: 'Sensitive', desc: 'Reddens easily, stings or burns.' },
                { id: 'normal', label: 'Normal', desc: 'Balanced, not too oily or dry.' },
              ].map((type) => (
                <button
                  key={type.id}
                  onClick={() => setData({...data, skinType: type.id as any})}
                  className={`p-5 rounded-2xl border flex items-center justify-between transition-all ${
                    data.skinType === type.id 
                    ? 'border-rose-500 bg-rose-50 text-rose-900 ring-1 ring-rose-500' 
                    : 'border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <div className="text-left">
                    <div className="font-bold text-lg">{type.label}</div>
                    <div className="text-sm opacity-70">{type.desc}</div>
                  </div>
                  {data.skinType === type.id && <Check className="text-rose-600" />}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 3: Goals */}
        {step === 3 && (
          <div className="animate-fade-in">
            <div className="p-3 bg-amber-100 text-amber-600 rounded-2xl w-fit mb-6"><Target size={28} /></div>
            <h2 className="text-3xl font-bold text-stone-900 mb-3">Skin Goals</h2>
            <p className="text-stone-500 mb-8">Select all that apply to you.</p>
            
            <div className="grid grid-cols-2 gap-3 mb-8">
              {['Clear Acne', 'Reduce Wrinkles', 'Fade Dark Spots', 'Hydration', 'Less Redness', 'Texture'].map((goal) => (
                <button
                  key={goal}
                  onClick={() => toggleGoal(goal)}
                  className={`p-4 rounded-xl border font-medium text-sm transition-all ${
                    data.goals.includes(goal)
                    ? 'border-amber-500 bg-amber-50 text-amber-900' 
                    : 'border-stone-200 hover:border-stone-300 text-stone-600'
                  }`}
                >
                  {goal}
                </button>
              ))}
            </div>
          </div>
        )}

        <button 
          onClick={handleNext}
          className="w-full mt-8 py-4 bg-stone-900 text-white rounded-xl font-bold text-lg hover:bg-teal-600 hover:shadow-lg hover:shadow-teal-500/30 transition-all flex items-center justify-center gap-2"
        >
          {step === 3 ? 'Complete Profile' : 'Continue'} <ArrowRight size={20} />
        </button>

      </div>
    </div>
  );
}