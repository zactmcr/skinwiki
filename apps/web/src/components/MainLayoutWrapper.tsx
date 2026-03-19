'use client';

import React from 'react';
import { useChat } from '@/context/ChatContext';

export default function MainLayoutWrapper({ children }: { children: React.ReactNode }) {
  const { isOpen } = useChat();

  return (
    <div className={`transition-all duration-300 min-h-screen flex flex-col ${isOpen ? 'lg:pr-[400px]' : ''}`}>
      {children}
    </div>
  );
}