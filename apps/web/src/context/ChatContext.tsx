// src/context/ChatContext.tsx
'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

export interface MessageAction {
  label: string;
  action: string; // 'navigate' | 'reply'
  value: string; // url or reply text
}

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  actions?: MessageAction[];
  timestamp: number;
}

interface ChatContextType {
  isOpen: boolean;
  toggleChat: () => void;
  messages: Message[];
  sendMessage: (text: string) => void;
  handleAction: (action: MessageAction) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      text: "Hi there! I'm your SkinWiki assistant. How can I help you today?",
      sender: 'bot',
      timestamp: Date.now(),
      actions: [
        { label: 'Build Routine', action: 'reply', value: 'I need a routine for eczema.' },
        { label: 'See Products', action: 'navigate', value: '/products' }, // Placeholder route
      ],
    },
  ]);
  const router = useRouter();

  const toggleChat = () => setIsOpen((prev) => !prev);

  const sendMessage = (text: string) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      text,
      sender: 'user',
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);

    // Mock response logic
    setTimeout(() => {
      let botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: "I'm not sure about that yet, but I'm learning!",
        sender: 'bot',
        timestamp: Date.now(),
      };

      if (text.toLowerCase().includes('eczema')) {
        botResponse = {
          id: (Date.now() + 1).toString(),
          text: "Certainly! Here are some top ingredient recommendations and products for eczema:\n\n[Link to Oats](/ingredients/oats)\n\n[Link to Ceramides](/ingredients/ceramides)\n\nWould you like to build a full routine or see product options?",
          sender: 'bot',
          timestamp: Date.now(),
          actions: [
            { label: 'Build Routine', action: 'reply', value: 'Build a routine' },
            { label: 'See Products', action: 'navigate', value: '/products?condition=eczema' },
            { label: 'Learn More', action: 'navigate', value: '/conditions/eczema' },
          ],
        };
      } else if (text.toLowerCase().includes('acne')) {
         botResponse = {
          id: (Date.now() + 1).toString(),
          text: "For acne, ingredients like Salicylic Acid and Benzoyl Peroxide are often recommended. \n\n[Link to Salicylic Acid](/ingredients/salicylic-acid)\n\nDo you have dry or oily skin?",
          sender: 'bot',
          timestamp: Date.now(),
          actions: [
            { label: 'Dry Skin', action: 'reply', value: 'I have dry skin' },
            { label: 'Oily Skin', action: 'reply', value: 'I have oily skin' },
          ],
        };
      }

      setMessages((prev) => [...prev, botResponse]);
    }, 1000);
  };

  const handleAction = (action: MessageAction) => {
    if (action.action === 'navigate') {
      router.push(action.value);
      // Optional: Close chat on navigation or keep it open? 
      // Keeping it open seems better for "assistant" feel, but maybe minimize on mobile.
    } else if (action.action === 'reply') {
      sendMessage(action.value);
    }
  };

  return (
    <ChatContext.Provider value={{ isOpen, toggleChat, messages, sendMessage, handleAction }}>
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
