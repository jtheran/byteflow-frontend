/**
 * @module system.types
 * Contratos de datos para métricas de hardware/sistema (GET /module/system/metrics).
 * Fuente de verdad: response.data.report del backend.
 */

/** Información del sistema operativo */
export interface OsInfo {
  hostname: string;
  platform: string;
  distro: string;
  release: string;
  arch: string;
  uptimeSeconds: number;
  timezone: string;
}

/** Información del procesador */
export interface CpuInfo {
  manufacturer: string;
  brand: string;
  cores: number;
  physicalCores: number;
  speedGhz: number;
  usagePercent: number;
  perCorePercent: number[];
  temperatureAvgC: number | null;
}

/** Información de la memoria RAM */
export interface MemoryInfo {
  totalMb: number;
  usedMb: number;
  freeMb: number;
  usagePercent: number;
  swapTotalMb: number;
  swapUsedMb: number;
  swapUsagePercent: number;
}

/** Un disco / partición */
export interface DiskItem {
  mount: string;
  filesystem: string;
  type: string;
  sizeMb: number;
  usedMb: number;
  availableMb: number;
  usagePercent: number;
}

/** Información de red */
export interface NetworkInfo {
  interfaces: NetworkInterface[];
  latencyMs: number | null;
  hasGateway: boolean;
  isOnline: boolean;
}

/** Una interfaz de red */
export interface NetworkInterface {
  name: string;
  operstate: string;
  rxMBps: number;
  txMBps: number;
  rxTotalMb: number;
  txTotalMb: number;
}

/** Usuario que consulta */
export interface SystemUser {
  id: string;
  email: string;
}

/** Reporte completo de métricas */
export interface SystemReport {
  os: OsInfo;
  cpu: CpuInfo;
  memory: MemoryInfo;
  disk: DiskItem[];
  network: NetworkInfo;
  createdAt: string;
}

/** Respuesta completa de GET /module/system/metrics */
export interface SystemMetricsResponse {
  status: string;
  statusCode: number;
  message: string;
  data: {
    user: SystemUser;
    report: SystemReport;
  };
}
