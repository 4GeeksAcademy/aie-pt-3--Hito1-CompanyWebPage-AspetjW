# 📥 Formulario de Orden de Entrada — `/backoffice/inventory/orders/inbound`

## 📌 Propósito

Permitir al personal de operaciones **registrar una entrega recibida** de producto. Envía `POST /inventory/orders/inbound` con producto, cantidad y notas opcionales.

---

## 🎯 Comportamiento Esperado

1. **Selector de Producto**: Dropdown con todos los productos (por nombre, no ID)
2. **Campo de Cantidad**: Input número positivo
3. **Notas (Opcional)**: Campo de texto con límite de caracteres
4. **Validación en Cliente**:
   - Producto: obligatorio
   - Cantidad: > 0 y es número
5. **Envío**: POST a `/inventory/orders/inbound`
6. **Éxito**: Mostrar confirmación, limpiar formulario
7. **Error**: Mostrar mensaje de API (ej: "Producto no encontrado")

---

## 📋 Estructura de Datos

```typescript
// Request: POST /inventory/orders/inbound
{
  "product_id": "prod-001",
  "quantity": 50,
  "notes": "Entrega de Boehringer Ingelheim. Lote #BC123456"
}

// Response 200:
{
  "id": "order-123",
  "product_id": "prod-001",
  "product_name": "Morfina 10mg",
  "quantity": 50,
  "order_type": "inbound",
  "created_at": "2024-12-15T10:30:00Z",
  "created_by": "user-uuid-001",
  "notes": "Entrega de Boehringer Ingelheim..."
}

// Error 400:
{
  "detail": "Producto no encontrado con ID: prod-999"
}
```

---

## 🏗️ Componentes

### **Layout (app/inventory/orders/inbound/page.tsx)**

```typescript
// app/inventory/orders/inbound/page.tsx
'use client';

import ProtectedRoute from '../../components/ProtectedRoute';
import InboundForm from './components/InboundForm';

export default function InboundOrderPage() {
  return (
    <ProtectedRoute>
      <div className="p-6 max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-2 text-gray-900">Registrar Entrada</h1>
        <p className="text-gray-600 mb-6">
          Registra una entrega recibida de producto. Los datos se sincronizarán con el inventario.
        </p>

        <InboundForm />

        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Consejo:</strong> Puedes volver a la{' '}
            <a href="/backoffice/inventory/products" className="font-semibold underline">
              lista de productos
            </a>{' '}
            para registrar entrada de un producto específico.
          </p>
        </div>
      </div>
    </ProtectedRoute>
  );
}
```

### **Formulario (components/InboundForm.tsx)**

```typescript
// app/inventory/orders/inbound/components/InboundForm.tsx
'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { getProducts, createInboundOrder } from '@/lib/inventory';

type Product = {
  id: string;
  name: string;
  code: string;
  current_stock: number;
  unit: string;
};

export default function InboundForm() {
  // Form State
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [notes, setNotes] = useState('');

  // UI State
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [products, setProducts] = useState<Product[]>([]);

  const searchParams = useSearchParams();
  const preSelectedProductId = searchParams?.get('product');

  // Cargar productos al montar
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
      const order = await createInboundOrder(productId, qty, notes || undefined);

      // Éxito
      setSuccessMessage(
        `✅ Entrada registrada exitosamente. Orden #${order.id}. ${qty} ${order.product_name} recibidas.`
      );

      // Limpiar formulario
      setProductId(preSelectedProductId || '');
      setQuantity('');
      setNotes('');

      // Limpiar mensaje de éxito después de 5 segundos
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (error) {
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
          onChange={(e) => setProductId(e.target.value)}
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
          Selecciona el producto que se recibió en esta entrada.
        </p>
      </div>

      {/* Cantidad */}
      <div className="mb-6">
        <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-2">
          Cantidad <span className="text-red-500">*</span>
        </label>
        <input
          id="quantity"
          type="number"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          disabled={submitting}
          placeholder="Ej: 50"
          min="1"
          step="1"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
          required
        />
        <p className="text-xs text-gray-500 mt-1">
          Cantidad de unidades recibidas.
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
          placeholder="Ej: Lote #BC123456, Proveedor: Boehringer Ingelheim"
          maxLength={500}
          rows={4}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 resize-none"
        />
        <p className="text-xs text-gray-500 mt-1">
          {notes.length}/500 caracteres. Información adicional sobre la entrega.
        </p>
      </div>

      {/* Botones */}
      <div className="flex gap-3 pt-4">
        <button
          type="submit"
          disabled={submitting || loading}
          className="flex-1 px-6 py-3 bg-green-500 text-white font-medium rounded-lg hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
        >
          {submitting ? 'Registrando...' : 'Registrar Entrada'}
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

## 🎨 Estilos Tailwind v4

| Elemento | Clases |
|----------|--------|
| **Input Enfocado** | `focus:ring-2 focus:ring-blue-500 focus:border-transparent` |
| **Botón Primario** | `bg-green-500 hover:bg-green-600` |
| **Botón Secundario** | `bg-gray-200 hover:bg-gray-300` |
| **Error** | `bg-red-50 border-red-200 text-red-700` |
| **Éxito** | `bg-green-50 border-green-200 text-green-700` |

---

## ⚠️ Validaciones

### **En Cliente**

```typescript
// 1. Producto: obligatorio
if (!productId) setErrorMessage('Producto es obligatorio');

// 2. Cantidad: número > 0
if (isNaN(qty) || qty <= 0) {
  setErrorMessage('Cantidad debe ser > 0');
}

// 3. Notas: máximo 500 caracteres
if (notes.length > 500) {
  setErrorMessage('Notas no pueden exceder 500 caracteres');
}
```

### **En Servidor (API FastAPI)**

La API valida:
- Producto existe en DB
- Cantidad es número positivo
- Notas cumplen formato

---

## 🔄 Flujo de Éxito

```
1. Usuario selecciona producto y cantidad
2. Hace clic en "Registrar Entrada"
3. createInboundOrder() envía POST a API
4. API valida y crea registro en DB
5. Componente recibe respuesta 200 con ID de orden
6. Muestra: "✅ Entrada registrada. Orden #order-123"
7. Limpia formulario automáticamente
8. Mensaje de éxito desaparece tras 5 segundos
```

---

## 🔄 Flujo de Error

```
1. Usuario envía formulario
2. createInboundOrder() envía POST a API
3. API responde con 400: { "detail": "Producto no encontrado" }
4. lib/inventory.ts extrae el mensaje
5. Componente captura error y muestra: "❌ Producto no encontrado"
6. Usuario ve el error en rojo, puede corregir y reintentar
```

---

## ✅ Criterios de Aceptación

- [ ] Formulario carga lista de productos correctamente
- [ ] Selector pre-carga producto si viene con `?product=prod-001`
- [ ] Validación en cliente previene envío inválido
- [ ] POST a `/inventory/orders/inbound` se envía con estructura correcta
- [ ] Éxito (200): muestra confirmación con ID de orden
- [ ] Error (400/500): muestra mensaje de API legible
- [ ] Formulario se limpia tras envío exitoso
- [ ] Notas son opcionales pero limitan a 500 caracteres
- [ ] Botón "Cancelar" vuelve a lista de productos
- [ ] Redirige a login si no está autenticado

---

## 🚀 Próximos Pasos

1. Crear componentes en `/uis/backoffice/app/inventory/orders/inbound/`
2. Integrar con `lib/inventory.ts`
3. Probar con API backend
4. Validar error handling con API caída
5. Verificar flujo pre-selección desde lista de productos

---

**Última Actualización**: Diciembre 2024  
**Responsable**: Frontend Team
