// src/components/Navbar.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { Droplets, User, MessageCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useChat } from '@/context/ChatContext';

export default function Navbar() {
  const { user } = useAuth();
  const { toggleChat, isOpen } = useChat();

  return (
    <nav className={`fixed top-0 left-0 ${isOpen ? 'lg:right-[400px] right-0' : 'right-0'} bg-white/80 backdrop-blur-md z-40 border-b border-stone-100 transition-all duration-300`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="p-1.5 bg-teal-100 rounded-lg text-teal-600 group-hover:bg-teal-600 group-hover:text-white transition-colors">
            <Droplets size={20} strokeWidth={2.5} />
          </div>
          <span className="text-xl font-bold tracking-tight text-stone-900">
            Skin<span className="text-teal-600">Wiki</span>
          </span>
        </Link>

        {/* Right Side Actions */}
        <div className="flex items-center gap-6">
          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-500">
            <Link href="/" className="hover:text-teal-600 transition-colors">Search</Link>
            <Link href="/routine" className="hover:text-teal-600 transition-colors">Routine</Link>
            <Link href="/analysis" className="hover:text-teal-600 transition-colors">Analysis</Link>
          </div>

          <button
            onClick={toggleChat}
            className="flex items-center gap-2 px-4 py-1.5 bg-teal-50 text-teal-700 text-sm font-bold rounded-full hover:bg-teal-100 transition-colors border border-teal-200"
          >
            <MessageCircle size={18} />
            <span>Chat</span>
          </button>

          {/* Auth Button */}
          {user ? (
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
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-2 px-5 py-2 bg-stone-900 text-white text-sm font-bold rounded-full hover:bg-teal-600 transition-colors shadow-sm hover:shadow-md"
            >
              <span>Log In</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}