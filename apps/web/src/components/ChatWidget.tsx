// src/components/ChatWidget.tsx
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Droplets, Maximize2 } from 'lucide-react';
import { useChat } from '@/context/ChatContext';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export default function ChatWidget() {
    const { isOpen, toggleChat, messages, sendMessage, handleAction } = useChat();
    const [inputValue, setInputValue] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const pathname = usePathname();
    const router = useRouter();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [messages, isOpen]);

    // Hide widget on chat page
    if (pathname === '/chat') return null;

    const handleSend = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!inputValue.trim()) return;
        sendMessage(inputValue);
        setInputValue('');
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div 
            className={`fixed right-0 top-0 bottom-0 w-full lg:w-[400px] bg-white shadow-[-20px_0_40px_-15px_rgba(0,0,0,0.05)] flex flex-col z-[60] border-l border-stone-200 transition-transform duration-300 ease-in-out ${
                isOpen ? 'translate-x-0' : 'translate-x-full'
            }`}
        >
            {/* Header */}
            <div className="bg-white border-b border-stone-100 p-4 flex items-center justify-between shrink-0 h-16">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-teal-50 rounded-xl">
                        <Droplets size={20} strokeWidth={2.5} className="text-teal-600" />
                    </div>
                    <div>
                        <span className="font-bold text-stone-900 block leading-tight">SkinWiki AI</span>
                        <span className="text-xs text-stone-500 font-medium">Always here to help</span>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => {
                            toggleChat();
                            router.push('/chat');
                        }}
                        className="p-2 text-stone-400 hover:text-teal-600 hover:bg-teal-50 rounded-xl transition-colors hidden md:block"
                        aria-label="Full screen chat"
                    >
                        <Maximize2 size={18} />
                    </button>
                    <button
                        onClick={toggleChat}
                        className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-xl transition-colors"
                        aria-label="Close chat"
                    >
                        <X size={18} />
                    </button>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-stone-50/50">
                {messages.map((msg) => (
                    <div
                        key={msg.id}
                        className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                    >
                        <div className="flex items-start gap-2 max-w-[85%]">
                            {msg.sender === 'bot' && (
                                <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center shrink-0 mt-1">
                                    <Droplets size={14} className="text-teal-600" />
                                </div>
                            )}

                            <div
                                className={`p-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${msg.sender === 'user'
                                    ? 'bg-teal-600 text-white rounded-tr-none'
                                    : 'bg-stone-200 text-stone-800 rounded-tl-none'
                                    }`}
                            >
                                {/* Basic parsing for links in format [Link Text](url) */}
                                {(msg.text || '').split(/(\[.*?\]\(.*?\))/g).map((part, i) => {
                                    const match = part.match(/\[(.*?)\]\((.*?)\)/);
                                    if (match) {
                                        return (
                                            <Link
                                                key={i}
                                                href={match[2]}
                                                className="underline font-medium hover:text-teal-700 decoration-teal-500/50 underline-offset-2"
                                            >
                                                {match[1]}
                                            </Link>
                                        );
                                    }
                                    return part;
                                })}
                            </div>
                        </div>

                        {/* Actions */}
                        {msg.actions && msg.actions.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2 ml-10">
                                {msg.actions.map((action, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => handleAction(action)}
                                        className="px-3 py-1.5 bg-white border border-teal-600 text-teal-600 text-xs font-semibold rounded-full hover:bg-teal-50 transition-colors shadow-sm"
                                    >
                                        {action.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-stone-100 shrink-0">
                <form
                    onSubmit={handleSend}
                    className="flex items-center gap-2 bg-stone-100 rounded-full px-4 py-2 border border-stone-200 focus-within:border-teal-500 focus-within:ring-1 focus-within:ring-teal-500 transition-all"
                >
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Type a message..."
                        className="flex-1 bg-transparent border-none outline-none text-sm text-stone-800 placeholder:text-stone-400"
                    />
                    <button
                        type="submit"
                        disabled={!inputValue.trim()}
                        className="p-1.5 text-teal-600 hover:bg-teal-100 rounded-full transition-colors disabled:opacity-50 disabled:hover:bg-transparent"
                    >
                        <Send size={18} />
                    </button>
                </form>
            </div>
        </div>
    );
}
