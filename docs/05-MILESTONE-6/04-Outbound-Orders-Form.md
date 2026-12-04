# 📤 Formulario de Orden de Salida — `/backoffice/inventory/orders/outbound`

## 📌 Propósito

Permitir al personal de operaciones **registrar una salida/consumo** de producto. **Característica crítica**: muestra el stock disponible actual **antes** de que el usuario envíe, para evitar pedidos que excedan el inventario.

---

## 🎯 Comportamiento Esperado

1. **Selector de Producto**: Dropdown con todos los productos
2. **Stock Disponible (Reactivo)**: Al seleccionar producto, muestra stock actual
3. **Campo de Cantidad**: Input número positivo
4. **Validación Visual**: Advertencia en cliente si cantidad > stock
5. **Notas (Opcional)**: Campo de texto con límite
6. **Envío**: POST a `/inventory/orders/outbound`
7. **Éxito**: Confirmación, formulario limpio
8. **Error 400** (stock insuficiente): Muestra mensaje de API inline junto al campo de cantidad

---

## 📋 Estructura de Datos

```typescript
// Request: POST /inventory/orders/outbound
{
  "product_id": "prod-001",
  "quantity": 10,  // No puede exceder current_stock
  "notes": "Consumo para paciente #PAC-123"
}

// Response 200:
{
  "id": "order-456",
  "product_id": "prod-001",
  "product_name": "Morfina 10mg",
  "quantity": 10,
  "order_type": "outbound",
  "created_at": "2024-12-15T11:00:00Z",
  "created_by": "user-uuid-001",
  "notes": "Consumo para paciente #PAC-123"
}

// Error 400 (stock insuficiente):
{
  "detail": "Stock insuficiente. Disponible: 5, solicitado: 10"
}
```

---

## 🏗️ Componentes

### **Layout (app/inventory/orders/outbound/page.tsx)**

```typescript
// app/inventory/orders/outbound/page.tsx
'use client';

import ProtectedRoute from '../../components/ProtectedRoute';
import OutboundForm from './components/OutboundForm';

export default function OutboundOrderPage() {
  return (
    <ProtectedRoute>
      <div className="p-6 max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-2 text-gray-900">Registrar Salida</h1>
        <p className="text-gray-600 mb-6">
          Registra una salida, consumo o uso de producto. El sistema validará que haya stock suficiente.
        </p>

        <OutboundForm />

        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Recordatorio:</strong> El formulario mostrará el stock disponible cuando selecciones
            un producto. Si intentas registrar más de lo disponible, verás un mensaje de error.
          </p>
        </div>
      </div>
    </ProtectedRoute>
  );
}
```

### **Formulario (components/OutboundForm.tsx)**

Este es el componente más complejo porque debe:
1. Cargar productos
2. **Reaccionar** cuando cambia la selección de producto (fetch stock)
3. Validar cantidad vs stock ANTES de envío
4. Mostrar advertencia si hay exceso
5. Manejar error 400 de API (stock insuficiente)

```typescript
// app/inventory/orders/outbound/components/OutboundForm.tsx
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  getProducts,
  getProductById,
  createOutboundOrder,
} from '@/lib/inventory';

type Product = {
  id: string;
  name: string;
  code: string;
  current_stock: number;
  unit: string;
};

export default function OutboundForm() {
  // Form State
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [notes, setNotes] = useState('');

  // Product State
  const [products, setProducts] = useState<Product[]>([]);
  const [currentStock, setCurrentStock] = useState<number | null>(null);

  // UI State
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fetchingStock, setFetchingStock] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [stockWarning, setStockWarning] = useState(false);

  const searchParams = useSearchParams();
  const preSelectedProductId = searchParams?.get('product');

  // Cargar lista de productos al montar
  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        const data = await getProducts();
        setProducts(data);

        // Pre-seleccionar si viene de la lista de productos
        if (preSelectedProductId) {
          setProductId(preSelectedProductId);
        }
      } catch (error) {
        setErrorMessage(`Error cargando productos: ${error.message}`);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, [preSelectedProductId]);

  // Reaccionar al cambio de producto: fetch stock actual
  const handleProductChange = useCallback(
    async (newProductId: string) => {
      setProductId(newProductId);
      setQuantity(''); // Limpiar cantidad al cambiar producto
      setStockWarning(false);
      setErrorMessage(''); // Limpiar errores anteriores

      if (!newProductId) {
        setCurrentStock(null);
        return;
      }

      try {
        setFetchingStock(true);
        const product = await getProductById(newProductId);
        setCurrentStock(product.current_stock);
      } catch (error) {
        setErrorMessage(`Error cargando stock: ${error.message}`);
        setCurrentStock(null);
      } finally {
        setFetchingStock(false);
      }
    },
    []
  );

  // Validar cantidad vs stock en CLIENTE (advertencia)
  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const qty = e.target.value;
    setQuantity(qty);

    // Validar si cantidad > stock disponible
    if (currentStock !== null && qty) {
      const qtyNum = Number(qty);
      setStockWarning(qtyNum > currentStock);
    } else {
      setStockWarning(false);
    }
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    // Validación básica
    if (!productId || !quantity) {
      setErrorMessage('Por favor rellena todos los campos obligatorios');
      return;
    }

    const qty = Number(quantity);
    if (isNaN(qty) || qty <= 0) {
      setErrorMessage('La cantidad debe ser un número mayor a 0');
      return;
    }

    if (notes.length > 500) {
      setErrorMessage('Las notas no pueden exceder 500 caracteres');
      return;
    }

    try {
      setSubmitting(true);
      const order = await createOutboundOrder(productId, qty, notes || undefined);

      // Éxito
      setSuccessMessage(
        `✅ Salida registrada exitosamente. Orden #${order.id}. ${qty} ${order.product_name} dadas de salida.`
      );

      // Limpiar formulario
      setProductId(preSelectedProductId || '');
      setQuantity('');
      setNotes('');
      setCurrentStock(null);
      setStockWarning(false);

      // Limpiar mensaje de éxito después de 5 segundos
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (error) {
      // Error de API (400, 500, etc.)
      setErrorMessage(`❌ ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className="text-center py-12">Cargando productos...</div>;
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6">
      {/* Error Message */}
      {errorMessage && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {errorMessage}
        </div>
      )}

      {/* Success Message */}
      {successMessage && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
          {successMessage}
        </div>
      )}

      {/* Producto */}
      <div className="mb-6">
        <label htmlFor="productId" className="block text-sm font-medium text-gray-700 mb-2">
          Producto <span className="text-red-500">*</span>
        </label>
        <select
          id="productId"
          value={productId}
          onChange={(e) => handleProductChange(e.target.value)}
          disabled={submitting}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
          required
        >
          <option value="">--- Selecciona un producto ---</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.code})
            </option>
          ))}
        </select>
        <p className="text-xs text-gray-500 mt-1">
          Selecciona el producto que vas a dar de salida.
        </p>
      </div>

      {/* Stock Disponible (Reactivo) */}
      {productId && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          {fetchingStock ? (
            <p className="text-blue-700">Cargando stock...</p>
          ) : currentStock !== null ? (
            <div className="flex justify-between items-center">
              <span className="text-blue-700 font-medium">Stock Disponible</span>
              <span className="text-2xl font-bold text-blue-900">
                {currentStock}
              </span>
            </div>
          ) : (
            <p className="text-blue-700">No se pudo cargar el stock.</p>
          )}
        </div>
      )}

      {/* Cantidad */}
      <div className="mb-6">
        <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-2">
          Cantidad <span className="text-red-500">*</span>
        </label>
        <input
          id="quantity"
          type="number"
          value={quantity}
          onChange={handleQuantityChange}
          disabled={submitting || !productId}
          placeholder="Ej: 10"
          min="1"
          step="1"
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:border-transparent disabled:bg-gray-100 ${
            stockWarning
              ? 'border-orange-300 focus:ring-orange-500'
              : 'border-gray-300 focus:ring-blue-500'
          }`}
          required
        />

        {/* Advertencia de Stock */}
        {stockWarning && currentStock !== null && quantity && (
          <div className="mt-2 p-3 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-2">
            <span className="text-orange-600 font-bold">⚠️</span>
            <p className="text-sm text-orange-700">
              <strong>Advertencia:</strong> Intentas registrar {quantity} unidades pero solo hay{' '}
              <strong>{currentStock}</strong> disponibles. Si envías, la API rechazará la solicitud.
            </p>
          </div>
        )}

        <p className="text-xs text-gray-500 mt-1">
          Cantidad de unidades a dar de salida.
        </p>
      </div>

      {/* Notas */}
      <div className="mb-6">
        <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
          Notas (Opcional)
        </label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          disabled={submitting}
          placeholder="Ej: Consumo para paciente #PAC-123, Lote #BC123456"
          maxLength={500}
          rows={4}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 resize-none"
        />
        <p className="text-xs text-gray-500 mt-1">
          {notes.length}/500 caracteres. Información adicional sobre la salida.
        </p>
      </div>

      {/* Botones */}
      <div className="flex gap-3 pt-4">
        <button
          type="submit"
          disabled={submitting || loading || !productId}
          className="flex-1 px-6 py-3 bg-orange-500 text-white font-medium rounded-lg hover:bg-orange-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
        >
          {submitting ? 'Registrando...' : 'Registrar Salida'}
        </button>
        <a
          href="/backoffice/inventory/products"
          className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 transition text-center"
        >
          Cancelar
        </a>
      </div>
    </form>
  );
}
```

---

## 🎨 Estados Visuales

| Estado | Aparencia |
|--------|-----------|
| **Normal** | Input gris estándar |
| **Enfocado** | Borde azul + ring azul |
| **Advertencia** | Borde naranja, box naranja con ⚠️ |
| **Stock bajo** | Box naranja: "⚠️ Intentas registrar X, disponible Y" |
| **Error API** | Box roja en la parte superior con mensaje |

---

## 🔄 Flujo Reactivo

```
1. Usuario selecciona producto → handleProductChange()
   ↓
2. Fetch GET /inventory/products/{id} para stock actual
   ↓
3. Muestra: "Stock Disponible: 50"
   ↓
4. Usuario entra cantidad (ej: 60)
   ↓
5. handleQuantityChange() compara 60 > 50
   ↓
6. Muestra advertencia naranja: "⚠️ Solo hay 50 disponibles"
   ↓
7. Usuario puede:
   a) Corregir a cantidad válida (<= 50) → Advertencia desaparece
   b) Intentar enviar igual → API responde 400
      → "Stock insuficiente. Disponible: 50, solicitado: 60"
      → Muestra error en rojo en el formulario
```

---

## ✅ Criterios de Aceptación

- [ ] Formulario carga lista de productos correctamente
- [ ] Al seleccionar producto, automáticamente carga y muestra stock disponible
- [ ] Stock se actualiza reactivamente si cambias de producto
- [ ] Si cantidad > stock disponible, muestra advertencia naranja ANTES de envío
- [ ] Validación en cliente previene envío inválido
- [ ] POST a `/inventory/orders/outbound` se envía con estructura correcta
- [ ] Éxito (200): muestra confirmación con ID de orden
- [ ] Error (400): muestra mensaje de API legible (ej: "Stock insuficiente...")
- [ ] Formulario se limpia tras envío exitoso y stock se resetea
- [ ] Notas son opcionales pero limitan a 500 caracteres
- [ ] Botón "Cancelar" vuelve a lista de productos
- [ ] Redirige a login si no está autenticado
- [ ] Pre-selecciona producto si viene con `?product=prod-001`

---

## 🚀 Próximos Pasos

1. Crear componentes en `/uis/backoffice/app/inventory/orders/outbound/`
2. Integrar con `lib/inventory.ts` (especialmente `getProductById()`)
3. Probar flujo reactivo con API backend
4. Validar error handling con API caída
5. Verificar advertencia de stock funciona correctamente
6. Testear error 400 desde API (stock insuficiente)

---

**Última Actualización**: Diciembre 2024  
**Responsable**: Frontend Team
