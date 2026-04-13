'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { Plus, BookOpen, Sparkles, Activity, ShieldCheck, Zap, CheckCircle2, Clock, Calendar, ChevronLeft, ChevronRight, Layout, Sun, Moon } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { RoutineStep, DailyLog } from '@/lib/data';
import ProgressRing from '@/components/skincare/ProgressRing';
import RoutineGroup from '@/components/skincare/RoutineGroup';
import RoutineStepCard from '@/components/skincare/RoutineStepCard';

const API_BASE = 'http://localhost:3001/api';

export function RoutinePage() {
  const searchParams = useSearchParams();
  const [view, setView] = useState<'today' | 'calendar' | 'journal'>('today');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [routines, setRoutines] = useState<RoutineStep[]>([]);
  const [dayRoutines, setDayRoutines] = useState<RoutineStep[]>([]);
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [summary, setSummary] = useState<{ summary: string, repeatingThemes: string[] } | null>(null);
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);
  const [editingStep, setEditingStep] = useState<RoutineStep | null>(null);
  const [editingLog, setEditingLog] = useState<DailyLog | null>(null);
  const [editNote, setEditNote] = useState('');
  const [activeDetail, setActiveDetail] = useState<'completion' | 'strength' | 'bio' | null>(null);
  
  const fetchRoutines = async (date: Date) => {
    try {
      const dateStr = date.toISOString().split('T')[0];
      const res = await fetch(`${API_BASE}/routines?date=${dateStr}`);
      const data = await res.json();
      if (date.toDateString() === new Date().toDateString()) {
        setRoutines(data);
      }
      setDayRoutines(data);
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

  useEffect(() => {
    fetchRoutines(new Date());
    fetchLogs();
    
    const handleUpdate = () => {
      fetchRoutines(new Date());
      fetchLogs();
    };

    window.addEventListener('routineUpdated', handleUpdate);
    window.addEventListener('logsUpdated', handleUpdate);
    return () => {
      window.removeEventListener('routineUpdated', handleUpdate);
      window.removeEventListener('logsUpdated', handleUpdate);
    };
  }, []);

  // SYNC VIEW WITH URL
  useEffect(() => {
    const v = searchParams.get('view');
    if (v === 'journal') setView('journal');
    else if (v === 'calendar') setView('calendar');
    else setView('today');
  }, [searchParams]);

  useEffect(() => {
    if (view === 'calendar') {
      fetchRoutines(selectedDate);
    }
  }, [selectedDate, view]);

  const toggleStep = async (id: string) => {
    try {
      await fetch(`${API_BASE}/routines/${id}/toggle`, { method: 'PATCH' });
      const updater = (prev: RoutineStep[]) => prev.map(step => 
        step.id === id ? { ...step, completed: !step.completed } : step
      );
      setRoutines(updater);
      setDayRoutines(updater);
    } catch (err) {
      console.error('Failed to toggle step:', err);
    }
  };

  const deleteStep = async (id: string) => {
    try {
      await fetch(`${API_BASE}/routines/${id}`, { method: 'DELETE' });
      const updater = (prev: RoutineStep[]) => prev.filter(step => step.id !== id);
      setRoutines(updater);
      setDayRoutines(updater);
    } catch (err) {
      console.error('Failed to delete step:', err);
    }
  };

  const deleteLog = async (id: string) => {
    try {
      await fetch(`${API_BASE}/logs/${id}`, { method: 'DELETE' });
      setLogs(prev => prev.filter(log => log.id !== id));
    } catch (err) {
      console.error('Failed to delete log:', err);
    }
  };

  const handleUpdateStep = async (id: string, updates: Partial<RoutineStep>) => {
    try {
      const res = await fetch(`${API_BASE}/routines/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      const updater = (prev: RoutineStep[]) => prev.map(step => step.id === id ? data : step);
      setRoutines(updater);
      setDayRoutines(updater);
      setEditingStep(null);
    } catch (err) {
      console.error('Failed to update step:', err);
    }
  };

  const handleUpdateLog = async (id: string, note: string) => {
    try {
      const res = await fetch(`${API_BASE}/logs/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note }),
      });
      const data = await res.json();
      setLogs(prev => prev.map(log => log.id === id ? data : log));
      setEditingLog(null);
    } catch (err) {
      console.error('Failed to update log:', err);
    }
  };

  const formatTimeTo24h = (timeStr: string) => {
    if (!timeStr) return "08:00";
    try {
      const [time, modifier] = timeStr.split(' ');
      let [hours, minutes] = time.split(':');
      if (hours === '12' && modifier === 'AM') hours = '00';
      if (modifier === 'PM' && hours !== '12') hours = (parseInt(hours, 10) + 12).toString();
      return `${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}`;
    } catch (e) {
      return "08:00";
    }
  };

  const formatTimeTo12h = (time24: string) => {
    const [hours, minutes] = time24.split(':');
    const h = parseInt(hours, 10);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${minutes} ${ampm}`;
  };

  const morningSteps = routines.filter(s => s.type === 'morning');
  const nightSteps = routines.filter(s => s.type === 'night');
  const completedCount = routines.filter(s => s.completed).length;
  const progress = routines.length > 0 ? (completedCount / routines.length) * 100 : 0;

  const daysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const startDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  const totalDays = daysInMonth(currentDate);
  const startDay = startDayOfMonth(currentDate);
  const calendarDays = [];

  for (let i = 0; i < startDay; i++) calendarDays.push(<div key={`pad-${i}`} className="h-16 md:h-24 border border-stone-50 bg-stone-50/20"></div>);
  for (let d = 1; d <= totalDays; d++) {
    const isToday = new Date().getDate() === d && new Date().getMonth() === currentDate.getMonth() && new Date().getFullYear() === currentDate.getFullYear();
    const isSelected = selectedDate.getDate() === d && selectedDate.getMonth() === currentDate.getMonth() && selectedDate.getFullYear() === currentDate.getFullYear();
    const dayOfWeek = new Date(currentDate.getFullYear(), currentDate.getMonth(), d).getDay();
    const hasOccasional = routines.some(r => r.frequency !== 'daily' && r.daysOfWeek?.includes(dayOfWeek));

    calendarDays.push(
      <div key={d} onClick={() => setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), d))} 
           className={`h-16 md:h-24 border border-stone-50 p-1 md:p-2 cursor-pointer transition-all flex flex-col justify-between ${isSelected ? 'bg-teal-50 ring-1 ring-inset ring-teal-500 z-10' : 'hover:bg-stone-50'}`}>
        <span className={`text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full ${isToday ? 'bg-teal-600 text-white' : 'text-stone-400'}`}>{d}</span>
        <div className="flex gap-0.5 md:gap-1 mt-1">
          <div className="w-1.5 h-1.5 rounded-full bg-amber-400 opacity-60"></div>
          <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 opacity-60"></div>
          {hasOccasional && <div className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse"></div>}
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#FDFDFC] flex flex-col pt-20 md:pt-24 px-4 md:px-6 overflow-hidden">
      <div className="max-w-7xl mx-auto w-full flex flex-col h-full pb-24 md:pb-6">
        
        {/* Unified Command Bar */}
        <div className="flex items-center gap-2 md:gap-4 mb-6 p-2 bg-white border border-stone-100 rounded-[1.5rem] md:rounded-3xl shadow-sm shrink-0 h-14 md:h-16">
          <div className="flex items-center bg-stone-50 p-1 rounded-xl md:rounded-2xl border border-stone-100 shrink-0 h-full">
            <button onClick={() => setView('today')} className={`p-2 md:px-3 rounded-lg md:rounded-xl transition-all ${view === 'today' ? 'bg-stone-900 text-white shadow-md' : 'text-stone-400 hover:text-stone-600'}`} title="Daily View"><Layout size={18} /></button>
            <button onClick={() => setView('calendar')} className={`p-2 md:px-3 rounded-lg md:rounded-xl transition-all ${view === 'calendar' ? 'bg-stone-900 text-white shadow-md' : 'text-stone-400 hover:text-stone-600'}`} title="Calendar View"><Calendar size={18} /></button>
            <button onClick={() => setView('journal')} className={`p-2 md:px-3 rounded-lg md:rounded-xl transition-all ${view === 'journal' ? 'bg-stone-900 text-white shadow-md' : 'text-stone-400 hover:text-stone-600'}`} title="Journal View"><BookOpen size={18} /></button>
          </div>

          <div className={`flex-1 items-center justify-around md:justify-start gap-2 md:gap-8 px-2 md:px-6 overflow-hidden ${view === 'today' ? 'flex' : 'hidden md:flex'}`}>
            <div onClick={() => setActiveDetail('completion')} className="flex items-center gap-2 cursor-pointer group shrink-0">
              <div className="p-1.5 bg-teal-50 text-teal-600 rounded-lg group-hover:bg-teal-600 group-hover:text-white transition-all"><CheckCircle2 size={14} /></div>
              <div><p className="hidden sm:block text-[7px] font-black text-stone-400 uppercase tracking-widest leading-none mb-0.5">Daily</p><p className="text-[10px] md:text-sm font-black text-stone-900 leading-none">{Math.round(progress)}%</p></div>
            </div>
            <div onClick={() => setActiveDetail('strength')} className="flex items-center gap-2 cursor-pointer group shrink-0 border-x border-stone-50 px-2 md:px-8">
              <div className="p-1.5 bg-teal-50 text-teal-600 rounded-lg group-hover:bg-teal-600 group-hover:text-white transition-all"><Activity size={14} /></div>
              <div className="hidden sm:block"><p className="text-[7px] font-black text-stone-400 uppercase tracking-widest leading-none mb-0.5">Strength</p><p className="text-[10px] md:text-sm font-black text-stone-900 uppercase">High</p></div>
            </div>
            <div onClick={() => setActiveDetail('bio')} className="flex items-center gap-2 cursor-pointer group shrink-0">
              <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg group-hover:bg-amber-600 group-hover:text-white transition-all"><ShieldCheck size={14} /></div>
              <div className="hidden sm:block"><p className="text-[7px] font-black text-stone-400 uppercase tracking-widest leading-none mb-0.5">Bio</p><p className="text-[10px] md:text-sm font-black text-stone-900 uppercase">Safe</p></div>
            </div>
          </div>

          <div className={`items-center gap-1.5 md:gap-3 shrink-0 h-full ${view === 'journal' ? 'flex' : 'hidden md:flex'}`}>
            <button onClick={() => { window.dispatchEvent(new CustomEvent('openChat')); setTimeout(() => window.dispatchEvent(new CustomEvent('sendChatMessage', { detail: 'Please analyze my logs.' })), 500); }} className="h-full px-3 md:px-5 bg-stone-100 text-stone-600 rounded-xl md:rounded-2xl hover:bg-teal-50 hover:text-teal-600 transition-colors flex items-center gap-2"><Sparkles size={16} /><span className="hidden md:block text-[10px] font-black uppercase tracking-widest">Analyze</span></button>
            <button onClick={() => { window.dispatchEvent(new CustomEvent('openChat')); setTimeout(() => window.dispatchEvent(new CustomEvent('sendChatMessage', { detail: 'New journal entry.' })), 500); }} className="h-full px-3 md:px-5 bg-stone-900 text-white rounded-xl md:rounded-2xl hover:bg-teal-600 transition-colors shadow-lg flex items-center gap-2"><Plus size={16} /><span className="hidden md:block text-[10px] font-black uppercase tracking-widest">Add Log</span></button>
          </div>
        </div>

        {/* Responsive Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 flex-1 min-h-0">
          <div className="lg:col-span-8 flex flex-col min-h-0">
            {view === 'today' ? (
              <div className="flex-1 flex flex-col space-y-8 md:space-y-12 overflow-y-auto no-scrollbar pb-20">
                <RoutineGroup type="morning" steps={morningSteps} onToggle={toggleStep} onDelete={deleteStep} onUpdate={(id) => setEditingStep(routines.find(s => s.id === id) || null)} />
                <RoutineGroup type="night" steps={nightSteps} onToggle={toggleStep} onDelete={deleteStep} onUpdate={(id) => setEditingStep(routines.find(s => s.id === id) || null)} />
              </div>
            ) : view === 'calendar' ? (
              <div className="bg-white border border-stone-100 rounded-[2rem] md:rounded-[2.5rem] overflow-hidden shadow-sm animate-in fade-in zoom-in-95 duration-300 flex flex-col h-full min-h-0">
                <div className="flex items-center justify-between p-4 md:p-5 border-b border-stone-100 bg-stone-50/30 shrink-0">
                  <h3 className="font-black text-stone-900 uppercase tracking-widest text-xs md:text-sm">{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
                  <div className="flex gap-2">
                    <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))} className="p-1.5 md:p-2 hover:bg-stone-100 rounded-lg transition-colors"><ChevronLeft size={16}/></button>
                    <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))} className="p-1.5 md:p-2 hover:bg-stone-100 rounded-lg transition-colors"><ChevronRight size={16}/></button>
                  </div>
                </div>
                <div className="grid grid-cols-7 border-b border-stone-50 bg-stone-50/10 shrink-0">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <div key={`${d}-${i}`} className="py-2 text-center text-[8px] font-black text-stone-300 tracking-widest">{d}</div>)}
                </div>
                <div className="grid grid-cols-7 flex-1 min-h-0">{calendarDays}</div>
              </div>
            ) : (
              /* Mobile Focused Journal View */
              <div className="bg-white border border-stone-100 rounded-[2rem] md:rounded-[2.5rem] overflow-hidden shadow-sm animate-in fade-in zoom-in-95 duration-300 flex flex-col h-full min-h-0 p-6">
                <div className="flex items-center gap-3 mb-6 shrink-0">
                  <div className="p-2 bg-stone-50 text-stone-900 rounded-xl border border-stone-100"><BookOpen size={20} /></div>
                  <h2 className="text-xl font-black tracking-tight uppercase text-stone-900">Skin Journal</h2>
                </div>
                <div className="space-y-4 overflow-y-auto no-scrollbar pb-20">
                  {logs.map(log => (
                    <div key={log.id} onClick={() => { setEditingLog(log); setEditNote(log.note); }} className="p-5 bg-stone-50 border border-stone-100 rounded-3xl cursor-pointer hover:border-teal-500 transition-all">
                      <p className="text-[9px] font-black text-stone-400 uppercase tracking-widest mb-2">{new Date(log.date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</p>
                      <p className="text-sm text-stone-700 leading-relaxed font-medium">{log.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-4 h-full min-h-0 hidden lg:block">
            <div className="h-full flex flex-col space-y-6">
              {view === 'calendar' ? (
                <section className="bg-stone-900 rounded-[2.5rem] p-6 md:p-8 text-white shadow-xl shadow-stone-900/20 flex-1 flex flex-col min-h-0">
                  <div className="flex items-center gap-3 mb-8 shrink-0">
                    <div className="p-2 bg-white/10 rounded-xl backdrop-blur-md text-teal-400"><Calendar size={20} /></div>
                    <div>
                      <h2 className="text-xl font-black tracking-tight">{selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</h2>
                      <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Schedule</p>
                    </div>
                  </div>
                  <div className="space-y-4 overflow-y-auto flex-1 pr-2 no-scrollbar">
                    {dayRoutines.map((step) => (
                      <div key={step.id} className="p-4 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-between group">
                        <div className="min-w-0">
                          <p className="text-[8px] font-black text-teal-400 uppercase tracking-widest mb-1">{step.time}</p>
                          <h3 className="font-bold text-sm truncate">{step.name}</h3>
                          <p className="text-[10px] font-medium text-stone-400 uppercase">{step.brand}</p>
                        </div>
                        <div className={`p-2 rounded-lg ${step.completed ? 'bg-teal-500/20 text-teal-400' : 'bg-white/5 text-stone-500'}`}><CheckCircle2 size={16} /></div>
                      </div>
                    ))}
                    {dayRoutines.length === 0 && <div className="py-12 text-center border-2 border-dashed border-white/10 rounded-3xl text-stone-500 text-xs font-bold uppercase tracking-widest">Rest Day</div>}
                  </div>
                  <button onClick={() => setView('today')} className="mt-6 shrink-0 w-full py-3 bg-teal-600 text-white rounded-xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-teal-500 transition-colors">Return to Today</button>
                </section>
              ) : (
                <section className="bg-stone-50 border border-stone-100 rounded-[2.5rem] p-6 md:p-8 flex flex-col flex-1 min-h-0">
                  <div className="flex items-center gap-3 mb-6 shrink-0 text-stone-900">
                    <div className="p-2 bg-white rounded-xl shadow-sm border border-stone-100"><BookOpen size={20} /></div>
                    <h2 className="text-xl font-black tracking-tight uppercase">Daily Log</h2>
                  </div>
                  <div className="space-y-3 md:space-y-4 overflow-y-auto flex-1 pr-1 md:pr-2 no-scrollbar">
                    {editingLog ? (
                      <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300 pb-4">
                        <div className="p-4 md:p-5 bg-white border-2 border-teal-500 rounded-2xl shadow-lg mx-1">
                          <p className="text-[9px] font-black text-teal-600 uppercase tracking-widest mb-3">Editing Entry: {new Date(editingLog.date).toLocaleDateString()}</p>
                          <textarea value={editNote} onChange={(e) => setEditNote(e.target.value)} className="w-full p-0 bg-transparent border-none outline-none text-sm text-stone-700 font-medium leading-relaxed resize-none min-h-[100px]" autoFocus />
                          <div className="flex gap-2 mt-4 pt-4 border-t border-stone-50">
                            <button onClick={() => handleUpdateLog(editingLog.id, editNote)} className="flex-1 py-2 bg-stone-900 text-white rounded-lg text-[9px] font-black uppercase tracking-widest text-center flex items-center justify-center">Save</button>
                            <button onClick={() => setEditingLog(null)} className="flex-1 py-2 bg-stone-100 text-stone-600 rounded-lg text-[9px] font-black uppercase tracking-widest text-center flex items-center justify-center">Cancel</button>
                          </div>
                        </div>
                        {editingLog.history && editingLog.history.length > 0 && (
                          <div className="space-y-3 px-3">
                            <h3 className="text-[10px] font-black text-stone-400 uppercase tracking-[0.2em] mb-2">Edit History</h3>
                            {editingLog.history.slice().reverse().map((h, i) => (
                              <div key={i} className="p-3 md:p-4 bg-stone-100/50 rounded-xl border border-stone-100">
                                <p className="text-[8px] font-bold text-stone-400 mb-1">{new Date(h.timestamp).toLocaleString()}</p>
                                <p className="text-xs text-stone-500 italic">"{h.note}"</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <>
                        {logs.map((log) => (
                          <div key={log.id} onClick={() => { setEditingLog(log); setEditNote(log.note); }} className="p-4 md:p-5 bg-white border border-stone-100 rounded-2xl shadow-sm group/log relative cursor-pointer hover:border-teal-500 transition-all mx-1 shrink-0">
                            <p className="text-[9px] font-black text-stone-400 uppercase tracking-widest mb-2">{new Date(log.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</p>
                            <p className="text-sm text-stone-700 leading-relaxed font-medium">{log.note}</p>
                            <button onClick={(e) => { e.stopPropagation(); deleteLog(log.id); }} className="absolute top-4 right-4 p-1 text-stone-200 hover:text-rose-500 opacity-0 group-hover/log:opacity-100 transition-all"><Plus className="rotate-45" size={16} /></button>
                          </div>
                        ))}
                        {logs.length === 0 && <div className="py-12 text-center text-stone-400 text-xs font-bold uppercase tracking-widest border-2 border-dashed border-stone-200 rounded-[2rem]">No Records</div>}
                      </>
                    )}
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      </div>

      {activeDetail && (
        <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-sm z-[110] flex items-center justify-center p-6 animate-in fade-in duration-200" onClick={() => setActiveDetail(null)}>
          <div className="bg-white rounded-[2.5rem] w-full max-w-md p-8 shadow-2xl animate-in zoom-in-95 duration-300" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-4 mb-8">
              <div className={`p-3 rounded-2xl ${activeDetail === 'completion' || activeDetail === 'strength' ? 'bg-teal-50 text-teal-600' : 'bg-amber-50 text-amber-600'}`}>
                {activeDetail === 'completion' ? <CheckCircle2 size={24} /> : activeDetail === 'strength' ? <Activity size={24} /> : <ShieldCheck size={24} />}
              </div>
              <h2 className="text-2xl font-black text-stone-900 capitalize tracking-tight">{activeDetail} Insights</h2>
            </div>
            <div className="space-y-6">
              {activeDetail === 'completion' && (
                <>
                  <div className="p-6 bg-stone-50 rounded-3xl border border-stone-100 flex flex-col items-center">
                    <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-4">Daily Progress</p>
                    <ProgressRing progress={progress} size={120} strokeWidth={10} />
                    <p className="text-sm text-stone-600 mt-4 font-medium text-center">You've applied <span className="text-teal-600 font-bold">{completedCount} of {routines.length}</span> products today.</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-white border border-stone-100 rounded-2xl shadow-sm text-center">
                      <p className="text-xl font-black text-stone-900">{morningSteps.filter(s => s.completed).length}/{morningSteps.length}</p>
                      <p className="text-[8px] font-black text-stone-400 uppercase tracking-widest">Morning</p>
                    </div>
                    <div className="p-4 bg-white border border-stone-100 rounded-2xl shadow-sm text-center">
                      <p className="text-xl font-black text-stone-900">{nightSteps.filter(s => s.completed).length}/{nightSteps.length}</p>
                      <p className="text-[8px] font-black text-stone-400 uppercase tracking-widest">Night</p>
                    </div>
                  </div>
                </>
              )}
              {activeDetail === 'strength' && (
                <div className="space-y-4">
                  <div className="p-5 bg-teal-600 rounded-3xl text-white">
                    <p className="text-[10px] font-black opacity-60 uppercase tracking-widest mb-1">Consistency Score</p>
                    <p className="text-3xl font-black mb-2">High (85%)</p>
                    <p className="text-xs font-medium opacity-80 leading-relaxed">Your consistency is in the top 10% of users. This is significantly boosting your skin barrier recovery.</p>
                  </div>
                  <div className="p-5 bg-stone-50 rounded-3xl border border-stone-100">
                    <h4 className="text-sm font-bold text-stone-900 mb-3">Recent Performance</h4>
                    <div className="flex gap-2 h-12 items-end">
                      {[60, 80, 40, 90, 100, 85, 85].map((h, i) => <div key={i} className="flex-1 bg-teal-200 rounded-t-sm" style={{ height: `${h}%` }}></div>)}
                    </div>
                    <div className="flex justify-between mt-2 px-1">
                      <span className="text-[8px] font-bold text-stone-400">MON</span>
                      <span className="text-[8px] font-bold text-stone-900">TODAY</span>
                    </div>
                  </div>
                </div>
              )}
              {activeDetail === 'bio' && (
                <div className="space-y-4">
                  <div className="p-5 bg-amber-50 rounded-3xl border border-amber-100">
                    <div className="flex items-center gap-2 text-amber-600 mb-2">
                      <Zap size={16} />
                      <span className="text-[10px] font-black uppercase tracking-widest">Active Synergy</span>
                    </div>
                    <p className="text-sm text-stone-800 font-bold mb-1">Protection Boost Active</p>
                    <p className="text-xs text-stone-600 leading-relaxed">Your combination of <span className="font-bold">Niacinamide</span> and <span className="font-bold">SPF 50</span> is providing 1.4x better blue-light protection.</p>
                  </div>
                  <div className="p-5 bg-stone-50 rounded-3xl border border-stone-100">
                    <div className="flex items-center gap-2 text-stone-400 mb-4">
                      <ShieldCheck size={16} />
                      <span className="text-[10px] font-black uppercase tracking-widest">Safety Checks</span>
                    </div>
                    <ul className="space-y-3">
                      {['No pH conflict between Serum and Cream', 'Wait timer (15m) for Retinol active', 'No photosensitizing ingredient detected'].map((check, i) => (
                        <li key={i} className="flex items-center gap-3 text-xs font-medium text-stone-600">
                          <div className="w-1.5 h-1.5 bg-teal-500 rounded-full"></div>
                          {check}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
            <button onClick={() => setActiveDetail(null)} className="mt-8 w-full py-4 bg-stone-100 text-stone-600 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-stone-200">Close Technical Report</button>
          </div>
        </div>
      )}

      {editingStep && (
        <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-6 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md p-8 shadow-2xl animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
            <h2 className="text-2xl font-black text-stone-900 mb-6 tracking-tight">Modify Step</h2>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest block mb-2">Product Name</label>
                <input type="text" defaultValue={editingStep.name} onChange={(e) => setEditingStep({ ...editingStep, name: e.target.value })} className="w-full p-4 bg-stone-50 border border-stone-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-teal-500 font-bold text-stone-800" />
              </div>
              <div>
                <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest block mb-2">Brand</label>
                <input type="text" defaultValue={editingStep.brand} onChange={(e) => setEditingStep({ ...editingStep, brand: e.target.value })} className="w-full p-4 bg-stone-50 border border-stone-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-teal-500 font-bold text-stone-800" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest block mb-2">Time</label>
                  <input type="time" defaultValue={formatTimeTo24h(editingStep.time)} onChange={(e) => setEditingStep({ ...editingStep, time: formatTimeTo12h(e.target.value) })} className="w-full p-4 bg-stone-50 border border-stone-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-teal-500 font-bold text-stone-800" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest block mb-2">Routine</label>
                  <select defaultValue={editingStep.type} onChange={(e) => setEditingStep({ ...editingStep, type: e.target.value as any })} className="w-full p-4 bg-stone-50 border border-stone-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-teal-500 font-bold text-stone-800">
                    <option value="morning">Morning</option>
                    <option value="night">Night</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest block mb-2">Frequency</label>
                <select defaultValue={editingStep.frequency} onChange={(e) => setEditingStep({ ...editingStep, frequency: e.target.value as any })} className="w-full p-4 bg-stone-50 border border-stone-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-teal-500 font-bold text-stone-800">
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="biweekly">Biweekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
              {(editingStep.frequency === 'weekly' || editingStep.frequency === 'biweekly') && (
                <div>
                  <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest block mb-2">Active Days</label>
                  <div className="flex justify-between gap-1">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => {
                      const isActive = editingStep.daysOfWeek?.includes(i);
                      return (
                        <button key={i} onClick={() => {
                          const current = editingStep.daysOfWeek || [];
                          const next = isActive ? current.filter(d => d !== i) : [...current, i];
                          setEditingStep({ ...editingStep, daysOfWeek: next });
                        }} className={`w-8 h-8 rounded-lg text-[10px] font-bold transition-all ${isActive ? 'bg-teal-600 text-white' : 'bg-stone-100 text-stone-400'}`}>{day}</button>
                      );
                    })}
                  </div>
                </div>
              )}
              {editingStep.frequency === 'monthly' && (
                <div>
                  <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest block mb-2">Day of Month</label>
                  <select defaultValue={editingStep.dayOfMonth || 1} onChange={(e) => setEditingStep({ ...editingStep, dayOfMonth: parseInt(e.target.value, 10) })} className="w-full p-4 bg-stone-50 border border-stone-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-teal-500 font-bold text-stone-800">
                    {Array.from({ length: 31 }, (_, i) => i + 1).map(day => <option key={day} value={day}>{day}</option>)}
                  </select>
                </div>
              )}
            </div>
            <div className="mt-10 flex gap-3">
              <button onClick={() => handleUpdateStep(editingStep.id, editingStep)} className="flex-1 py-4 bg-stone-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-teal-600 transition-colors shadow-xl text-center flex items-center justify-center">Save Changes</button>
              <button onClick={() => setEditingStep(null)} className="flex-1 py-4 bg-stone-100 text-stone-600 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-stone-200 transition-colors text-center flex items-center justify-center">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function RoutinePageWithSuspense() {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center">Loading...</div>}>
      <RoutinePage />
    </Suspense>
  );
}
