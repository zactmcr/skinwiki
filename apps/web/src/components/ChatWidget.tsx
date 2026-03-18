// src/components/ChatWidget.tsx
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { X, Minus, Send, Droplets, Maximize2 } from 'lucide-react';
import { useChat, Message, MessageAction } from '@/context/ChatContext';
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

    if (!isOpen) return null;

    return (
        <div className="fixed bottom-6 right-6 w-[380px] h-[600px] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden z-50 border border-stone-200 animate-in slide-in-from-bottom-4 fade-in duration-300">
            {/* Header */}
            <div className="bg-teal-600 p-4 flex items-center justify-between text-white shrink-0">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-white/20 rounded-lg">
                        <Droplets size={18} strokeWidth={2.5} className="text-white" />
                    </div>
                    <span className="font-bold text-lg">SkinWiki Assistant</span>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => {
                            toggleChat();
                            router.push('/chat');
                        }}
                        className="p-1 hover:bg-white/20 rounded-full transition-colors"
                        aria-label="Expand chat"
                    >
                        <Maximize2 size={18} />
                    </button>
                    <button
                        onClick={toggleChat}
                        className="p-1 hover:bg-white/20 rounded-full transition-colors"
                        aria-label="Minimize chat"
                    >
                        <Minus size={18} />
                    </button>
                    <button
                        onClick={toggleChat}
                        className="p-1 hover:bg-white/20 rounded-full transition-colors"
                        aria-label="Close chat"
                    >
                        <X size={18} />
                    </button>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stone-50">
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
                                {msg.text.split(/(\[.*?\]\(.*?\))/g).map((part, i) => {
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
