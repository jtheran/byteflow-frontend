import { NextResponse } from 'next/server';

/**
 * Proxy de protección de rutas para ByteFlow POS.
 *
 * 🔄 Next.js 16: middleware.ts fue renombrado a proxy.ts.
 *
 * NOTA: La protección de rutas se maneja en el cliente vía
 * ProtectedRoute (que usa localStorage para el token).
 * Este proxy NO redirige basándose en cookies porque el backend
 * (localhost:5842) y el frontend (localhost:51278) están en
 * dominios/puertos diferentes — la cookie httpOnly del backend
 * no es visible al middleware del frontend.
 *
 * El proxy se mantiene como punto de extensión futuro
 * (headers, rewrites, rate limiting, etc.).
 */

export function proxy() {
  // Por ahora, solo dejamos pasar todas las requests.
  // La autenticación se gestiona en el cliente:
  // - AuthContext lee localStorage para restaurar sesión
  // - ProtectedRoute verifica user + role antes de renderizar
  // - apiClient interceptor maneja 401 → refresh → logout
  return NextResponse.next();
}

export const config = {
  matcher: [
    // Excluir archivos estáticos, API y recursos de Next.js
    '/((?!_next/static|_next/image|favicon.ico|api/).*)',
  ],
};
