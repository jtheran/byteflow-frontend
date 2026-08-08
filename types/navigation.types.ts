/**
 * @module navigation.types
 * Contratos de datos para componentes de navegación (Sidebar, Navbar).
 */

import type { UserSession } from './auth.types';

/** Props del Sidebar administrativo */
export interface AdminSidebarProps {
  /** Controla si el sidebar está expandido (colapso responsive) */
  isOpen: boolean;
  /** Cambia el estado de expansión del sidebar */
  setIsOpen: (open: boolean) => void;
  /** Usuario autenticado para mostrar su identidad en el pie del sidebar */
  user: UserSession | null;
}

/** Props del Navbar superior */
export interface NavbarProps {
  /** Alterna la visibilidad del sidebar */
  toggleSidebar: () => void;
  /** Usuario autenticado para mostrar en el dropdown */
  user: UserSession | null;
  /** Función para cerrar sesión */
  onLogout: () => void;
}
