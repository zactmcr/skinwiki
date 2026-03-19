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
  text: "Hi there! I'm your SkinWiki assistant. How can I help you today?",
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

  const addBotMessage = (text: string, actions?: MessageAction[]) => {
    const botMsg: Message = {
      id: Date.now().toString(),
      text,
      sender: 'bot',
      timestamp: Date.now(),
      actions,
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

    setMessages((prev) => {
      const updatedMessages = [...prev, userMsg];
      
      // Format history for Gemini: must start with 'user', must not include the current message
      let formattedHistory = [];
      const firstUserIndex = prev.findIndex(m => m.sender === 'user');
      
      if (firstUserIndex !== -1) {
        // Keep only messages from the first user message onwards
        formattedHistory = prev.slice(firstUserIndex).map(m => ({
          role: m.sender === 'user' ? 'user' : 'model',
          parts: [{ text: m.text }]
        }));
      }
      
      // Fire off request using the properly formatted history
      fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          text,
          history: formattedHistory
        }),
      })
      .then(res => res.json())
      .then(data => {
        addBotMessage(data.text, data.actions);

        // Auto-execute actions if the AI suggested them
        if (data.actions) {
            const navAction = data.actions.find((a: any) => a.action === 'navigate');
            if (navAction) {
                setTimeout(() => router.push(navAction.value), 1500);
            }

            const refreshAction = data.actions.find((a: any) => a.action === 'refresh');
            if (refreshAction) {
                // Dispatch a custom event so the current page can re-fetch data without a hard reload
                setTimeout(() => {
                  window.dispatchEvent(new CustomEvent('routineUpdated'));
                }, 500);
            }
        }
      })
      .catch(err => {
        console.error('Chat API Error:', err);
        addBotMessage("I'm having a hard time connecting right now. Please check if the API is running.");
      });

      return updatedMessages;
    });
  };

  const handleAction = (action: MessageAction) => {
    if (action.action === 'navigate') {
      router.push(action.value);
    } else if (action.action === 'reply') {
      sendMessage(action.value);
    } else if (action.action === 'refresh') {
      window.dispatchEvent(new CustomEvent('routineUpdated'));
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
