/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { sendChatMessage } from '@/services/ai.service';

interface Message {
  sender: 'user' | 'ai';
  text: string;
}

export default function AIChatBubble() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { sender: 'ai', text: '¡Hola! Soy el asistente inteligente de ByteFlow. ¿En qué puedo ayudarte hoy?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll al fondo al recibir nuevos mensajes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { sender: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await sendChatMessage(userMessage);
      setMessages((prev) => [...prev, { sender: 'ai', text: response.data.reply }]);
    } catch (error: any) {
      setMessages((prev) => [
        ...prev, 
        { sender: 'ai', text: '⚠️ Lo siento, no logré conectarme con el motor RAG. Por favor intenta de nuevo.' }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* 🚀 BOTÓN FLOTANTE (BURBUJA) */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex h-14 w-14 items-center justify-center rounded-full text-white shadow-xl transition-all hover:scale-105 active:scale-95"
          style={{ backgroundColor: '#00A3FF' }} // --bf-primary
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6 animate-pulse">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a.596.596 0 0 1-.733-.527a4.114 4.114 0 0 0 .81-1.815A8.239 8.239 0 0 1 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z" />
          </svg>
        </button>
      )}

      {/* 🎛️ VENTANA EMERGENTE DE CHAT */}
      {isOpen && (
        <div 
          className="flex h-[450px] w-[360px] flex-col rounded-2xl border border-slate-200 shadow-2xl animate-in slide-in-from-bottom-5 duration-200"
          style={{ backgroundColor: '#FFFFFF' }} // --bf-card
        >
          {/* Cabecera del Chat */}
          <div 
            className="flex items-center justify-between px-4 py-3 rounded-t-2xl text-white shadow-sm"
            style={{ backgroundImage: 'linear-gradient(135deg, #00A3FF, #00D2FF)' }} // --bf-primary a --bf-primary-light
          >
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold tracking-tight">ByteFlow IA 🤖</span>
              <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">RAG</span>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white text-sm font-bold transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Cuerpo del Chat (Contenedor de Mensajes) */}
          <div 
            className="flex-1 overflow-y-auto p-4 space-y-3"
            style={{ backgroundColor: '#F8FAFC' }} // --bf-bg
          >
            {messages.map((msg, index) => (
              <div 
                key={index} 
                className={`flex w-full ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div 
                  className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm shadow-sm leading-relaxed ${msg.sender === 'user' ? 'rounded-br-none text-white' : 'rounded-bl-none'}`}
                  style={{ 
                    backgroundColor: msg.sender === 'user' ? '#00A3FF' : '#FFFFFF',
                    color: msg.sender === 'user' ? '#FFFFFF' : '#0F172A' 
                  }}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {/* Spinner de Carga de IA */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-none bg-white px-4 py-2.5 shadow-sm border border-slate-100 flex items-center gap-1.5">
                  <div className="h-2 w-2 animate-bounce rounded-full bg-[#00A3FF] [animation-delay:-0.3s]" />
                  <div className="h-2 w-2 animate-bounce rounded-full bg-[#00A3FF] [animation-delay:-0.15s]" />
                  <div className="h-2 w-2 animate-bounce rounded-full bg-[#00A3FF]" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Formulario de Entrada */}
          <form 
            onSubmit={handleSendMessage}
            className="p-3 border-t border-slate-100 flex gap-2 items-center"
            style={{ backgroundColor: '#FFFFFF' }} // --bf-card
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
              placeholder="Pregunta sobre stock, ventas..."
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#0F172A] placeholder-slate-400 focus:border-[#00A3FF] focus:outline-none focus:ring-1 focus:ring-[#00A3FF] disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="rounded-xl px-3.5 py-2 text-sm font-bold text-white transition-all shadow-sm active:scale-95 disabled:opacity-40"
              style={{ backgroundColor: '#FF7A00' }} // --bf-accent
            >
              Enviar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}