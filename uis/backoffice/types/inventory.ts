/**
 * Tipos para el módulo de Inventario de HealthCore
 * Modelos de suministros médicos y órdenes
 */

export interface MedicalSupply {
  id: string;
  nombre: string;
  categoria: string;
  precioUnitario: number;
  unidadMedida: string;
  stockMinimo: number;
  stockActual: number;
}

export interface SupplyOrder {
  id: string;
  idProducto: string;
  nombreProducto: string;
  cantidad: number;
  tipoOrden: "inbound" | "outbound";
  fechaCreacion: string; // ISO date
  usuarioCreador: string;
  notas?: string;
}

export interface InboundOrderCreate {
  idProducto: string;
  cantidad: number;
  notas?: string;
}

export interface OutboundOrderCreate {
  idProducto: string;
  cantidad: number;
  notas?: string;
}

export interface ApiError {
  detail: string;
}
