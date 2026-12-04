# 🔌 Integración con API de Inventario

## 📌 Propósito

Centralizar **todas** las llamadas HTTP a los endpoints `/inventory` del backend FastAPI en un módulo único (`lib/inventory.ts`). Esto garantiza:
- ✅ Headers de autenticación automáticos en cada petición
- ✅ Gestión centralizada de errores (extrae mensajes legibles)
- ✅ Tipado TypeScript en inputs/outputs
- ✅ No hay `fetch` directo en componentes

---

## 🏗️ Estructura de `lib/inventory.ts`

```typescript
// lib/inventory.ts

type InventoryProduct = {
  id: string;
  name: string;
  code: string;
  current_stock: number;
  unit: string;
  min_stock?: number;
  max_stock?: number;
};

type InventoryOrder = {
  id: string;
  product_id: string;
  product_name: string; // Para evitar query adicional
  quantity: number;
  order_type: 'inbound' | 'outbound';
  created_at: string; // ISO 8601
  created_by: string; // user_uuid
  notes?: string;
};

type ApiError = {
  detail: string;
  code?: string;
};

// ============ Helpers ============

/**
 * Obtiene el token de autenticación del usuario actual.
 * Adaptar según dónde se almacene: localStorage, context, etc.
 */
function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('auth_token');
}

/**
 * Headers HTTP con autenticación automática.
 */
function getHeaders(token: string): HeadersInit {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  };
}

/**
 * Extrae mensaje de error de respuesta 4xx/5xx.
 * Prioriza: response.detail > response.message > status text genérico
 */
async function extractErrorMessage(response: Response): Promise<string> {
  try {
    const body = await response.json();
    return body.detail || body.message || `Error ${response.status}`;
  } catch {
    return `Error ${response.status}: ${response.statusText}`;
  }
}

// ============ Endpoints ============

/**
 * GET /inventory/products
 * Obtiene lista completa de productos con stock actual.
 */
export async function getProducts(): Promise<InventoryProduct[]> {
  const token = getAuthToken();
  if (!token) throw new Error('No authentication token found');

  const response = await fetch(`${process.env.NEXT_PUBLIC_INVENTORY_API_URL}/inventory/products`, {
    method: 'GET',
    headers: getHeaders(token),
  });

  if (!response.ok) {
    const error = await extractErrorMessage(response);
    throw new Error(error);
  }

  return response.json();
}

/**
 * POST /inventory/orders/inbound
 * Registra una orden de entrada (entrega recibida).
 *
 * @param productId - ID del producto
 * @param quantity - Cantidad recibida
 * @param notes - Notas opcionales sobre la entrega
 */
export async function createInboundOrder(
  productId: string,
  quantity: number,
  notes?: string
): Promise<InventoryOrder> {
  const token = getAuthToken();
  if (!token) throw new Error('No authentication token found');

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_INVENTORY_API_URL}/inventory/orders/inbound`,
    {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify({
        product_id: productId,
        quantity,
        notes,
      }),
    }
  );

  if (!response.ok) {
    const error = await extractErrorMessage(response);
    throw new Error(error);
  }

  return response.json();
}

/**
 * POST /inventory/orders/outbound
 * Registra una orden de salida (consumo o salida).
 *
 * @param productId - ID del producto
 * @param quantity - Cantidad salida (validar contra stock disponible en cliente)
 * @param notes - Notas opcionales
 */
export async function createOutboundOrder(
  productId: string,
  quantity: number,
  notes?: string
): Promise<InventoryOrder> {
  const token = getAuthToken();
  if (!token) throw new Error('No authentication token found');

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_INVENTORY_API_URL}/inventory/orders/outbound`,
    {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify({
        product_id: productId,
        quantity,
        notes,
      }),
    }
  );

  if (!response.ok) {
    const error = await extractErrorMessage(response);
    throw new Error(error);
  }

  return response.json();
}

/**
 * GET /inventory/orders
 * Obtiene todas las órdenes (entrada y salida).
 */
export async function getOrders(): Promise<InventoryOrder[]> {
  const token = getAuthToken();
  if (!token) throw new Error('No authentication token found');

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_INVENTORY_API_URL}/inventory/orders`,
    {
      method: 'GET',
      headers: getHeaders(token),
    }
  );

  if (!response.ok) {
    const error = await extractErrorMessage(response);
    throw new Error(error);
  }

  return response.json();
}

/**
 * GET /inventory/products/:productId
 * Obtiene un producto específico (útil para validar antes de salida).
 */
export async function getProductById(productId: string): Promise<InventoryProduct> {
  const token = getAuthToken();
  if (!token) throw new Error('No authentication token found');

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_INVENTORY_API_URL}/inventory/products/${productId}`,
    {
      method: 'GET',
      headers: getHeaders(token),
    }
  );

  if (!response.ok) {
    const error = await extractErrorMessage(response);
    throw new Error(error);
  }

  return response.json();
}
```

---

## 🔐 Autenticación

### **Lectura del Token**

El token se obtiene de:
```typescript
localStorage.getItem('auth_token')
```

**Adaptar según tu sistema actual**:
- Si usas **Context de React**: `const { token } = useAuth();`
- Si usas **Cookie HttpOnly**: Consultar en el middleware
- Si usas **Redux/Zustand**: `store.getState().auth.token`

### **Headers Automáticos**

Cada petición incluye:
```
Authorization: Bearer <token>
Content-Type: application/json
```

---

## ⚠️ Gestión de Errores

### **Extracción de Mensaje**

Cuando la API responde con 4xx/5xx, extraemos el mensaje:

```typescript
// Respuesta API típica (400 — stock insuficiente)
{
  "detail": "Stock insuficiente. Disponible: 50, solicitado: 100"
}

// Lo que extrae extractErrorMessage()
"Stock insuficiente. Disponible: 50, solicitado: 100"
```

### **En el Componente**

```typescript
try {
  await createOutboundOrder(productId, quantity, notes);
  // Éxito ✅
  setSuccessMessage('Orden creada exitosamente');
} catch (error) {
  // Error 💥
  setErrorMessage(error.message);
  // Muestra al usuario: "Stock insuficiente. Disponible: 50, solicitado: 100"
}
```

---

## 📦 Variables de Entorno

Crear `.env.local` en `/uis/backoffice/`:

```bash
# URL del backend de inventario
NEXT_PUBLIC_INVENTORY_API_URL=http://localhost:8000
```

**En producción**, cambiar a:
```bash
NEXT_PUBLIC_INVENTORY_API_URL=https://api.healthcore.com
```

---

## 🧪 Testing

### **Test Unitario de `getProducts`**

```typescript
// lib/inventory.test.ts
import { getProducts } from './inventory';

jest.mock('fetch');

describe('inventory.ts', () => {
  it('should fetch products with auth header', async () => {
    // Mock localStorage
    Storage.prototype.getItem = jest.fn(() => 'mock-token');

    // Mock fetch
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve([
          { id: '1', name: 'Product A', current_stock: 100 },
        ]),
      })
    );

    const products = await getProducts();

    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:8000/inventory/products',
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer mock-token',
        },
      }
    );
    expect(products).toHaveLength(1);
  });

  it('should throw error with API message on 400', async () => {
    Storage.prototype.getItem = jest.fn(() => 'mock-token');
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: false,
        status: 400,
        json: () => Promise.resolve({ detail: 'Invalid product ID' }),
      })
    );

    await expect(getProducts()).rejects.toThrow('Invalid product ID');
  });
});
```

---

## 🔄 Flujo de Integración en Componente

```typescript
// app/inventory/orders/inbound/components/InboundForm.tsx
'use client';

import { createInboundOrder, getProducts } from '@/lib/inventory';
import { useState, useEffect } from 'react';

export function InboundForm() {
  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Cargar productos al montar
  useEffect(() => {
    (async () => {
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (error) {
        setErrorMessage(`Error cargando productos: ${error.message}`);
      }
    })();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setLoading(true);

    try {
      await createInboundOrder(productId, Number(quantity));
      setSuccessMessage('✅ Orden de entrada creada exitosamente');
      setProductId('');
      setQuantity('');
    } catch (error) {
      // La API extrajo el mensaje en lib/inventory.ts
      setErrorMessage(`❌ ${error.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <select
        value={productId}
        onChange={(e) => setProductId(e.target.value)}
        required
      >
        <option value="">Selecciona producto...</option>
        {products.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>

      <input
        type="number"
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
        placeholder="Cantidad"
        required
      />

      {errorMessage && <div className="text-red-500">{errorMessage}</div>}
      {successMessage && <div className="text-green-500">{successMessage}</div>}

      <button type="submit" disabled={loading}>
        {loading ? 'Registrando...' : 'Registrar Entrada'}
      </button>
    </form>
  );
}
```

---

## 📚 Resumen de Funciones

| Función | Endpoint | Método | Autenticado |
|---------|----------|--------|------------|
| `getProducts()` | `GET /inventory/products` | GET | ✅ |
| `createInboundOrder()` | `POST /inventory/orders/inbound` | POST | ✅ |
| `createOutboundOrder()` | `POST /inventory/orders/outbound` | POST | ✅ |
| `getOrders()` | `GET /inventory/orders` | GET | ✅ |
| `getProductById()` | `GET /inventory/products/:id` | GET | ✅ |

---

## 🚀 Próximos Pasos

1. **Crear archivo**: `/uis/backoffice/lib/inventory.ts` con contenido arriba
2. **Crear tests**: `/uis/backoffice/lib/inventory.test.ts`
3. **Configurar env**: `.env.local` con `NEXT_PUBLIC_INVENTORY_API_URL`
4. **Verificar**: Que el backend en `services/` está en ejecución (`http://localhost:8000`)
5. **Usar en componentes**: Importar funciones, no llamar fetch directamente

---

**Última Actualización**: Diciembre 2024  
**Responsable**: Frontend Team
