# ByteFlow POS — Frontend Web

Frontend del sistema inteligente de punto de venta (POS) **ByteFlow**. Panel administrativo y operativo construido con **Next.js (App Router) + TypeScript** que consume una API backend existente.

Permite a los administradores autenticarse, visualizar métricas financieras y de inventario en tiempo real, monitorear las colas de procesamiento de Redis (Bull Board) y consultar al asistente inteligente con motor RAG. Para operadores de caja (rol `CASHIER`) ofrece una vista simplificada con venta rápida (placeholder) y estado de caja.

## ✨ Funcionalidades

- 🔐 **Login con JWT** (access + refresh token) con persistencia de sesión en `localStorage` y protección de rutas por autenticación y roles (`ADMIN` / `CASHIER`).
- 📊 **Dashboard analítico para ADMIN**: KPIs de ventas, utilidad neta, ticket promedio y alertas de stock; top productos vendidos, rupturas de stock y métodos de pago del día (montos en COP).
- 🛒 **Vista de operador (CASHIER):** módulo de venta rápida (en desarrollo) y estado de caja.
- 📦 **Módulo de Productos:** catálogo de productos para todos los roles.
- 📋 **Módulo de Inventario:** gestión de stock para todos los roles.
- 🧾 **Módulo de Ventas:** historial de ventas para todos los roles.
- 👥 **Módulo de Usuarios:** tabla de usuarios con roles (solo ADMIN).
- 🎭 **Módulo de Roles y Permisos:** tabla con búsqueda y badges de permisos (solo ADMIN).
- 👤 **Módulo de Ver mi Perfil:** perfil con 2-columnas, avatar, permisos y estado de sesión.
- 🔔 **Módulo de Notificaciones:** lista paginada, marcar como leída, marcar todas, eliminar.
- 🔄 **Monitoreo de colas Redis (Bull Board):** panel embebido en un iframe autenticado, con botón de sincronización.
- 🤖 **Asistente IA con RAG:** burbuja de chat flotante para preguntas sobre stock y ventas.
- 📝 **Logs de Auditoría:** cards con colores dinámicos según acción (solo ADMIN).
- 🖥️ **Métricas del Sistema:** CPU, RAM, disco, red y OS (solo ADMIN).
- 🛡️ Cliente HTTP centralizado (Axios) con inyección automática del token JWT, refresh token automático, timeout de 10 s y deslogueo forzado ante `401`.
- 🔔 **Badge de notificaciones en el Navbar:** polling cada 30s, siempre muestra el conteo de no leídas.

## 🛠️ Stack

| Capa | Tecnología |
|---|---|
| Framework | Next.js 16 (App Router) + React 19 |
| Lenguaje | TypeScript 5 (strict) |
| Estilos | Tailwind CSS 4 (design tokens `--bf-*`) |
| HTTP | Axios (cliente centralizado con interceptores) |
| Íconos | lucide-react |
| Linting | ESLint 9 (flat config, `eslint-config-next`) |
| Fuentes | Geist / Geist Mono (`next/font`) |

## 🚀 Primeros pasos

Requisitos: Node.js compatible con Next.js 16.

Configura la URL de la API (opcional, por defecto `http://localhost:5842`):

```bash
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:5842
```

Instala dependencias y levanta el servidor de desarrollo:

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador. Verás la pantalla de **login** (la raíz `/`). Después de iniciar sesión serás redirigido a `/dashboard`.

### Scripts disponibles

```bash
npm run dev     # Servidor de desarrollo (Next.js)
npm run build   # Build de producción
npm run start   # Inicia el build de producción
npm run lint    # ESLint (flat config)
```

> ⚠️ **Nota importante:** este proyecto usa una versión de Next.js con breaking changes. Antes de escribir código, consulta las guías en `node_modules/next/dist/docs/` y atiende las reglas de `AGENTS.md`.

## 📁 Estructura del proyecto

```
app/
  layout.tsx                   → Root layout: <AuthProvider>, fuentes, metadata
  page.tsx                     → Login (client component)
  globals.css                  → Tailwind v4 + design tokens (--bf-*)
  dashboard/
    layout.tsx                 → Shell protegido: Sidebar + Navbar + Footer + Chat IA
    page.tsx                   → Dashboard según rol (ADMIN: analíticas; CASHIER: venta/caja)
    products/page.tsx          → Catálogo de productos (todos los roles)
    inventory/page.tsx         → Gestión de stock (todos los roles)
    sales/page.tsx             → Historial de ventas (todos los roles)
    notifications/page.tsx     → Lista de notificaciones (todos los roles)
    profile/page.tsx           → Perfil de usuario con 2-columnas (todos los roles)
    admin/
      users/page.tsx           → Gestión de usuarios (ADMIN)
      roles/page.tsx           → Roles y permisos con búsqueda (ADMIN)
      audit/page.tsx           → Logs de auditoría con cards (ADMIN)
      metrics/page.tsx         → Métricas del sistema (ADMIN)
      queues/page.tsx          → Bull Board (iframe autenticado)
components/
  auth/ProtectedRoute.tsx      → Guard de autenticación y roles
  navigation/                  → Sidebar, Navbar, Footer
  chat/ChatBubble.tsx          → Asistente IA flotante (RAG)
  audit/AuditLogCard.tsx       → Card reutilizable para logs (colores dinámicos)
context/AuthContext.tsx        → Estado global de sesión (login/logout/loading)
services/
  api.client.ts                → Instancia Axios + interceptores (JWT, 401, refresh)
  auth.service.ts              → loginSubmit / getProfile / logoutSubmit
  notification.service.ts      → getNotifications, getUnreadCount, markAsRead, markAllAsRead, deleteNotification
  ai.service.ts                → sendChatMessage (chat RAG)
types/
  auth.types.ts                → UserSession, LoginResponse, UserResponse
  dashboard.types.ts           → Interfaces de datos del dashboard
  navigation.types.ts          → AdminSidebarProps, NavbarProps
  chat.types.ts                → Message
  audit.types.ts               → AuditAction, AuditLogEntry, AuditLogsResponse, AuditFilters
  system.types.ts              → SystemReport, CpuInfo, MemoryInfo, DiskItem, NetworkInfo, OsInfo
  notification.types.ts        → NotificationItem, NotificationsResponse, UnreadCountResponse
lib/
  format.ts                    → formatCurrency (COP, es-CO)
proxy.ts                       → Middleware de rutas (simplificado: solo pasa-through)
next.config.ts                 → Configuración de seguridad, imágenes, headers
```

## 📄 Documentación

- **`PRD.md`** — Product Requirements Document: visión, requerimientos funcionales/no funcionales, historias de usuario (Gherkin), arquitectura real, KPIs, roadmap y criterios de aceptación.

## Aprende más

- [Next.js Documentation](https://nextjs.org/docs) — aprende sobre las features de Next.js
- [Learn Next.js](https://nextjs.org/learn) — tutorial interactivo
- [Next.js GitHub Repository](https://github.com/vercel/next.js)

## Despliegue en Vercel

La forma más fácil de desplegar una app Next.js es con la [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme).

Consulta la [documentación de despliegue de Next.js](https://nextjs.org/docs/app/building-your-application/deploying) para más detalles.