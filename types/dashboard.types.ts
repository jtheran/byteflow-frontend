/**
 * @module dashboard.types
 * Contratos de datos para el módulo de analíticas del dashboard (GET /admin/dashboard).
 * Fuente de verdad: response.data.analytics del backend.
 */

/** Métricas financieras del día / período consultado */
export interface Financials {
  /** Total de ingresos por ventas en COP */
  totalSalesRevenue: number;
  /** Total de costos de compras en COP */
  totalPurchasesCost: number;
  /** Ganancia neta estimada (ingresos - costos) en COP */
  estimatedNetProfit: number;
  /** Ticket promedio (valor medio por factura) en COP */
  averageTicket: number;
  /** Cantidad total de transacciones de venta */
  totalSalesCount: number;
}

/** Producto con stock crítico (por debajo del mínimo) */
export interface CriticalItem {
  name: string;
  stock: number;
  minStock: number;
}

/** Producto más vendido en el período */
export interface TopProduct {
  name: string;
  sku: string;
  quantitySold: number;
}

/** Cuadrante de métodos de pago del día */
export interface PaymentMethod {
  method: string;
  count: number;
  total: number;
}

/** Respuesta completa del endpoint GET /admin/dashboard → response.data.analytics */
export interface DashboardData {
  financials: Financials;
  inventoryStatus: {
    totalActiveProducts: number;
    lowStockAlertCount: number;
    criticalItems: CriticalItem[];
  };
  topSellingProducts: TopProduct[];
  todayPaymentMethodsSquare: PaymentMethod[];
}

// ── Productos ──────────────────────────────────────────────────────────────

/** Un producto del catálogo (GET /admin/products) */
export interface ProductItem {
  id: string;
  name: string;
  sku: string;
  price: number;
  category?: string;
  stock: number;
  status?: string;
}

// ── Inventario ─────────────────────────────────────────────────────────────

/** Un ítem de inventario / stock (GET /admin/inventory) */
export interface InventoryItem {
  id: string;
  productId?: string;
  productName: string;
  sku: string;
  currentStock: number;
  minStock: number;
  status: 'ok' | 'low' | 'critical' | 'out';
  updatedAt?: string;
}

// ── Ventas ─────────────────────────────────────────────────────────────────

/** Un registro de venta (GET /admin/sales) */
export interface SaleItem {
  id: string;
  customerName?: string;
  total: number;
  paymentMethod: string;
  itemCount: number;
  createdAt: string;
  status: string;
}

// ── Roles ──────────────────────────────────────────────────────────────────

/** Un rol del sistema (GET /admin/roles) */
export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  userCount: number;
}

// ── Usuarios ───────────────────────────────────────────────────────────────

/** Un usuario del sistema (GET /admin/users) */
export interface UserItem {
  id: string;
  name: string;
  email: string;
  role: { id: string; name: string };
  createdAt?: string;
}
