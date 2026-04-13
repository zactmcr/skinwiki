// src/components/Navbar.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { Droplets, User, MessageCircle, Search, Calendar, BarChart3, Calendar as CalendarIcon, BookOpen } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useChat } from '@/context/ChatContext';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const { user } = useAuth();
  const { toggleChat, isOpen } = useChat();
  const pathname = usePathname();

  const isChatPage = pathname === '/chat';

  const navLinks = [
    { name: 'Search', href: '/', icon: Search },
    { name: 'Routine', href: '/routine', icon: Calendar },
    { name: 'Journal', href: '/routine?view=journal', icon: BookOpen },
    { name: 'Analysis', href: '/analysis', icon: BarChart3 },
  ];

  return (
    <>
      {/* Top Navbar - Simplified for App Feel */}
      <nav className={`fixed top-0 left-0 ${isOpen ? 'lg:right-[400px] right-0' : 'right-0'} bg-white/80 backdrop-blur-md z-[100] border-b border-stone-100 transition-all duration-300`}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="p-1.5 bg-teal-100 rounded-lg text-teal-600 group-hover:bg-teal-600 group-hover:text-white transition-colors">
              <Droplets size={20} strokeWidth={2.5} />
            </div>
            <span className="text-xl font-bold tracking-tight text-stone-900">
              Awe<span className="text-teal-600">Derma</span>
            </span>
          </Link>

          {/* Desktop Right Side */}
          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-6 text-sm font-medium text-stone-500 mr-4">
              {navLinks.map((link) => (
                <Link 
                  key={link.href}
                  href={link.href} 
                  className={`transition-colors ${pathname === link.href ? 'text-teal-600 font-bold' : 'hover:text-teal-600'}`}
                >
                  {link.name}
                </Link>
              ))}
            </div>

            {!isChatPage && (
              <button
                onClick={toggleChat}
                className="flex items-center gap-2 px-4 py-1.5 bg-teal-50 text-teal-700 text-sm font-bold rounded-full hover:bg-teal-100 transition-colors border border-teal-200"
              >
                <MessageCircle size={18} />
                <span>Chat</span>
              </button>
            )}

            {user && (
              <Link
                href="/profile"
                className="flex items-center gap-2 pl-1 pr-4 py-1 bg-stone-100 hover:bg-teal-50 border border-stone-200 hover:border-teal-200 rounded-full transition-all group"
              >
                <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm text-stone-400 group-hover:text-teal-600">
                  <User size={14} strokeWidth={2.5} />
                </div>
                <span className="text-sm font-bold text-stone-700 group-hover:text-teal-800">
                  {user.name.split(' ')[0]}
                </span>
              </Link>
            )}
          </div>

          {/* Mobile Right Side - Just Chat */}
          <div className="flex md:hidden items-center gap-2">
            {!isChatPage && (
              <button
                onClick={toggleChat}
                className="p-2 text-teal-600 bg-teal-50 rounded-xl active:scale-95 transition-transform"
              >
                <MessageCircle size={22} />
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Bottom Tab Bar - Mobile Only */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-stone-100 z-[100] pb-safe">
        <div className="flex items-center justify-around h-16">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex flex-col items-center gap-1 transition-all ${
                  isActive ? 'text-teal-600' : 'text-stone-400'
                }`}
              >
                <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-bold uppercase tracking-tighter">{link.name}</span>
              </Link>
            );
          })}
          <Link
            href="/profile"
            className={`flex flex-col items-center gap-1 transition-all ${
              pathname === '/profile' ? 'text-teal-600' : 'text-stone-400'
            }`}
          >
            <User size={20} strokeWidth={pathname === '/profile' ? 2.5 : 2} />
            <span className="text-[10px] font-bold uppercase tracking-tighter">Profile</span>
          </Link>
        </div>
      </div>
    </>
  );
}
