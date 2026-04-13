'use client';

import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, CheckCircle2 } from 'lucide-react';
import { RoutineStep } from '@/lib/data';

const API_BASE = 'http://localhost:3001/api';

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [routines, setRoutines] = useState<RoutineStep[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [dayRoutines, setDayRoutines] = useState<RoutineStep[]>([]);

  const fetchDayRoutines = async (date: Date) => {
    try {
      const dateStr = date.toISOString().split('T')[0];
      const res = await fetch(`${API_BASE}/routines?date=${dateStr}`);
      const data = await res.json();
      setDayRoutines(data);
    } catch (err) {
      console.error('Failed to fetch routines for day:', err);
    }
  };

  useEffect(() => {
    fetchDayRoutines(selectedDate);
  }, [selectedDate]);

  const daysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const startDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const isToday = (day: number) => {
    const today = new Date();
    return today.getDate() === day && today.getMonth() === currentDate.getMonth() && today.getFullYear() === currentDate.getFullYear();
  };

  const isSelected = (day: number) => {
    return selectedDate.getDate() === day && selectedDate.getMonth() === currentDate.getMonth() && selectedDate.getFullYear() === currentDate.getFullYear();
  };

  const calendarDays = [];
  const totalDays = daysInMonth(currentDate);
  const startDay = startDayOfMonth(currentDate);

  // Padding for start of month
  for (let i = 0; i < startDay; i++) {
    calendarDays.push(<div key={`pad-${i}`} className="h-24 md:h-32 border border-stone-50 bg-stone-50/30"></div>);
  }

  for (let day = 1; day <= totalDays; day++) {
    calendarDays.push(
      <div 
        key={day} 
        onClick={() => setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day))}
        className={`h-24 md:h-32 border border-stone-50 p-2 transition-all cursor-pointer relative ${
          isSelected(day) ? 'bg-teal-50 ring-2 ring-inset ring-teal-500 z-10' : 'hover:bg-stone-50'
        }`}
      >
        <span className={`text-xs font-black ${
          isToday(day) ? 'bg-teal-600 text-white w-6 h-6 rounded-full flex items-center justify-center' : 'text-stone-400'
        }`}>
          {day}
        </span>
        {/* We could potentially fetch counts for every day here, but for now just show a dot if there are routines */}
        <div className="mt-2 flex flex-col gap-1">
           {/* Mock dots for visual representation of "scheduled" items */}
           {day % 3 === 0 && <div className="w-full h-1 bg-amber-200 rounded-full opacity-50"></div>}
           {day % 7 === 0 && <div className="w-full h-1 bg-indigo-200 rounded-full opacity-50"></div>}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFDFC] pb-24 pt-24 md:pt-32 px-4 md:px-6">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-black text-stone-900 tracking-tight mb-2">Routine Calendar</h1>
            <p className="text-stone-500 font-medium">Track and plan your occasional skincare rituals.</p>
          </div>
          
          <div className="flex items-center gap-4 bg-white p-2 rounded-2xl border border-stone-100 shadow-sm">
            <button onClick={prevMonth} className="p-2 hover:bg-stone-50 rounded-xl transition-colors">
              <ChevronLeft size={20} />
            </button>
            <span className="text-sm font-black uppercase tracking-widest text-stone-900 min-w-[140px] text-center">
              {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
            </span>
            <button onClick={nextMonth} className="p-2 hover:bg-stone-50 rounded-xl transition-colors">
              <ChevronRight size={20} />
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Calendar Grid */}
          <div className="lg:col-span-8 bg-white border border-stone-100 rounded-[2.5rem] overflow-hidden shadow-sm">
            <div className="grid grid-cols-7 border-b border-stone-100 bg-stone-50/50">
              {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => (
                <div key={d} className="py-4 text-center text-[10px] font-black text-stone-400 tracking-widest border-r border-stone-100 last:border-r-0">
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {calendarDays}
            </div>
          </div>

          {/* Selected Day Details */}
          <div className="lg:col-span-4 sticky top-32">
            <section className="bg-stone-900 rounded-[2.5rem] p-8 text-white shadow-xl shadow-stone-900/20">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2 bg-white/10 rounded-xl backdrop-blur-md text-teal-400">
                  <CalendarIcon size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-black tracking-tight">
                    {selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                  </h2>
                  <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Selected Schedule</p>
                </div>
              </div>

              <div className="space-y-4">
                {dayRoutines.map((step) => (
                  <div key={step.id} className="p-4 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-between group">
                    <div className="min-w-0">
                      <p className="text-[8px] font-black text-teal-400 uppercase tracking-widest mb-1">{step.time}</p>
                      <h3 className="font-bold text-sm truncate">{step.name}</h3>
                      <p className="text-[10px] font-medium text-stone-400 uppercase">{step.brand}</p>
                    </div>
                    <div className={`p-2 rounded-lg ${step.completed ? 'bg-teal-500/20 text-teal-400' : 'bg-white/5 text-stone-500'}`}>
                      <CheckCircle2 size={16} />
                    </div>
                  </div>
                ))}
                {dayRoutines.length === 0 && (
                  <div className="py-12 text-center border-2 border-dashed border-white/10 rounded-3xl">
                    <p className="text-stone-500 text-xs font-bold uppercase tracking-widest">Rest Day</p>
                  </div>
                )}
              </div>

              <button 
                onClick={() => window.location.href = '/routine'}
                className="mt-10 w-full py-4 bg-teal-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-teal-500 transition-colors shadow-lg shadow-teal-900/20"
              >
                Go to Today
              </button>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
