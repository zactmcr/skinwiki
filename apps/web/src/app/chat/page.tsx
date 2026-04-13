// src/app/chat/page.tsx
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Send, Droplets, ArrowLeft, RotateCcw } from 'lucide-react';
import { useChat } from '@/context/ChatContext';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function ChatPage() {
    const { messages, sendMessage, handleAction, resetChat } = useChat();
    const [inputValue, setInputValue] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const router = useRouter();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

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
        <div className="min-h-screen bg-stone-50 pt-20 pb-10 px-4">
            <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl border border-stone-200 overflow-hidden h-[80vh] flex flex-col">
                {/* Header */}
                <div className="bg-teal-600 p-6 flex items-center justify-between text-white shrink-0">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => router.back()}
                            className="p-2 hover:bg-white/20 rounded-full transition-colors"
                        >
                            <ArrowLeft size={24} />
                        </button>
                        <div className="p-2 bg-white/20 rounded-xl">
                            <Droplets size={24} strokeWidth={2.5} className="text-white" />
                        </div>
                        <div>
                            <h1 className="font-bold text-2xl">AweDerma Assistant</h1>
                            <p className="text-teal-100 text-sm">Always here to help with your skincare journey</p>
                        </div>
                    </div>
                    <button
                        onClick={() => resetChat()}
                        className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl transition-all border border-white/20 font-medium text-sm"
                        title="Start New Chat"
                    >
                        <RotateCcw size={18} />
                        <span className="hidden sm:inline">New Chat</span>
                    </button>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-stone-50/50">
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                        >
                            <div className="flex items-start gap-3 max-w-[80%]">
                                {msg.sender === 'bot' && (
                                    <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center shrink-0 mt-1 shadow-sm">
                                        <Droplets size={18} className="text-teal-600" />
                                    </div>
                                )}

                                <div
                                    className={`p-4 rounded-2xl text-base leading-relaxed whitespace-pre-wrap shadow-sm ${msg.sender === 'user'
                                            ? 'bg-teal-600 text-white rounded-tr-none'
                                            : 'bg-white text-stone-800 rounded-tl-none border border-stone-100'
                                        }`}
                                >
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
                                <div className="flex flex-wrap gap-2 mt-3 ml-14">
                                    {msg.actions.map((action, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => handleAction(action)}
                                            className="px-4 py-2 bg-white border border-teal-600 text-teal-600 text-sm font-semibold rounded-full hover:bg-teal-50 transition-colors shadow-sm hover:shadow-md"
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
                <div className="p-6 bg-white border-t border-stone-100 shrink-0">
                    <form
                        onSubmit={handleSend}
                        className="flex items-center gap-4 bg-stone-100 rounded-full px-6 py-3 border border-stone-200 focus-within:border-teal-500 focus-within:ring-1 focus-within:ring-teal-500 transition-all shadow-inner"
                    >
                        <input
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Type a message..."
                            className="flex-1 bg-transparent border-none outline-none text-base text-stone-800 placeholder:text-stone-400"
                        />
                        <button
                            type="submit"
                            disabled={!inputValue.trim()}
                            className="p-2 text-teal-600 hover:bg-teal-100 rounded-full transition-colors disabled:opacity-50 disabled:hover:bg-transparent"
                        >
                            <Send size={24} />
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
