'use client';

import React from 'react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-4 px-6 text-center">
      <p className="text-xs text-slate-400">
        ByteFlow POS &copy; {new Date().getFullYear()} - Sistema Inteligente de Punto de Venta.
      </p>
    </footer>
  );
}