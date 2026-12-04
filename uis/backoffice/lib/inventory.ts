/**
 * Módulo de integración con la API de Inventario
 * Centraliza todas las llamadas a endpoints /inventory
 * Maneja autenticación (Bearer token) y errores explícitamente
 */

import {
  MedicalSupply,
  SupplyOrder,
  InboundOrderCreate,
  OutboundOrderCreate,
  ApiError,
} from "@/types/inventory";

const API_URL = process.env.NEXT_PUBLIC_INVENTORY_API_URL || "http://localhost:8000";
const TOKEN = process.env.NEXT_PUBLIC_AUTH_TOKEN || "user-uuid-123";

// Header de autenticación reutilizable
const getAuthHeader = () => ({
  Authorization: `Bearer ${TOKEN}`,
  "Content-Type": "application/json",
});

/**
 * Función auxiliar para manejar respuestas de API
 * Extrae mensajes de error del cuerpo de la respuesta
 */
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorMessage = `HTTP ${response.status}`;
    try {
      const errorBody: ApiError = await response.json();
      errorMessage = errorBody.detail || errorMessage;
    } catch {
      // Si no es JSON válido, mantener el mensaje genérico
    }
    throw new Error(errorMessage);
  }
  return response.json() as Promise<T>;
}

/**
 * GET /inventory/products
 * Obtener todos los suministros médicos con su stock actual
 */
export async function getProducts(): Promise<MedicalSupply[]> {
  const response = await fetch(`${API_URL}/inventory/products`, {
    method: "GET",
    headers: getAuthHeader(),
  });
  return handleResponse<MedicalSupply[]>(response);
}

/**
 * GET /inventory/orders
 * Obtener historial de todas las órdenes (entradas + salidas)
 */
export async function getOrders(): Promise<SupplyOrder[]> {
  const response = await fetch(`${API_URL}/inventory/orders`, {
    method: "GET",
    headers: getAuthHeader(),
  });
  return handleResponse<SupplyOrder[]>(response);
}

/**
 * POST /inventory/orders/inbound
 * Registrar una nueva recepción de suministros
 * @throws Error con mensaje legible de la API si falla
 */
export async function createInboundOrder(
  payload: InboundOrderCreate
): Promise<SupplyOrder> {
  const response = await fetch(`${API_URL}/inventory/orders/inbound`, {
    method: "POST",
    headers: getAuthHeader(),
    body: JSON.stringify(payload),
  });
  return handleResponse<SupplyOrder>(response);
}

/**
 * POST /inventory/orders/outbound
 * Registrar un nuevo consumo/salida de suministros
 * @throws Error con mensaje legible de la API si falla (ej: stock insuficiente)
 */
export async function createOutboundOrder(
  payload: OutboundOrderCreate
): Promise<SupplyOrder> {
  const response = await fetch(`${API_URL}/inventory/orders/outbound`, {
    method: "POST",
    headers: getAuthHeader(),
    body: JSON.stringify(payload),
  });
  return handleResponse<SupplyOrder>(response);
}

/**
 * Obtener stock actual de un producto específico
 * Útil para mostrar stock disponible en formularios
 */
export async function getProductStock(productId: string): Promise<number> {
  const products = await getProducts();
  const product = products.find((p) => p.id === productId);
  return product?.stockActual ?? 0;
}
