'use client';

import React, { useState, useEffect } from 'react';
import { Sun, Moon, Plus, CheckCircle2, Clock, Trash2, X, Edit2, Check, BookOpen, Sparkles } from 'lucide-react';
import { RoutineStep, DailyLog } from '@/lib/data';

const API_BASE = 'http://localhost:3001/api';

// Helper to convert time string (8:00 AM) to minutes from midnight for sorting
const parseTimeToMinutes = (timeStr: string) => {
  try {
    const match = timeStr.match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i);
    if (!match) return 0;

    let hours = parseInt(match[1]);
    const minutes = match[2] ? parseInt(match[2]) : 0;
    const modifier = match[3].toUpperCase();

    if (modifier === 'PM' && hours < 12) hours += 12;
    if (modifier === 'AM' && hours === 12) hours = 0;

    return hours * 60 + minutes;
  } catch (e) {
    return 0;
  }
};

// Helper to determine type based on time string
const getRoutineType = (timeStr: string): 'morning' | 'night' => {
  return timeStr.toUpperCase().includes('PM') ? 'night' : 'morning';
};

export default function RoutinePage() {
  const [routines, setRoutines] = useState<RoutineStep[]>([]);
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [newLogNote, setNewLogNote] = useState('');
  const [summary, setSummary] = useState<{ summary: string, repeatingThemes: string[] } | null>(null);
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeType, setActiveType] = useState<'morning' | 'night'>('morning');
  const [newStep, setNewStep] = useState({
    name: '',
    brand: '',
    time: '8:00 AM',
  });

  const fetchRoutines = async () => {
    try {
      const res = await fetch(`${API_BASE}/routines`);
      const data = await res.json();
      setRoutines(data);
    } catch (err) {
      console.error('Failed to fetch routines:', err);
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await fetch(`${API_BASE}/logs`);
      const data = await res.json();
      setLogs(data);
    } catch (err) {
      console.error('Failed to fetch logs:', err);
    }
  };

  const generateSummary = async () => {
    setIsSummaryLoading(true);
    try {
      const res = await fetch(`${API_BASE}/logs/summary`);
      const data = await res.json();
      setSummary(data);
    } catch (err) {
      console.error('Failed to generate summary:', err);
    } finally {
      setIsSummaryLoading(false);
    }
  };

  useEffect(() => {
    fetchRoutines();
    fetchLogs();
    
    // Listen for AI-triggered background updates
    const handleRoutineUpdate = () => {
      fetchRoutines();
    };

    window.addEventListener('routineUpdated', handleRoutineUpdate);

    return () => {
      window.removeEventListener('routineUpdated', handleRoutineUpdate);
    };
  }, []);

  const addLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLogNote.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note: newLogNote }),
      });
      const data = await res.json();
      setLogs(prev => [data, ...prev]);
      setNewLogNote('');
      // Invalidate summary if a new log is added
      setSummary(null);
    } catch (err) {
      console.error('Failed to add log:', err);
    }
  };

  const toggleStep = async (id: string) => {
    try {
      await fetch(`${API_BASE}/routines/${id}/toggle`, { method: 'PATCH' });
      setRoutines(prev => prev.map(step => 
        step.id === id ? { ...step, completed: !step.completed } : step
      ));
    } catch (err) {
      console.error('Failed to toggle step:', err);
    }
  };

  const deleteStep = async (id: string) => {
    try {
      await fetch(`${API_BASE}/routines/${id}`, { method: 'DELETE' });
      setRoutines(prev => prev.filter(step => step.id !== id));
    } catch (err) {
      console.error('Failed to delete step:', err);
    }
  };

  const updateStep = async (id: string, updates: Partial<RoutineStep>) => {
    // If time is updated, also update the type automatically
    const finalUpdates = { ...updates };
    if (updates.time) {
      finalUpdates.type = getRoutineType(updates.time);
    }

    try {
      const res = await fetch(`${API_BASE}/routines/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(finalUpdates),
      });
      const data = await res.json();
      setRoutines(prev => prev.map(step => step.id === id ? data : step));
    } catch (err) {
      console.error('Failed to update step:', err);
    }
  };

  const addStep = async (e: React.FormEvent) => {
    e.preventDefault();
    const type = getRoutineType(newStep.time);
    try {
      const res = await fetch(`${API_BASE}/routines`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newStep, type }),
      });
      const data = await res.json();
      setRoutines(prev => [...prev, data]);
      setIsModalOpen(false);
      setNewStep({ name: '', brand: '', time: activeType === 'morning' ? '8:00 AM' : '9:00 PM' });
    } catch (err) {
      console.error('Failed to add step:', err);
    }
  };

  // Sort and filter routines
  const sortedRoutines = [...routines].sort((a, b) => parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time));
  const morningSteps = sortedRoutines.filter(s => s.type === 'morning');
  const nightSteps = sortedRoutines.filter(s => s.type === 'night');

  return (
    <div className="min-h-screen bg-stone-50/50 pb-20 pt-32 px-6">
      <div className="max-w-4xl mx-auto">
        <header className="mb-12 flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-bold text-stone-900 mb-2 tracking-tight">Daily Routine</h1>
            <p className="text-stone-500">Manage your personalized skincare schedule.</p>
          </div>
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
              <button 
                onClick={() => { setActiveType('morning'); setNewStep(prev => ({...prev, time: '8:00 AM'})); setIsModalOpen(true); }}
                className="p-2 text-stone-400 hover:text-teal-600 transition-colors"
              >
                <Plus size={20} />
              </button>
            </div>

            <div className="space-y-4">
              {morningSteps.map((step) => (
                <RoutineItem key={step.id} step={step} onToggle={toggleStep} onDelete={deleteStep} onUpdate={updateStep} />
              ))}
              {morningSteps.length === 0 && <EmptyState onClick={() => { setActiveType('morning'); setNewStep(prev => ({...prev, time: '8:00 AM'})); setIsModalOpen(true); }} />}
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
              <button 
                onClick={() => { setActiveType('night'); setNewStep(prev => ({...prev, time: '9:00 PM'})); setIsModalOpen(true); }}
                className="p-2 text-stone-400 hover:text-teal-600 transition-colors"
              >
                <Plus size={20} />
              </button>
            </div>

            <div className="space-y-4">
              {nightSteps.map((step) => (
                <RoutineItem key={step.id} step={step} onToggle={toggleStep} onDelete={deleteStep} onUpdate={updateStep} />
              ))}
              {nightSteps.length === 0 && <EmptyState onClick={() => { setActiveType('night'); setNewStep(prev => ({...prev, time: '9:00 PM'})); setIsModalOpen(true); }} />}
            </div>
          </section>
        </div>

        {/* Daily Journal Section */}
        <section className="mt-16">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-stone-200 text-stone-700 rounded-xl">
                <BookOpen size={24} />
              </div>
              <h2 className="text-xl font-bold text-stone-800">Daily Journal</h2>
            </div>
            <button 
              onClick={generateSummary}
              disabled={isSummaryLoading}
              className="flex items-center gap-2 px-4 py-2 bg-teal-50 text-teal-700 text-sm font-bold rounded-full hover:bg-teal-100 transition-colors border border-teal-200 disabled:opacity-50"
            >
              <Sparkles size={16} className={isSummaryLoading ? 'animate-spin' : ''} />
              {isSummaryLoading ? 'Analyzing...' : 'AI Summary'}
            </button>
          </div>

          {summary && (
            <div className="mb-8 p-6 bg-gradient-to-br from-teal-50 to-emerald-50 border border-teal-100 rounded-2xl animate-fade-in">
              <h3 className="font-bold text-teal-900 mb-2 flex items-center gap-2">
                <Sparkles size={18} className="text-teal-600" /> AI Insights
              </h3>
              <p className="text-teal-800 text-sm leading-relaxed mb-4">{summary.summary}</p>
              {summary.repeatingThemes && summary.repeatingThemes.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-teal-700 uppercase tracking-wider mb-2">Recurring Themes:</h4>
                  <div className="flex flex-wrap gap-2">
                    {summary.repeatingThemes.map((theme, idx) => (
                      <span key={idx} className="px-3 py-1 bg-white border border-teal-200 text-teal-700 text-xs font-semibold rounded-full">
                        {theme}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <form onSubmit={addLog} className="mb-8">
            <div className="relative">
              <textarea 
                value={newLogNote}
                onChange={(e) => setNewLogNote(e.target.value)}
                placeholder="How is your skin feeling today? Any breakouts, dryness, or improvements?"
                className="w-full px-5 py-4 bg-white border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all resize-none h-32 text-stone-700"
              />
              <div className="absolute bottom-4 right-4">
                <button 
                  type="submit"
                  disabled={!newLogNote.trim()}
                  className="px-6 py-2 bg-stone-900 text-white text-sm font-bold rounded-xl hover:bg-teal-600 transition-colors disabled:opacity-50 disabled:hover:bg-stone-900 shadow-sm"
                >
                  Save Log
                </button>
              </div>
            </div>
          </form>

          <div className="space-y-4">
            {logs.map((log) => (
              <div key={log.id} className="p-5 bg-white border border-stone-100 rounded-2xl shadow-sm hover:border-teal-100 transition-colors">
                <div className="flex items-center gap-2 text-xs font-bold text-stone-400 mb-2">
                  <Clock size={14} />
                  {new Date(log.date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                </div>
                <p className="text-stone-700 text-sm leading-relaxed">{log.note}</p>
              </div>
            ))}
            {logs.length === 0 && (
              <div className="p-8 text-center border border-dashed border-stone-200 rounded-2xl text-stone-500">
                No logs yet. Start tracking your skin's progress above!
              </div>
            )}
          </div>
        </section>

      </div>

      {/* Add Step Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-stone-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-stone-800">Add {activeType === 'morning' ? 'Morning' : 'Night'} Step</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-stone-400 hover:text-stone-600">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={addStep} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1">Product Name</label>
                <input 
                  required
                  value={newStep.name}
                  onChange={e => setNewStep({...newStep, name: e.target.value})}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
                  placeholder="e.g. Hyaluronic Acid Serum"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1">Brand</label>
                <input 
                  required
                  value={newStep.brand}
                  onChange={e => setNewStep({...newStep, brand: e.target.value})}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
                  placeholder="e.g. The Ordinary"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1">Time</label>
                <input 
                  required
                  value={newStep.time}
                  onChange={e => setNewStep({...newStep, time: e.target.value})}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
                  placeholder="e.g. 8:30 AM"
                />
              </div>
              <button 
                type="submit"
                className="w-full py-4 bg-teal-600 text-white rounded-xl font-bold hover:bg-teal-700 transition-colors shadow-lg shadow-teal-600/20 mt-4"
              >
                Add to Routine
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function RoutineItem({ step, onToggle, onDelete, onUpdate }: { step: RoutineStep, onToggle: (id: string) => void, onDelete: (id: string) => void, onUpdate: (id: string, updates: Partial<RoutineStep>) => void }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTime, setEditedTime] = useState(step.time);

  const handleSave = () => {
    onUpdate(step.id, { time: editedTime });
    setIsEditing(false);
  };

  return (
    <div 
      className={`group relative flex items-center justify-between p-4 bg-white border rounded-2xl transition-all ${
        step.completed ? 'border-teal-100 shadow-sm opacity-75' : 'border-stone-200 hover:border-teal-200 hover:shadow-md'
      }`}
    >
      <div className="flex items-center gap-4">
        <button 
          onClick={() => onToggle(step.id)}
          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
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
        {isEditing ? (
          <div className="flex items-center gap-2">
            <input 
              value={editedTime}
              onChange={e => setEditedTime(e.target.value)}
              className="w-20 px-2 py-1 text-xs border border-stone-200 rounded focus:outline-none focus:ring-1 focus:ring-teal-500"
              autoFocus
              onKeyDown={e => e.key === 'Enter' && handleSave()}
            />
            <button onClick={handleSave} className="text-teal-600 hover:text-teal-700">
              <Check size={14} />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span 
              className="text-xs font-bold text-stone-400 flex items-center gap-1 cursor-pointer hover:text-stone-600"
              onClick={() => setIsEditing(true)}
            >
              <Clock size={12} />
              {step.time}
            </span>
            <button 
              onClick={() => setIsEditing(true)}
              className="opacity-0 group-hover:opacity-100 p-1 text-stone-300 hover:text-stone-500 transition-all"
            >
              <Edit2 size={12} />
            </button>
          </div>
        )}
        <button 
          onClick={() => onDelete(step.id)}
          className="opacity-0 group-hover:opacity-100 p-1 text-stone-300 hover:text-red-500 transition-all"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}

function EmptyState({ onClick }: { onClick: () => void }) {
  return (
    <div 
      onClick={onClick}
      className="p-8 border-2 border-dashed border-stone-200 rounded-3xl flex flex-col items-center justify-center text-center group hover:border-teal-300 transition-colors cursor-pointer"
    >
      <div className="w-12 h-12 bg-stone-100 text-stone-400 rounded-full flex items-center justify-center mb-4 group-hover:bg-teal-50 group-hover:text-teal-500 transition-colors">
        <Plus size={24} />
      </div>
      <p className="text-sm font-bold text-stone-400 group-hover:text-teal-600 transition-colors">Add Step</p>
    </div>
  );
}
