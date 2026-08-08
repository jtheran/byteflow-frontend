import Link from 'next/link';

/**
 * Página 404 personalizada para ByteFlow POS.
 * Se muestra cuando el usuario navega a una ruta que no existe.
 * Es un Server Component (no requiere 'use client').
 */
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 font-sans">
      {/* Card principal */}
      <div className="w-full max-w-md space-y-8 text-center">

        {/* Logo ByteFlow POS */}
        <div className="flex items-center justify-center gap-2.5 select-none">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#00A3FF] to-[#00D2FF] shadow-lg shadow-[#00A3FF]/25">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
              stroke="white"
              className="h-6 w-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 3.75 9.375v-4.5ZM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 0 1-1.125-1.125v-4.5ZM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 13.5 9.375v-4.5Z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16.5 13.5v.75m0 0v.75m0-.75H15m1.5 0H18m-.75 3.75h.008v.008h-.008v-.008Zm.75-3h.008v.008H18V14.25Zm-2.25 0h.008v.008h-.008v-.008Zm-.75 1.5h.008v.008H15v-.008Zm1.5 0h.008v.008h-.008v-.008Zm1.5 0h.008v.008H18v-.008Zm-3 1.5h.008v.008h-.008v-.008Zm1.5 0h.008v.008h-.008v-.008Z"
              />
            </svg>
          </div>
          <span className="text-3xl font-extrabold tracking-tight text-[#0F172A]">
            Byte<span className="text-[#00A3FF]">Flow</span>
            <span className="ml-1.5 text-xs font-bold uppercase tracking-widest text-[#FF7A00] bg-[#FF7A00]/10 px-2 py-0.5 rounded">
              POS
            </span>
          </span>
        </div>

        {/* Número 404 grande con gradiente */}
        <div className="relative">
          <h1 className="text-[10rem] font-extrabold leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-[#00A3FF] to-[#00D2FF] select-none">
            404
          </h1>
          {/* Línea decorativa */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 h-1 w-24 rounded-full bg-gradient-to-r from-[#00A3FF] to-[#FF7A00]" />
        </div>

        {/* Mensaje */}
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-[#0F172A]">
            Página no encontrada
          </h2>
          <p className="text-sm text-slate-500 leading-relaxed max-w-xs mx-auto">
            La ruta que intentas visitar no existe o fue movida.
            Verifica la URL o regresa al panel principal.
          </p>
        </div>

        {/* Botones de acción */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-xl bg-[#00A3FF] px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#00A3FF]/20 transition-all hover:bg-[#00D2FF] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A3FF]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="mr-2 h-4 w-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
            </svg>
            Ir al Dashboard
          </Link>

          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="mr-2 h-4 w-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
            </svg>
            Volver al Login
          </Link>
        </div>

        {/* Footer */}
        <p className="text-xs text-slate-400 pt-4">
          ByteFlow POS &copy; {new Date().getFullYear()} - Sistema Inteligente de Punto de Venta
        </p>
      </div>
    </div>
  );
}
