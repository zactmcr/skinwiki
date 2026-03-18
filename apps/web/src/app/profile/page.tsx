// src/app/profile/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useAuth, UserProfile } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { User, MapPin, Target, LogOut, Edit2, Save, X, CloudSun, Droplets } from 'lucide-react';
import Link from 'next/link';

export default function ProfilePage() {
  const { user, logout, updateProfile } = useAuth();
  const router = useRouter();

  // State to toggle Edit Mode
  const [isEditing, setIsEditing] = useState(false);
  
  // State to hold form data while editing
  const [formData, setFormData] = useState<Partial<UserProfile>>({});

  useEffect(() => {
    if (!user) {
        const timeout = setTimeout(() => {
             if (!localStorage.getItem('skinwiki_user')) router.push('/login');
        }, 100);
        return () => clearTimeout(timeout);
    } else {
      // Initialize form data with current user data
      setFormData(user);
    }
  }, [user, router]);

  const handleSave = () => {
    updateProfile(formData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    if (user) setFormData(user); // Revert changes
    setIsEditing(false);
  };

  const toggleGoal = (goal: string) => {
    const currentGoals = formData.goals || [];
    if (currentGoals.includes(goal)) {
      setFormData({ ...formData, goals: currentGoals.filter(g => g !== goal) });
    } else {
      setFormData({ ...formData, goals: [...currentGoals, goal] });
    }
  };

  if (!user) return null;

  const CLIMATES = ['dry', 'humid', 'temperate', 'polluted'];
  const SKIN_TYPES = ['dry', 'oily', 'combination', 'normal', 'sensitive'];
  const ALL_GOALS = ['Clear Acne', 'Reduce Wrinkles', 'Fade Dark Spots', 'Hydration', 'Less Redness', 'Texture'];

  return (
    <div className="min-h-screen bg-stone-50 p-4 md:p-6 font-sans text-stone-800">
      <div className="max-w-3xl mx-auto mt-20 pb-20">
        <div className="bg-white rounded-3xl shadow-xl border border-stone-100 overflow-hidden relative">
            
          {/* Header Banner */}
          <div className="h-32 bg-gradient-to-r from-teal-600 to-stone-800"></div>
          
          {/* Action Buttons (Edit / Sign Out) */}
          <div className="absolute top-4 right-4 flex gap-2">
            {!isEditing && (
              <button 
                onClick={logout} 
                className="p-2 bg-white/20 backdrop-blur-md text-white rounded-xl hover:bg-white/30 transition-colors"
                title="Sign Out"
              >
                <LogOut size={18} />
              </button>
            )}
          </div>

          <div className="px-6 md:px-10 pb-10 -mt-12">
            
            {/* Avatar & Edit Toggle */}
            <div className="flex justify-between items-end mb-6">
                <div className="w-24 h-24 bg-white p-1 rounded-2xl shadow-md">
                    <div className="w-full h-full bg-stone-100 rounded-xl flex items-center justify-center text-stone-400">
                        <User size={40} />
                    </div>
                </div>
                
                {/* Edit Controls */}
                <div className="mb-1">
                  {isEditing ? (
                    <div className="flex gap-2">
                      <button 
                        onClick={handleCancel}
                        className="flex items-center gap-2 px-4 py-2 bg-stone-100 text-stone-600 rounded-xl font-bold hover:bg-stone-200 transition-colors text-sm"
                      >
                        <X size={16} /> Cancel
                      </button>
                      <button 
                        onClick={handleSave}
                        className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-xl font-bold hover:bg-teal-700 transition-colors text-sm shadow-lg shadow-teal-500/20"
                      >
                        <Save size={16} /> Save Changes
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => setIsEditing(true)}
                      className="flex items-center gap-2 px-5 py-2.5 bg-stone-900 text-white rounded-xl font-bold hover:bg-stone-700 transition-colors text-sm shadow-md"
                    >
                      <Edit2 size={16} /> Edit Profile
                    </button>
                  )}
                </div>
            </div>

            {/* --- SECTION: Basic Info --- */}
            <div className="mb-8">
              {isEditing ? (
                <div className="space-y-4">
                   <div>
                    <label className="block text-xs font-bold uppercase text-stone-400 mb-1">Full Name</label>
                    <input 
                      type="text"
                      value={formData.name || ''}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl font-bold text-xl text-stone-900 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
                    />
                   </div>
                </div>
              ) : (
                <>
                  <h1 className="text-3xl font-bold text-stone-900">{user.name}</h1>
                  <p className="text-stone-500">{user.email}</p>
                </>
              )}
            </div>

            {/* --- SECTION: Attributes Grid --- */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                
                {/* Location & Climate */}
                <div className="p-5 bg-stone-50 rounded-2xl border border-stone-100">
                    <div className="flex items-center gap-2 text-stone-400 mb-3">
                        <MapPin size={16} /> <span className="text-xs font-bold uppercase tracking-wider">Environment</span>
                    </div>
                    
                    {isEditing ? (
                      <div className="space-y-3">
                         <input 
                            type="text"
                            placeholder="City"
                            value={formData.location || ''}
                            onChange={(e) => setFormData({...formData, location: e.target.value})}
                            className="w-full p-2 bg-white border border-stone-200 rounded-lg text-sm font-medium focus:outline-none focus:border-teal-500"
                          />
                          <div className="relative">
                            <CloudSun size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"/>
                            <select 
                              value={formData.climate}
                              onChange={(e) => setFormData({...formData, climate: e.target.value as any})}
                              className="w-full p-2 pl-9 bg-white border border-stone-200 rounded-lg text-sm font-medium focus:outline-none focus:border-teal-500 appearance-none capitalize"
                            >
                              {CLIMATES.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                          </div>
                      </div>
                    ) : (
                      <>
                        <p className="font-bold text-lg text-stone-800 mb-1">{user.location || 'Unknown Location'}</p>
                        <div className="flex items-center gap-2 text-stone-500 text-sm">
                           <CloudSun size={14} />
                           <span className="capitalize">{user.climate} Climate</span>
                        </div>
                      </>
                    )}
                </div>

                {/* Skin Type */}
                <div className="p-5 bg-stone-50 rounded-2xl border border-stone-100">
                     <div className="flex items-center gap-2 text-stone-400 mb-3">
                        <Droplets size={16} /> <span className="text-xs font-bold uppercase tracking-wider">Skin Type</span>
                    </div>
                    
                    {isEditing ? (
                      <select 
                        value={formData.skinType}
                        onChange={(e) => setFormData({...formData, skinType: e.target.value as any})}
                        className="w-full mt-1 p-3 bg-white border border-stone-200 rounded-lg font-medium focus:outline-none focus:border-teal-500 appearance-none capitalize"
                      >
                         {SKIN_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    ) : (
                      <p className="font-bold text-lg text-stone-800 capitalize">{user.skinType}</p>
                    )}
                </div>
            </div>

            {/* --- SECTION: Goals --- */}
            <div className="mb-10">
                 <div className="flex items-center gap-2 text-stone-400 mb-4">
                    <Target size={16} /> <span className="text-xs font-bold uppercase tracking-wider">Active Goals</span>
                </div>
                
                <div className="flex flex-wrap gap-2">
                    {isEditing ? (
                       // Edit Mode: Show all options, highlight selected
                       ALL_GOALS.map(g => {
                         const isSelected = formData.goals?.includes(g);
                         return (
                           <button 
                             key={g}
                             onClick={() => toggleGoal(g)}
                             className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all ${
                               isSelected 
                               ? 'bg-teal-600 text-white border-teal-600' 
                               : 'bg-white text-stone-500 border-stone-200 hover:border-stone-300'
                             }`}
                           >
                             {g}
                           </button>
                         )
                       })
                    ) : (
                       // View Mode: Show only selected
                       user.goals?.map(g => (
                          <span key={g} className="px-4 py-2 bg-teal-50 text-teal-800 border border-teal-100 rounded-xl text-sm font-bold">
                              {g}
                          </span>
                       ))
                    )}
                </div>
            </div>

            {/* CTA Link (Only visible when not editing) */}
            {!isEditing && (
              <Link href="/" className="block w-full py-4 text-center bg-stone-900 text-white rounded-xl font-bold hover:bg-teal-600 transition-colors shadow-lg hover:shadow-teal-500/30">
                  Find Products for my {user.skinType} Skin
              </Link>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}