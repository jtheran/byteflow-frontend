# PRD — ByteFlow POS (Frontend Web)

**Nombre del producto:** ByteFlow POS
**Tipo de documento:** Product Requirements Document (PRD)
**Versión:** 1.0
**Fecha:** 2026-08-08
**Estado:** En desarrollo (v0.1.0)
**Base del documento:** Análisis del código fuente real (`app/`, `components/`, `context/`, `services/`, `types/`, `package.json`). Nada de lo descrito aquí inventa funcionalidades inexistentes.

---

## 1. Resumen del producto

**ByteFlow POS** es el frontend web del sistema inteligente de punto de venta (POS) "ByteFlow". Es una aplicación de panel administrativo y operativo construida con Next.js (App Router) y TypeScript, que consume una API backend existente (no incluida en este repositorio).

La aplicación permite a los administradores autenticarse, visualizar métricas financieras y de inventario en tiempo real, monitorear las colas de procesamiento de Redis (Bull Board) y consultar al asistente inteligente con motor RAG. Para operadores de caja (rol CASHIER), presenta una vista simplificada con módulo de venta rápida (en estado placeholder) y estado de caja.

### ¿Qué hace hoy el frontend (implementado)?

| Funcionalidad | Estado |
|---|---|
| Login con JWT (access + refresh token) | ✅ Implementado |
| Persistencia de sesión en `localStorage` + cookies httpOnly | ✅ Implementado |
| Refresh token automático (interceptor Axios 401) | ✅ Implementado |
| Protección de rutas por autenticación y roles | ✅ Implementado |
| Layout del dashboard (Sidebar + Navbar + Footer) | ✅ Implementado |
| Dashboard analítico para rol ADMIN (KPIs financieros e inventario) | ✅ Implementado |
| Vista de operador/cajero (CASHIER) con estado de caja | ⚠️ Parcial (módulo de facturación es placeholder) |
| Módulo de Productos (catálogo para todos los roles) | ✅ Implementado |
| Módulo de Inventario (gestión de stock para todos los roles) | ✅ Implementado |
| Módulo de Ventas (historial para todos los roles) | ✅ Implementado |
| Monitoreo de colas Redis (Bull Board vía iframe autenticado) | ✅ Implementado |
| Asistente IA con motor RAG (burbuja de chat flotante) | ✅ Implementado |
| Módulo "Roles y Permisos" | ✅ Implementado (tabla con búsqueda y badges) |
| Módulo "Usuarios" | ✅ Implementado (tabla de usuarios ADMIN) |
| Módulo "Ver mi Perfil" | ✅ Implementado (perfil con 2-columnas, avatar, permisos) |
| Módulo "Notificaciones" | ✅ Implementado (lista, paginación, marcar leída, eliminar) |
| Módulo "Logs de Auditoría" | ✅ Implementado (cards con colores dinámicos) |
| Módulo "Métricas del Sistema" | ✅ Implementado (CPU, RAM, disco, red, OS) |
| Badge de notificaciones en el Navbar | ✅ Implementado (polling 30s, siempre muestra conteo) |

---

## 2. Visión

Convertir a ByteFlow POS en la capa de experiencia principal de un sistema integral de punto de venta inteligente: que un comerciante (administrador) y su personal de caja (operadores) puedan **operar, medir y decidir desde un solo panel**, apoyados por analítica en tiempo real y un asistente conversacional que responde preguntas sobre stock y ventas sin depender de un equipo técnico.

## 3. Objetivos del producto

1. **O1 — Acceso seguro y por roles:** Garantizar que solo usuarios autenticados accedan al panel y que cada rol (ADMIN / CASHIER) vea únicamente lo que le corresponde.
2. **O2 — Visibilidad del negocio:** Dar al administrador una foto clara del desempeño financiero (ventas, utilidad neta, ticket promedio) y del estado del inventario (alertas de stock) en una sola pantalla.
3. **O3 — Monitoreo técnico sin fricción:** Permitir auditar las colas de procesamiento (Bull Board/Redis) desde el mismo panel, con autenticación transparente hacia el backend.
4. **O4 — Soporte inteligente:** Proveer un asistente IA (RAG) que responda preguntas de negocio ("¿cuánto stock hay de X?", "¿cómo van las ventas?") en lenguaje natural.
5. **O5 — Base extensible:** Mantener una arquitectura modular (contexto de auth, capa de servicios, componentes de navegación reutilizables) que permita sumar módulos (facturación, perfiles, roles) sin reescribir.

## 4. Problemática y solución

### 4.1 Problemática

- Los datos del negocio (ventas, inventario, colas de procesamiento) viven en sistemas backend y en Redis; los administradores no tienen una interfaz unificada para consultarlos.
- La información sensible (financiera, stock) no puede exponerse sin control de acceso; se requiere autenticación y autorización por rol.
- Consultar el estado de las colas de Redis (Bull Board) requiere credenciales y pasos técnicos; el panel debe integrarlo de forma segura y transparente.
- Las preguntas operativas recurrentes ("¿hay stock?", "¿cuánto se vendió hoy?") consumen tiempo del personal; un asistente RAG puede responderlas.

### 4.2 Solución

Un frontend SPA/RSC (App Router) que:

- Centraliza la autenticación JWT y la persiste en `localStorage` (`byteflow_token`, `byteflow_refresh_token`, `byteflow_user`).
- Inyecta el token automáticamente en cada petición HTTP (interceptor de Axios) y fuerza el deslogueo ante `401`.
- Protege rutas por autenticación y por rol (`ProtectedRoute` con `allowedRoles`).
- Consume un endpoint de analíticas (`GET /admin/dashboard`) y renderiza KPIs, top ventas, alertas de stock y métodos de pago.
- Integra Bull Board mediante una petición autenticada que devuelve HTML, convertido a `Blob`/`ObjectURL` y cargado en un `<iframe>` sandboxed con el token en la URL.
- Ofrece un chat flotante que envía mensajes a un motor RAG (`POST /module/ai/chat-rag`).

## 5. Público objetivo y personas de usuario

### 5.1 Público

- **Administradores** de comercios (dueños, gerentes, administradores de tienda).
- **Operadores/cajeros** que atienden el punto de venta.
- **Personal técnico/DevOps** del comercio o de la plataforma, para monitoreo de colas.

### 5.2 Personas

| Persona | Rol en el sistema | Contexto | Necesidad principal |
|---|---|---|---|
| **Ana (Administradora)** | ADMIN | Dueña de un comercio; revisa el negocio a diario desde la mañana | Ver ventas, utilidad y alertas de stock sin pedir reportes; consultar al asistente IA sobre el negocio |
| **Carlos (Cajero)** | CASHIER | Opera la caja durante el turno | Iniciar ventas rápidas y conocer el estado de su caja |
| **Diego (Soporte técnico)** | ADMIN | Da mantenimiento a la plataforma | Auditar las colas de Redis (Bull Board) para detectar trabajos atascados |

---

## 6. Alcance

### 6.1 In-Scope (versión actual / MVP)

- Autenticación (login/logout) con JWT y persistencia de sesión.
- Shell del dashboard: sidebar con navegación, navbar con menú de usuario, footer.
- Dashboard de administrador con analíticas financieras y de inventario.
- Vista de operador con estado de caja (facturación pendiente).
- Módulo de Productos (catálogo para todos los roles).
- Módulo de Inventario (gestión de stock para todos los roles).
- Módulo de Ventas (historial para todos los roles).
- Módulo de Usuarios (tabla con roles, solo ADMIN).
- Módulo de Roles y Permisos (tabla con búsqueda y badges, solo ADMIN).
- Módulo de Ver mi Perfil (avatar, datos, permisos).
- Módulo de Notificaciones (lista, paginación, marcar leída, eliminar).
- Módulo de Logs de Auditoría (cards con colores dinámicos según acción, solo ADMIN).
- Módulo de Métricas del Sistema (CPU, RAM, disco, red, OS, solo ADMIN).
- Monitoreo de colas Redis (Bull Board) embebido vía iframe autenticado.
- Asistente IA con motor RAG (burbuja de chat flotante).
- Badge de notificaciones en el Navbar (polling 30s).
- Manejo de errores de red, estados de carga y deslogueo forzado ante `401`.

### 6.2 Out-of-Scope (excluido explícitamente)

- **Módulo de facturación/venta rápida funcional** (solo placeholder visual en la vista CASHIER).
- **Ruta `/login` independiente** (el login vive en la raíz `/`; el código de logout forzado redirige a `/?expired=true`).
- Backend, base de datos y motor RAG (son servicios externos, fuera de este repositorio).

---

## 7. Arquitectura y stack técnico (real, según el código)

### 7.1 Stack

| Capa | Tecnología | Evidencia en el repo |
|---|---|---|
| Framework | **Next.js 16.2.9** (App Router) | `package.json`; páginas en `app/` con `layout.tsx` / `page.tsx` |
| UI | **React 19.2.4** + **React DOM** | `package.json` |
| Lenguaje | **TypeScript 5** (modo estricto, `strict: true`) | `tsconfig.json` |
| Estilos | **Tailwind CSS 4** (`@tailwindcss/postcss`, `@import "tailwindcss"`, `@theme inline`) | `globals.css`, `postcss.config.mjs` |
| Íconos | **lucide-react 1.21** | `Sidebar.tsx`, `Navbar.tsx`, `dashboard/page.tsx`, `queues/page.tsx` |
| HTTP | **Axios 1.18** (cliente centralizado con interceptores) | `services/api.client.ts` |
| Linting | **ESLint 9** flat config + `eslint-config-next` (core-web-vitals + typescript) | `eslint.config.mjs` |
| Fuentes | **Geist** y **Geist Mono** vía `next/font/google` | `app/layout.tsx` |

### 7.2 Arquitectura (patrón observado)

```
app/
  layout.tsx                     → Root layout: <AuthProvider>, fuentes, metadata
  page.tsx                       → Login (client component)
  globals.css                    → Tailwind v4 + design tokens (--bf-*)
  dashboard/
    layout.tsx                   → Shell protegido: Sidebar + Navbar + Footer + Chat IA
    page.tsx                     → Dashboard según rol (ADMIN: analíticas; CASHIER: venta/caja)
    products/page.tsx            → Catálogo de productos (todos los roles)
    inventory/page.tsx           → Gestión de stock (todos los roles)
    sales/page.tsx               → Historial de ventas (todos los roles)
    notifications/page.tsx       → Lista de notificaciones (todos los roles)
    profile/page.tsx             → Perfil de usuario con 2-columnas (todos los roles)
    admin/
      users/page.tsx             → Gestión de usuarios (ADMIN)
      roles/page.tsx             → Roles y permisos con búsqueda (ADMIN)
      audit/page.tsx             → Logs de auditoría con cards (ADMIN)
      metrics/page.tsx           → Métricas del sistema (ADMIN)
      queues/page.tsx            → Bull Board (iframe autenticado)
components/
  auth/ProtectedRoute.tsx        → Guard de autenticación y roles
  navigation/                    → Sidebar, Navbar, Footer
  chat/ChatBubble.tsx            → Asistente IA flotante (RAG)
  audit/AuditLogCard.tsx         → Card reutilizable para logs (colores dinámicos)
context/AuthContext.tsx          → Estado global de sesión (login/logout/loading)
services/
  api.client.ts                  → Instancia Axios + interceptores (JWT, 401, refresh)
  auth.service.ts                → loginSubmit, getProfile, logoutSubmit
  notification.service.ts        → getNotifications, getUnreadCount, markAsRead, markAllAsRead, deleteNotification
  ai.service.ts                  → sendChatMessage (chat RAG)
types/
  auth.types.ts                  → UserSession, LoginResponse, UserResponse
  dashboard.types.ts             → Interfaces de datos del dashboard
  navigation.types.ts            → AdminSidebarProps, NavbarProps
  chat.types.ts                  → Message
  audit.types.ts                 → AuditAction, AuditLogEntry, AuditLogsResponse, AuditFilters
  system.types.ts                → SystemReport, CpuInfo, MemoryInfo, DiskItem, NetworkInfo, OsInfo
  notification.types.ts          → NotificationItem, NotificationsResponse, UnreadCountResponse
lib/
  format.ts                      → formatCurrency (COP, es-CO)
proxy.ts                         → Middleware de rutas (simplificado: solo pasa-through)
next.config.ts                   → Configuración de seguridad, imágenes, headers


### 7.3 Patrones y decisiones clave

- **Todos los componentes interactivos son Client Components** (`'use client'`); el App Router se usa como estructura de rutas.
- **Contexto de autenticación** con inicialización perezosa (`lazy initialization`) leyendo `localStorage` antes del primer render, para evitar parpadeos.
- **Capa de servicios desacoplada** (`services/*`) que encapsula las llamadas HTTP; los componentes no usan Axios directamente.
- **Interceptor de petición:** inyecta `Authorization: Bearer <token>` desde `localStorage`.
- **Interceptor de respuesta:** ante `401` intenta refresh token via `POST /auth/refresh-token`; si falla, limpia storage y redirige a `/?expired=true`.
- **ProtectedRoute sincrónico:** usa `useMemo` para verificar role + renderizado condicional (no `useEffect` para evitar cascading renders).
- **Navigation con `<Link>`**: todos los enlaces usan `next/link` para evitar full page reloads.
- **Alias `@/*`** → raíz del proyecto (`tsconfig.json`).

### 7.4 Integraciones con backend (endpoints consumidos)

| Endpoint | Método | Servicio | Propósito |
|---|---|---|---|
| `/auth/login` | POST | `auth.service.ts` | Autenticación, devuelve `{ user, accessToken, refreshToken }` |
| `/auth/logout` | GET | `auth.service.ts` | Invalidación de tokens en servidor (tolera fallo) |
| `/auth/refresh-token` | POST | `api.client.ts` (interceptor) | Renovación automática de access token |
| `/module/user/profile` | GET | `auth.service.ts` (`getProfile`) | Perfil de usuario autenticado |
| `/admin/dashboard` | GET | `api.client` (directo en `dashboard/page.tsx`) | Analíticas; la respuesta espera `data.analytics` |
| `/admin/queues` | GET | `api.client` (directo en `queues/page.tsx`) | Devuelve HTML del panel Bull Board |
| `/module/ai/chat-rag` | POST | `ai.service.ts` | Chat RAG; body `{ message }`, respuesta `{ data: { reply } }` |
| `/module/notification` | GET | `notification.service.ts` | Lista paginada de notificaciones |
| `/module/notification/unread-count` | GET | `notification.service.ts` | Contador de no leídas |
| `/module/notification/{id}/read` | PATCH | `notification.service.ts` | Marcar una como leída |
| `/module/notification/read-all` | POST | `notification.service.ts` | Marcar todas como leídas |
| `/module/notification/{id}` | DELETE | `notification.service.ts` | Eliminar notificación |

### 7.5 Variables de entorno y storage

| Variable / clave | Uso |
|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL de la API (default: `http://localhost:5842`) |
| `byteflow_access_token` (localStorage) | Token JWT de acceso |
| `byteflow_refresh_token` (localStorage) | Token de refresco |
| `byteflow_user` (localStorage) | Objeto `UserSession` serializado |

---

## 8. Requerimientos funcionales (por módulo real)

### M1. Autenticación (Login) — `app/page.tsx`, `services/auth.service.ts`

- **RF-1.** La aplicación debe mostrar una pantalla de login en la ruta raíz `/` con campos de correo electrónico y contraseña, validados como obligatorios.
- **RF-2.** Al enviar credenciales válidas, debe llamar a `POST /auth/login` y, en éxito, invocar `login()` del contexto (persistir tokens y usuario, redirigir a `/dashboard`).
- **RF-3.** Si las credenciales son inválidas o el servidor responde con error, debe mostrarse un mensaje de error (el mensaje del backend o "No se pudo conectar con el servidor del POS.").
- **RF-4.** Durante el envío, el botón "Iniciar Sesión" debe deshabilitarse y mostrar un spinner.
- **RF-5.** Si el usuario ya tiene una sesión activa (usuario + token en `localStorage`), al visitar `/` debe redirigirse automáticamente a `/dashboard`.
- **RF-6.** Mientras el componente evalúa estado de montaje/sesión, debe mostrarse un spinner a pantalla completa.

### M2. Sesión y control de acceso — `context/AuthContext.tsx`, `components/auth/ProtectedRoute.tsx`, `services/api.client.ts`

- **RF-7.** El estado de sesión debe inicializarse desde `localStorage` (usuario + token presentes ⇒ sesión restaurada sin llamada extra).
- **RF-8.** `login()` debe persistir `byteflow_token`, `byteflow_refresh_token` y `byteflow_user`, y navegar a `/dashboard`.
- **RF-9.** `logout()` debe notificar al backend (`POST /auth/logout`) tolerando su fallo y, en cualquier caso, limpiar las tres claves de `localStorage` y navegar a `/`.
- **RF-10.** Toda petición HTTP debe incluir automáticamente `Authorization: Bearer <token>` (interceptor de Axios).
- **RF-11.** Ante una respuesta `401`, la aplicación debe forzar el deslogueo (limpiar storage y redirigir a `/login?expired=true`).
- **RF-12.** Las rutas del dashboard deben estar protegidas por `<ProtectedRoute>`: sin usuario ⇒ redirigir a `/`; con `allowedRoles` y rol no permitido ⇒ redirigir a `/dashboard`.
- **RF-13.** Mientras se evalúa la protección o si el usuario no cumple el rol, debe mostrarse un spinner corporativo (azul `#00A3FF`).

### M3. Shell del dashboard — `app/dashboard/layout.tsx`, `components/navigation/*`

- **RF-14.** El layout del dashboard debe componer: Sidebar (navegación), Navbar (menú de usuario), área de contenido `<main>` y Footer, todos envueltos en `ProtectedRoute` y con la burbuja de chat IA global.
- **RF-15.** El Sidebar debe mostrar el logo "ByteFlow POS", un enlace "Dashboard" (`/dashboard`) y un submenú "Administración" desplegable con "Monitoreo de Colas" (`/dashboard/admin/queues`) y "Roles y Permisos" (`/admin/role`).
- **RF-16.** El Navbar debe mostrar: botón de hamburguesa (toggle del sidebar), avatar con la inicial del nombre del usuario, nombre y rol del usuario, y un dropdown con "Ver mi Perfil" (placeholder) y "Cerrar Sesión".
- **RF-17.** El dropdown del usuario debe cerrarse al hacer clic fuera de él.
- **RF-18.** El Footer debe mostrar "ByteFlow POS © {año} - Sistema Inteligente de Punto de Venta."

### M4. Dashboard de administrador (analíticas) — `app/dashboard/page.tsx`

- **RF-19.** Solo el rol `ADMIN` debe disparar la carga de datos; debe llamar a `GET /admin/dashboard` y leer la propiedad `data.analytics`.
- **RF-20.** Debe mostrar una tarjeta de bienvenida con el nombre y rol del usuario autenticado.
- **RF-21.** Debe mostrar 4 tarjetas KPI: **Ventas Totales** (monto + nº de transacciones), **Utilidad Neta** (ganancia estimada), **Ticket Promedio**, y **Alertas de Stock** (conteo de críticos + productos activos).
- **RF-22.** Los montos deben formatearse en pesos colombianos (`es-CO`, `COP`, sin decimales).
- **RF-23.** Debe listar los **productos más vendidos** (nombre, SKU, unidades vendidas).
- **RF-24.** Debe listar las **rupturas de stock inminentes** (nombre, stock restante vs. mínimo).
- **RF-25.** Debe mostrar el **cuadrante de métodos de pago del día** (método, nº de ventas, total).
- **RF-26.** Mientras carga, debe mostrar el estado "Cargando métricas analíticas de ByteFlow..." con animación `pulse`.
- **RF-27.** Si la carga falla, debe registrar el error en consola y dejar la vista en sus valores por defecto (0 / vacío), sin romper la página.

### M5. Dashboard de operador (CASHIER) — `app/dashboard/page.tsx`

- **RF-28.** Los roles distintos de `ADMIN` (p. ej. `CASHIER`) deben ver una vista con "Nueva Venta Rápida" y "Estado de Caja".
- **RF-29.** El módulo "Nueva Venta Rápida" debe renderizar el placeholder visual `[ Módulo de Facturación de Caja ]` (aún no funcional).
- **RF-30.** El "Estado de Caja" debe indicar que el turno está activo y mostrar el valor de caja (hoy con valor fijo de ejemplo).

### M6. Monitoreo de colas Redis (Bull Board) — `app/dashboard/admin/queues/page.tsx`

- **RF-31.** La página debe solicitar el panel al backend (`GET /admin/queues` con `responseType: 'text'`).
- **RF-32.** El HTML recibido debe convertirse a `Blob` → `ObjectURL` y cargarse en un `<iframe>` con el token (`?token=...`) en la URL, y `sandbox="allow-scripts allow-same-origin allow-forms allow-popups"`.
- **RF-33.** Debe ofrecer un botón "Sincronizar Panel" que recargue el panel (con spinner en el botón mientras carga).
- **RF-34.** Debe mostrar estados: cargando ("Solicitando interfaz autenticada a Redis..."), error (mensaje del backend o fallback) y éxito (iframe).
- **RF-35.** Al desmontar el componente, debe liberar la `ObjectURL` (`URL.revokeObjectURL`).
- **RF-36.** La página debe tener un encabezado con título "Monitoreo de Colas (Bull Board)" y descripción del panel.

### M7. Asistente IA con RAG — `components/chat/ChatBubble.tsx`, `services/ai.service.ts`

- **RF-37.** Debe existir una burbuja flotante (abajo-derecha, `z-50`, color primario) que abre/cierra la ventana de chat.
- **RF-38.** La ventana debe tener cabecera con "ByteFlow IA 🤖" y badge "RAG", cuerpo de mensajes y formulario con input + botón "Enviar".
- **RF-39.** Al abrir por primera vez, debe mostrarse el mensaje de bienvenida del asistente.
- **RF-40.** Al enviar un mensaje (no vacío, y no durante una carga), debe añadirse la burbuja del usuario y llamar a `POST /module/ai/chat-rag` con `{ message }`.
- **RF-41.** La respuesta del asistente debe mostrarse leyendo `response.data.reply`.
- **RF-42.** Mientras el backend responde, debe mostrarse un indicador de escritura (3 puntos animados).
- **RF-43.** Si la llamada falla, debe mostrarse el mensaje de error: "⚠️ Lo siento, no logré conectarme con el motor RAG. Por favor intenta de nuevo."
- **RF-44.** El contenedor de mensajes debe hacer auto-scroll suave al fondo con cada mensaje nuevo.
- **RF-45.** El placeholder del input debe invitar a preguntas de negocio: "Pregunta sobre stock, ventas...".

---

## 9. Requerimientos no funcionales

### 9.1 Rendimiento
- **RNF-1.** Timeout de peticiones HTTP de 10 segundos (configurado en Axios) para evitar cuelgues de UI.
- **RNF-2.** Estados de carga visibles en todas las operaciones asíncronas (login, dashboard, queues, chat) para evitar percepción de bloqueo.
- **RNF-3.** Carga diferida de la sesión desde `localStorage` (inicialización perezosa) para evitar pantallas en blanco al recargar.

### 9.2 Seguridad
- **RNF-4.** El token JWT debe viajar en el header `Authorization: Bearer` (nunca en el body de peticiones regulares).
- **RNF-5.** El acceso al dashboard debe estar protegido por autenticación **y** por rol (`ProtectedRoute` + `allowedRoles`); la autorización también debe validarse en el backend (el frontend solo controla la UX).
- **RNF-6.** El panel de Bull Board debe cargarse en un `<iframe>` con `sandbox` restringido (`allow-scripts allow-same-origin allow-forms allow-popups`), generado desde una `ObjectURL` local y con token por query param.
- **RNF-7.** Ante `401`, la sesión debe invalidarse de inmediato (limpieza de storage y redirección).
- **RNF-8.** El logout debe intentar invalidar los tokens en el servidor y, ante fallo de red, limpiar igualmente el estado local.
- **RNF-9.** No deben exponerse secretos del backend en variables públicas; solo `NEXT_PUBLIC_API_URL` es de cliente.

### 9.3 Accesibilidad
- **RNF-10.** El botón de login debe tener `focus-visible` outline (estado de foco visible en teclado).
- **RNF-11.** Los inputs deben tener `label` asociado (`htmlFor`/`id`) para lectores de pantalla.
- **RNF-12.** El `<iframe>` del panel de colas debe tener atributo `title` descriptivo.
- **RNF-13.** Estados de carga y error deben comunicarse con texto visible (no solo color).

### 9.4 Responsive / compatibilidad
- **RNF-14.** Las grillas del dashboard deben adaptarse: 1 columna en móvil, 2 en `sm`, 4 en `lg` para los KPIs.
- **RNF-15.** El dropdown del Navbar debe mostrar datos del usuario también en móvil (bloque `sm:hidden`), donde el nombre no se muestra en la barra.
- **RNF-16.** El login debe centrarse con `min-h-screen` y padding lateral en pantallas pequeñas.
- **RNF-17.** Observación real: el Sidebar es fijo (`w-64 h-screen`) y su estado `isOpen` se recibe por props pero el componente no los usa; el colapso responsive **no está implementado de facto**.

### 9.5 Mantenibilidad
- **RNF-18.** Separación por capas: `services/` (HTTP), `context/` (estado), `types/` (contratos), `components/` (UI).
- **RNF-19.** Tipado estricto de TypeScript en contratos de API (`UserSession`, `LoginResponse`, interfaces de dashboard).
- **RNF-20.** Linting vía `eslint-config-next/core-web-vitals` + `typescript` (script `npm run lint`).
- **RNF-21.** El idioma de la interfaz y los comentarios es español; los textos de UI no deben romperse al parametrizar mensajes del backend.

---

## 10. Diseño UX/UI (observado en el código)

### 10.1 Paleta de color (design tokens en `globals.css`)

| Token | Hex | Uso observado |
|---|---|---|
| `--bf-primary` | `#00A3FF` | Acciones principales, botón login, avatar, burbuja chat, spinner, acentos |
| `--bf-primary-light` | `#00D2FF` | Hover del botón primario, gradientes de marca |
| `--bf-accent` | `#FF7A00` | Botón "Enviar" del chat, rol del usuario, badge "POS" |
| `--bf-accent-dark` | `#E65100` | Textos de alerta de error |
| `--bf-bg` | `#F8FAFC` | Fondo general de la app y del login |
| `--bf-card` | `#FFFFFF` | Tarjetas, ventana de chat, dropdown |
| `--bf-text` | `#0F172A` | Texto principal (slate-900) |

### 10.2 Tipografías
- **Geist** (variable `--font-geist-sans`) para toda la UI (`font-sans`).
- **Geist Mono** (`--font-geist-mono`) para datos técnicos como SKU en el dashboard.

### 10.3 Componentes visuales identificados
- **Login:** fondo de imagen (supermercado, Unsplash) con capa oscura `rgba(15,23,42,.6→.75)`, tarjeta de cristal (`backdrop-blur-md`, `bg-white/95`, bordes `white/20`), logo CSS con isotipo SVG animado, badge "POS" en naranja.
- **Tarjetas KPI:** `rounded-2xl`, `border-slate-200`, `shadow-sm`, icono en contenedor coloreado (azul/verde/púrpura/ámbar).
- **Tablas/listas:** filas con `divide-y`, badges de cantidad (`rounded-full` azul), etiquetas de stock crítico ámbar.
- **Sidebar:** `bg-slate-900` oscuro, enlaces con hover `slate-800`, item activo `bg-blue-600`, submenú con indentación y borde izquierdo.
- **Navbar:** blanco con `shadow-sm`, avatar con gradiente `#00A3FF → #00D2FF` e inicial del usuario, dropdown `rounded-2xl shadow-xl` con animación de entrada.
- **Chat IA:** burbuja flotante circular `#00A3FF` con icono SVG y `animate-pulse`; ventana 360×450px con cabecera en gradiente azul, burbujas de mensaje redondeadas (usuario: azul; IA: blanca), indicador de escritura de 3 puntos rebotando, botón "Enviar" naranja.
- **Spinners:** anillo `border-4 border-[#00A3FF] border-t-transparent` con `animate-spin`.

### 10.4 Notas de diseño detectadas (deuda técnica visual)
- Se usan clases de animación `animate-in` / `slide-in-from-*` / `fade-in` (patrón `tailwindcss-animate`) en Navbar y ChatBubble, **pero el paquete no está en `package.json`**; dichas animaciones pueden no aplicarse.
- `globals.css` define variables de tema oscuro vía `@media (prefers-color-scheme: dark)`, pero `body` fuerza siempre los colores claros de ByteFlow.

---

## 11. Historias de usuario (con criterios Gherkin)

### HU-1. Iniciar sesión como administrador
**Como** administrador del comercio, **quiero** ingresar mis credenciales en el panel, **para** acceder a las métricas del negocio.

- **Dado que** estoy en la pantalla de login con una sesión expirada
- **Cuando** ingreso un correo y contraseña válidos y presiono "Iniciar Sesión"
- **Entonces** se persiste la sesión en el navegador y soy redirigido a `/dashboard`

**Casos borde:**
- **Dado que** dejo vacío el correo o la contraseña **Cuando** envío el formulario **Entonces** veo "Por favor, ingresa tus credenciales de acceso." sin llamar al servidor.
- **Dado que** el backend rechaza las credenciales **Cuando** envío el formulario **Entonces** veo el mensaje de error del servidor (o fallback de conexión) en una alerta naranja.
- **Dado que** el servidor no está disponible **Cuando** envío el formulario **Entonces** veo "No se pudo conectar con el servidor del POS."
- **Dado que** ya tengo una sesión activa **Cuando** visito `/` **Entonces** soy redirigido automáticamente a `/dashboard`.

### HU-2. Proteger rutas según rol
**Como** dueño del sistema, **quiero** que solo los usuarios autenticados con el rol correcto vean el panel, **para** proteger la información financiera.

- **Dado que** no hay usuario en sesión **Cuando** intento acceder a `/dashboard` **Entonces** soy redirigido a `/`.
- **Dado que** soy un usuario con rol no permitido en una ruta con `allowedRoles` **Cuando** intento acceder **Entonces** soy redirigido a `/dashboard`.
- **Dado que** la sesión expira (respuesta `401`) **Cuando** el backend responde a una petición **Entonces** se limpia la sesión local y soy redirigido a `/login?expired=true`.

### HU-3. Ver métricas financieras y de inventario (ADMIN)
**Como** administrador, **quiero** ver KPIs de ventas, utilidad, ticket promedio y alertas de stock en una sola pantalla, **para** tomar decisiones diarias.

- **Dado que** soy un usuario ADMIN en `/dashboard`
- **Cuando** la carga de `/admin/dashboard` termina exitosamente
- **Entonces** veo los 4 KPIs formateados en COP, los productos más vendidos, las rupturas de stock y los métodos de pago del día.

**Casos borde:**
- **Dado que** la carga falla **Cuando** el endpoint no responde **Entonces** la vista muestra valores en cero sin romper y el error se registra en consola.
- **Dado que** no soy ADMIN (p. ej. CASHIER) **Cuando** entro a `/dashboard` **Entonces** veo la vista de operador con "Nueva Venta Rápida" y "Estado de Caja", sin datos analíticos.

### HU-4. Monitorear las colas de Redis (Bull Board)
**Como** personal técnico, **quiero** ver el panel Bull Board dentro del sistema, **para** auditar trabajos en cola sin salir de la app.

- **Dado que** estoy en "Monitoreo de Colas" (`/dashboard/admin/queues`)
- **Cuando** el backend devuelve el HTML del panel
- **Entonces** veo el panel embebido en un iframe autenticado con el token de sesión.

**Casos borde:**
- **Dado que** el backend falla o no autoriza **Cuando** solicito el panel **Entonces** veo "⚠️ Error de Autenticación" con el detalle del error.
- **Dado que** presiono "Sincronizar Panel" **Cuando** la carga está en curso **Entonces** el botón muestra spinner y se deshabilita.
- **Dado que** abandono la página **Cuando** el componente se desmonta **Entonces** se libera la `ObjectURL` del iframe.

### HU-5. Consultar al asistente IA (RAG)
**Como** usuario del panel, **quiero** hacer preguntas sobre stock y ventas al asistente flotante, **para** resolver dudas sin buscar en reportes.

- **Dado que** abro la burbuja "ByteFlow IA" **Cuando** escribo una pregunta (p. ej. "¿cuánto stock hay de X?") y presiono "Enviar"
- **Entonces** veo mi mensaje en una burbuja azul, un indicador de escritura y luego la respuesta del motor RAG en una burbuja blanca.

**Casos borde:**
- **Dado que** el motor RAG no responde **Cuando** envío un mensaje **Entonces** veo el mensaje "⚠️ Lo siento, no logré conectarme con el motor RAG. Por favor intenta de nuevo."
- **Dado que** el input está vacío o hay una respuesta en curso **Cuando** intento enviar **Entonces** el botón permanece deshabilitado y no se duplica la petición.

### HU-6. Cerrar sesión
**Como** usuario del panel, **quiero** cerrar sesión desde el menú de usuario, **para** proteger la cuenta al terminar mi turno.

- **Dado que** tengo una sesión activa en el dashboard **Cuando** abro el dropdown de usuario y presiono "Cerrar Sesión"
- **Entonces** se notifica al backend (si es posible), se limpia el `localStorage` y soy redirigido a `/`.

---

## 12. KPIs / métricas de éxito

### 12.1 Métricas ya instrumentadas en la app (dashboard ADMIN)
| Métrica | Fuente de datos | Propósito |
|---|---|---|
| Ventas totales (COP) y nº de transacciones | `financials.totalSalesRevenue` / `totalSalesCount` | Medir el volumen de ventas |
| Utilidad neta estimada | `financials.estimatedNetProfit` | Rentabilidad operativa |
| Ticket promedio | `financials.averageTicket` | Valor medio por factura |
| Alertas de stock (conteo) | `inventoryStatus.lowStockAlertCount` | Detección temprana de quiebres |
| Productos activos | `inventoryStatus.totalActiveProducts` | Tamaño del catálogo |
| Productos más vendidos | `topSellingProducts` | Rotación y demanda |
| Métodos de pago del día | `todayPaymentMethodsSquare` | Mix de cobranza |
| Rupturas de stock inminentes | `inventoryStatus.criticalItems` | Reposición prioritaria |

### 12.2 Métricas de producto propuestas (a instrumentar)
- **Adopción:** % de usuarios que inician sesión al menos 5 días/semana (login por rol).
- **Efectividad del asistente RAG:** % de preguntas respondidas vs. mensajes de error (el chat ya distingue éxito/fallo; falta telemetría).
- **Tiempo hasta decisión:** reducción del tiempo para conocer stock/ventas gracias al dashboard y al chat.
- **Operación de caja:** % de turnos que llegan al checkout sin intervención de soporte (cuando la facturación salga del placeholder).
- **Disponibilidad:** % de peticiones con respuesta < 10 s (timeout configurado) y cero cuelgues de UI.

---

## 13. Roadmap / fases

### Fase 1 — Base segura (implementada hoy)
- [x] Autenticación JWT con persistencia y logout.
- [x] Protección de rutas por auth y roles.
- [x] Shell del dashboard (Sidebar / Navbar / Footer).
- [x] Cliente HTTP centralizado con interceptores.
- [x] Refresh token automático (interceptor Axios 401).
- [x] Proxy (middleware) de rutas simplificado.

### Fase 2 — Inteligencia de negocio (implementada hoy)
- [x] Dashboard de analíticas para ADMIN (KPIs, top ventas, stock, métodos de pago).
- [x] Vista de operador con estado de caja (facturación pendiente).
- [x] Monitoreo de colas Redis (Bull Board) embebido y autenticado.
- [x] Asistente IA con RAG (chat flotante).
- [x] Módulo de Productos (catálogo para todos los roles).
- [x] Módulo de Inventario (gestión de stock para todos los roles).
- [x] Módulo de Ventas (historial para todos los roles).

### Fase 3 — Gestión y configuración (implementada hoy)
- [x] Módulo de Roles y Permisos (`/dashboard/admin/roles`) — tabla con búsqueda y badges.
- [x] Módulo de Usuarios (`/dashboard/admin/users`) — tabla de usuarios ADMIN.
- [x] Módulo de Ver mi Perfil (`/dashboard/profile`) — perfil con 2-columnas, avatar, permisos.
- [x] Módulo de Notificaciones (`/dashboard/notifications`) — lista, paginación, marcar leída, eliminar.
- [x] Badge de notificaciones en el Navbar (polling 30s, siempre muestra conteo).
- [x] Módulo de Logs de Auditoría (`/dashboard/admin/audit`) — cards con colores dinámicos.
- [x] Módulo de Métricas del Sistema (`/dashboard/admin/metrics`) — CPU, RAM, disco, red, OS.
- [x] Perfil con diseño 2-columnas y logo de empresa (`public/logo.png`).

### Fase 4 — Cierre de brechas (próximos pasos sugeridos)
- [ ] Implementar la ruta `/login` independiente o ajustar `handleForceLogout` para apuntar a `/?expired=true` (hoy ya redirige a `/?expired=true`).
- [ ] Hacer funcional la venta rápida de caja (quitar placeholder `[ Módulo de Facturación de Caja ]` y el valor fijo `$50.00`).
- [ ] Añadir `tailwindcss-animate` o reemplazar las clases `animate-in`/`slide-in-from-*` por alternativas nativas.
- [ ] Decidir el tema oscuro: las variables `prefers-color-scheme` existen pero `body` fuerza tema claro.
- [ ] Corregir el consumo de props en `Sidebar` (recibe `isOpen`/`setIsOpen`/`user` pero no los usa) para habilitar colapso responsive real.

### Fase 5 — Escalamiento (a futuro)
- [ ] Tests unitarios (Vitest/Testing Library) y e2e (Playwright).
- [ ] Instrumentación de telemetría para las KPIs de producto (sección 12.2).
- [ ] PWA/offline para operadores de caja.
- [ ] Multi-tenant / multi-sucursal (el sidebar ya sugiere estructura de panel administrativo).

---

## 14. Criterios de aceptación generales

1. **Navegación:** el flujo `/` → login → `/dashboard` → módulos debe completarse sin pantallas en blanco (el código ya corrige un bug de montaje en `page.tsx`).
2. **Seguridad:** ningún componente de la ruta dashboard debe renderizarse sin sesión; el rol debe evaluarse por `user.role.name`.
3. **Errores:** toda petición HTTP debe tener estado de carga, estado de error legible y nunca romper la vista.
4. **Formato de datos:** los montos se muestran en COP (`es-CO`, sin decimales); SKU en fuente monoespaciada.
5. **Identidad visual:** toda interfaz usa la paleta `--bf-*` (primario `#00A3FF`, acento `#FF7A00`, fondo `#F8FAFC`).
6. **Compatibilidad:** el `npm run build` y `npm run lint` deben pasar con la configuración actual (Next.js 16 + ESLint 9 flat).
7. **Autenticación ante `401`:** cualquier respuesta `401` limpia la sesión y redirige al login, sin excepciones.

---

## 15. Observaciones y deuda técnica detectada en el código

> Las siguientes son **observaciones del analista** sobre el estado real del código; no son funcionalidades solicitadas.

1. ~~**Ruta `/login` inexistente:**~~ ✅ **RESUELTO** — `handleForceLogout` ahora redirige a `/?expired=true` (la raíz `/`).
2. ~~**Sidebar sin props funcionales:**~~ ⚠️ **MANTENIDO** — aún recibe props pero el colapso responsive no está implementado.
3. ~~**Bug de precedencia en KPI de alertas:**~~ ✅ **RESUELTO** — `(lowStockAlertCount ?? 0) > 0`.
4. ~~**Clases de animación sin paquete:**~~ ⚠️ **Pendiente** — `tailwindcss-animate` no está en `package.json`.
5. ~~**Datos de ejemplo en la vista CASHIER:**~~ ⚠️ **MANTENIDO** — el módulo de facturación sigue siendo placeholder.
6. ~~**Acceso directo a `localStorage` en render:**~~ ✅ **RESUELTO** — `queues/page.tsx` centraliza el token usando el contexto.
7. ~~**`refresh_token` persistido pero sin uso:**~~ ✅ **RESUELTO** — interceptor de Axios ahora implementa refresh token automático.

---

## 16. Anexo — Contratos de datos (para el Agente Arquitecto)

```ts
// types/auth.types.ts (existe en el repo)
interface UserSession {
  id: string;
  name: string;
  email: string;
  role: { id: string; name: string; permissions: string[] };
}

interface LoginResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: { user: UserSession; accessToken: string; refreshToken: string };
}
```

```ts
// Contrato esperado de GET /admin/dashboard → response.data.analytics
interface DashboardData {
  financials: {
    totalSalesRevenue: number;      // COP
    totalPurchasesCost: number;
    estimatedNetProfit: number;     // COP
    averageTicket: number;          // COP
    totalSalesCount: number;
  };
  inventoryStatus: {
    totalActiveProducts: number;
    lowStockAlertCount: number;
    criticalItems: Array<{ name: string; stock: number; minStock: number }>;
  };
  topSellingProducts: Array<{ name: string; sku: string; quantitySold: number }>;
  todayPaymentMethodsSquare: Array<{ method: string; count: number; total: number }>;
}
```

```ts
// POST /module/ai/chat-rag → respuesta
interface ChatResponse {
  status: string;
  statusCode: number;
  message: string;
  data: { reply: string };
}
```

### Endpoints y claves de sesión (resumen)

| Item | Valor |
|---|---|
| Base URL (default) | `http://localhost:5842` (override: `NEXT_PUBLIC_API_URL`) |
| Endpoints | `POST /auth/login`, `POST /auth/logout`, `GET /admin/dashboard`, `GET /admin/queues` (HTML), `POST /module/ai/chat-rag` |
| localStorage | `byteflow_token`, `byteflow_refresh_token`, `byteflow_user` |
| Roles conocidos | `ADMIN`, `CASHIER` (referenciados en `ProtectedRoute` y lógica del dashboard) |
