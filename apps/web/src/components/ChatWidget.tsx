// src/components/ChatWidget.tsx
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Droplets, Maximize2, MessageSquare, Calendar, Check, Edit2, Trash2 } from 'lucide-react';
import { useChat } from '@/context/ChatContext';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import ReactMarkdown from 'react-markdown';

const API_BASE = 'http://localhost:3001/api';

function LogEntry({ log, onUpdate }: { log: any, onUpdate?: () => void }) {
    const [isEditing, setIsEditing] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [note, setNote] = useState(log.note);
    const [isDeleted, setIsDeleted] = useState(false);

    const handleSave = async () => {
        try {
            await fetch(`${API_BASE}/logs/${log.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ note }),
            });
            setIsEditing(false);
            if (onUpdate) onUpdate();
            window.dispatchEvent(new CustomEvent('logsUpdated'));
        } catch (err) {
            console.error('Failed to update log:', err);
        }
    };

    const handleDelete = async () => {
        try {
            await fetch(`${API_BASE}/logs/${log.id}`, {
                method: 'DELETE',
            });
            setIsDeleted(true);
            if (onUpdate) onUpdate();
            window.dispatchEvent(new CustomEvent('logsUpdated'));
            window.dispatchEvent(new CustomEvent('routineUpdated'));
        } catch (err) {
            console.error('Failed to delete log:', err);
        }
    };

    if (isDeleted) {
        return (
            <div className="mt-3 p-3 bg-stone-50 border border-dashed border-stone-200 rounded-2xl text-center animate-in fade-in zoom-in duration-300">
                <span className="text-xs font-bold text-stone-400 uppercase tracking-widest italic">Log Entry Deleted</span>
            </div>
        );
    }

    return (
        <div className="mt-3 p-4 bg-white border border-stone-100 rounded-2xl shadow-sm w-full group/log relative overflow-hidden">
            {showDeleteConfirm ? (
                <div className="flex flex-col items-center justify-center py-2 animate-in slide-in-from-bottom-2 duration-200">
                    <p className="text-stone-900 font-bold text-xs mb-3">Delete this entry permanently?</p>
                    <div className="flex gap-2 w-full">
                        <button 
                            onClick={handleDelete}
                            className="flex-1 py-2 bg-rose-500 text-white text-[10px] font-black uppercase tracking-tighter rounded-xl hover:bg-rose-600 transition-colors"
                        >
                            Confirm
                        </button>
                        <button 
                            onClick={() => setShowDeleteConfirm(false)}
                            className="flex-1 py-2 bg-stone-100 text-stone-600 text-[10px] font-black uppercase tracking-tighter rounded-xl hover:bg-stone-200 transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            ) : (
                <>
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                            <Calendar size={12} />
                            {new Date(log.date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                        </div>
                        {!isEditing && (
                            <button 
                                onClick={() => setShowDeleteConfirm(true)}
                                className="opacity-0 group-hover/log:opacity-100 p-1 text-stone-300 hover:text-rose-500 transition-all"
                                title="Delete log"
                            >
                                <Trash2 size={14} />
                            </button>
                        )}
                    </div>
                    {isEditing ? (
                        <div className="space-y-2">
                            <textarea 
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                className="w-full p-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-teal-500 min-h-[80px]"
                            />
                            <button 
                                onClick={handleSave}
                                className="flex items-center gap-1 px-3 py-1 bg-teal-600 text-white text-xs font-bold rounded-lg hover:bg-teal-700 transition-colors"
                            >
                                <Check size={12} /> Save
                            </button>
                        </div>
                    ) : (
                        <div className="group relative">
                            <p className="text-stone-700 text-sm leading-relaxed pr-6">{log.note}</p>
                            <button 
                                onClick={() => setIsEditing(true)}
                                className="absolute top-0 right-0 p-1 text-stone-300 hover:text-teal-600 transition-colors"
                            >
                                <Edit2 size={14} />
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

export default function ChatWidget() {
    const { isOpen, toggleChat, messages, sendMessage, handleAction } = useChat();
    const [inputValue, setInputValue] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const pathname = usePathname();
    const router = useRouter();

    useEffect(() => {
        const handleOpen = () => toggleChat(); // Ensure we use the context's toggleChat
        const handleSendMessage = (e: any) => {
            if (e.detail) {
                if (!isOpen) toggleChat();
                sendMessage(e.detail);
            }
        };

        window.addEventListener('openChat', handleOpen);
        window.addEventListener('sendChatMessage', handleSendMessage);
        return () => {
            window.removeEventListener('openChat', handleOpen);
            window.removeEventListener('sendChatMessage', handleSendMessage);
        };
    }, [toggleChat, sendMessage, isOpen]);

    // Hide widget and prevent side panel on chat page
    if (pathname === '/chat') {
        if (isOpen) toggleChat(); // Ensure side panel is closed if navigating to /chat
        return null;
    }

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
                        <span className="font-bold text-stone-900 block leading-tight">AweDerma AI</span>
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
                                className={`p-3 rounded-2xl text-sm leading-relaxed ${msg.sender === 'user'
                                    ? 'bg-teal-600 text-white rounded-tr-none'
                                    : 'bg-stone-200 text-stone-800 rounded-tl-none'
                                    }`}
                            >
                                <ReactMarkdown 
                                    components={{
                                        p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
                                        strong: ({node, ...props}) => <strong className="font-bold text-stone-950" {...props} />,
                                        em: ({node, ...props}) => <em className="italic" {...props} />,
                                        ul: ({node, ...props}) => <ul className="list-disc ml-4 mb-2" {...props} />,
                                        li: ({node, ...props}) => <li className="mb-1" {...props} />,
                                        a: ({node, ...props}) => <a className="underline font-medium hover:text-teal-700 decoration-teal-500/50 underline-offset-2" {...props} />
                                    }}
                                >
                                    {msg.text || ''}
                                </ReactMarkdown>
                            </div>
                        </div>

                        {/* Inline Log Component */}
                        {msg.data && msg.data.id && (
                            <div className="ml-10 w-[85%]">
                                <LogEntry log={msg.data} />
                            </div>
                        )}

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
