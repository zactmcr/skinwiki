// src/context/ChatContext.tsx
'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

const API_BASE = 'http://localhost:3001/api';

export interface MessageAction {
  label: string;
  action: string; // 'navigate' | 'reply' | 'refresh'
  value: string; // url, reply text, or unused for refresh
}

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  actions?: MessageAction[];
  timestamp: number;
  data?: any; // New property for structured data (like logs)
}

interface ChatContextType {
  isOpen: boolean;
  toggleChat: () => void;
  messages: Message[];
  sendMessage: (text: string) => void;
  handleAction: (action: MessageAction) => void;
  resetChat: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

const WELCOME_MESSAGE: Message = {
  id: 'welcome',
  text: "Hi there! I'm your AweDerma assistant. How can I help you today?",
  sender: 'bot',
  timestamp: Date.now(),
  actions: [
    { label: 'Routine', action: 'reply', value: 'Go to my routine' },
    { label: 'Analysis', action: 'reply', value: 'I want a skin analysis' },
    { label: 'Profile', action: 'reply', value: 'Show my profile' },
  ],
};

export function ChatProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const router = useRouter();

  const toggleChat = () => setIsOpen((prev) => !prev);

  const resetChat = () => {
    setMessages([WELCOME_MESSAGE]);
  };

  const addBotMessage = (text: string, actions?: MessageAction[], data?: any) => {
    const botMsg: Message = {
      id: Date.now().toString(),
      text,
      sender: 'bot',
      timestamp: Date.now(),
      actions,
      data,
    };
    setMessages((prev) => [...prev, botMsg]);
  };

  const sendMessage = async (text: string) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      text,
      sender: 'user',
      timestamp: Date.now(),
    };

    // 1. Add user message to state
    setMessages((prev) => [...prev, userMsg]);
    
    // 2. Format history for Gemini based on current messages (before the new one is added to the state array)
    // We can use the current 'messages' state directly or calculate from 'prev' in a separate way.
    // However, since we just added 'userMsg', we should include it in the history if the API expects it,
    // but the original code was using 'prev' (the history BEFORE the new message).
    // Let's stick to the logic of sending history UP TO the new message.
    
    let formattedHistory: { role: string; parts: { text: string }[] }[] = [];
    const firstUserIndex = messages.findIndex(m => m.sender === 'user');
    
    if (firstUserIndex !== -1) {
      formattedHistory = messages.slice(firstUserIndex).map(m => ({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));
    }
    
    // 3. Fire off request outside of state update
    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          text,
          history: formattedHistory
        }),
      });
      
      const data = await res.json();
      addBotMessage(data.text, data.actions, data.data);

      // Auto-execute actions if the AI suggested them
      if (data.actions && data.actions.length > 0) {
        data.actions.forEach((action: MessageAction) => {
          // We use a small timeout to let the UI update first and ensure 
          // multiple actions (like refresh AND navigate) don't conflict
          setTimeout(() => {
            handleAction(action);
          }, 100);
        });
      }
    } catch (err) {
      console.error('Chat API Error:', err);
      addBotMessage("I'm having a hard time connecting right now. Please check if the API is running.");
    }
  };

  const handleAction = (action: MessageAction) => {
    if (action.action === 'navigate') {
      router.push(action.value);
    } else if (action.action === 'reply') {
      sendMessage(action.value);
    } else if (action.action === 'refresh') {
      if (action.value === 'logsUpdated') {
        window.dispatchEvent(new CustomEvent('logsUpdated'));
      } else {
        window.dispatchEvent(new CustomEvent('routineUpdated'));
      }
    }
  };

  return (
    <ChatContext.Provider value={{ isOpen, toggleChat, messages, sendMessage, handleAction, resetChat }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}
