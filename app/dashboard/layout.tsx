// app/dashboard/layout.tsx
'use client';

import React, { useState } from 'react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';

// Importamos nuestros nuevos componentes limpios
import Sidebar from '@/components/navigation/Sidebar';
import Navbar from '@/components/navigation/Navbar';
import Footer from '@/components/navigation/Footer';
import AIChatBubble from '@/components/chat/ChatBubble';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <ProtectedRoute>
      <div className="flex h-screen w-screen overflow-hidden bg-[#F8FAFC] font-sans text-slate-800">
        
        {/* 🏢 SIDEBAR MODULAR */}
        <Sidebar 
          isOpen={isSidebarOpen} 
          setIsOpen={setIsSidebarOpen} 
          user={user} 
        />

        {/* 💻 CONTENEDOR PRINCIPAL */}
        <div className="flex flex-1 flex-col overflow-hidden">
          
          {/* 🧭 NAVBAR MODULAR */}
          <Navbar 
            toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} 
            user={user} 
            onLogout={logout} 
          />

          {/* 📉 ÁREA DE CONTENIDO DINÁMICO */}
          <main className="flex-1 overflow-y-auto p-6 bg-[#F8FAFC]">
            {children}
          </main>

          {/* 📋 FOOTER MODULAR */}
          <Footer />
        </div>
        {/* 🤖 BURBUJA DE ASISTENTE IA GLOBAL */}
        <AIChatBubble />
      </div>
    </ProtectedRoute>
  );
}