# 📋 Página de Historial de Órdenes — `/backoffice/inventory/orders`

## 📌 Propósito

Mostrar lista completa de **todas las órdenes** (entrada y salida) del inventario. Es una página **read-only** de auditoría: sin editar, sin borrar, solo consulta.

---

## 🎯 Comportamiento Esperado

1. **Carga inicial**: Obtiene `GET /inventory/orders` y muestra todos los registros
2. **Distinción entrada/salida**: Color/icono diferente para entrada (🟢 entrada/📥) vs salida (🟠 salida/📤)
3. **Información por fila**:
   - Nombre del producto
   - Cantidad
   - Tipo de orden (entrada o salida)
   - Fecha/hora de creación
   - Usuario que creó (user_uuid)
4. **Paginación (opcional)**: Si hay muchos registros
5. **Read-only**: Sin acciones de editar/borrar
6. **Error Handling**: Si API falla, mostrar mensaje legible

---

## 📋 Estructura de Datos

```typescript
// Respuesta de GET /inventory/orders
{
  "orders": [
    {
      "id": "order-001",
      "product_id": "prod-001",
      "product_name": "Morfina 10mg",        // Ya incluido para evitar query adicional
      "quantity": 50,
      "order_type": "inbound",               // 'inbound' o 'outbound'
      "created_at": "2024-12-15T10:30:00Z",  // ISO 8601
      "created_by": "user-uuid-001",         // UUID del usuario
      "notes": "Lote #BC123456"
    },
    {
      "id": "order-002",
      "product_id": "prod-001",
      "product_name": "Morfina 10mg",
      "quantity": 10,
      "order_type": "outbound",              // ⚠️ Salida
      "created_at": "2024-12-15T11:00:00Z",
      "created_by": "user-uuid-002",
      "notes": "Consumo paciente #PAC-123"
    },
    // ... más órdenes
  ]
}
```

---

## 🏗️ Componentes

### **Layout (app/inventory/orders/page.tsx)**

```typescript
// app/inventory/orders/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { getOrders } from '@/lib/inventory';
import OrdersTable from './components/OrdersTable';
import ProtectedRoute from '../components/ProtectedRoute';

type Order = {
  id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  order_type: 'inbound' | 'outbound';
  created_at: string;
  created_by: string;
  notes?: string;
};

export default function OrdersHistoryPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    async function fetchOrders() {
      try {
        const data = await getOrders();
        setOrders(data);
        setErrorMessage('');
      } catch (error) {
        setErrorMessage(`Error cargando órdenes: ${error.message}`);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

  return (
    <ProtectedRoute>
      <div className="p-6 max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-2 text-gray-900">Historial de Órdenes</h1>
        <p className="text-gray-600 mb-6">
          Registro completo de todas las órdenes de entrada y salida. Esta es una vista de solo lectura
          para auditoría.
        </p>

        {errorMessage && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {errorMessage}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Cargando órdenes...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">No hay órdenes registradas aún.</p>
          </div>
        ) : (
          <OrdersTable orders={orders} />
        )}
      </div>
    </ProtectedRoute>
  );
}
```

### **Tabla de Órdenes (components/OrdersTable.tsx)**

```typescript
// app/inventory/orders/components/OrdersTable.tsx
import type { FC } from 'react';
import OrderTypeCell from './OrderTypeCell';
import TimestampCell from './TimestampCell';

type Order = {
  id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  order_type: 'inbound' | 'outbound';
  created_at: string;
  created_by: string;
  notes?: string;
};

type Props = {
  orders: Order[];
};

const OrdersTable: FC<Props> = ({ orders }) => {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          {/* Header */}
          <thead className="bg-gray-100 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">ID Orden</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Producto</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Cantidad</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Tipo</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Fecha/Hora</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Usuario</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Notas</th>
            </tr>
          </thead>

          {/* Body */}
          <tbody>
            {orders.map((order, idx) => (
              <tr
                key={order.id}
                className={`border-b border-gray-100 hover:bg-gray-50 ${
                  idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                }`}
              >
                {/* ID */}
                <td className="px-6 py-4 text-sm font-mono text-gray-700">
                  <code className="bg-gray-100 px-2 py-1 rounded">{order.id}</code>
                </td>

                {/* Producto */}
                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                  {order.product_name}
                </td>

                {/* Cantidad */}
                <td className="px-6 py-4 text-sm text-gray-700">
                  <span className="font-semibold">{order.quantity}</span>
                </td>

                {/* Tipo */}
                <td className="px-6 py-4 text-sm">
                  <OrderTypeCell orderType={order.order_type} />
                </td>

                {/* Fecha/Hora */}
                <td className="px-6 py-4 text-sm text-gray-600">
                  <TimestampCell timestamp={order.created_at} />
                </td>

                {/* Usuario */}
                <td className="px-6 py-4 text-sm font-mono text-gray-500">
                  {order.created_by.substring(0, 8)}...
                </td>

                {/* Notas */}
                <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate" title={order.notes}>
                  {order.notes ? order.notes : '(sin notas)'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer con resumen */}
      <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 text-sm text-gray-600">
        <p>
          Total: <strong>{orders.length} órdenes</strong> |
          Entradas: <strong>{orders.filter((o) => o.order_type === 'inbound').length}</strong> |
          Salidas: <strong>{orders.filter((o) => o.order_type === 'outbound').length}</strong>
        </p>
      </div>
    </div>
  );
};

export default OrdersTable;
```

### **Componente de Tipo (components/OrderTypeCell.tsx)**

```typescript
// app/inventory/orders/components/OrderTypeCell.tsx
import type { FC } from 'react';

type Props = {
  orderType: 'inbound' | 'outbound';
};

const OrderTypeCell: FC<Props> = ({ orderType }) => {
  if (orderType === 'inbound') {
    return (
      <div className="inline-flex items-center gap-2">
        <span className="inline-flex items-center justify-center w-6 h-6 bg-green-100 rounded-full">
          📥
        </span>
        <span className="font-medium text-green-700">Entrada</span>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2">
      <span className="inline-flex items-center justify-center w-6 h-6 bg-orange-100 rounded-full">
        📤
      </span>
      <span className="font-medium text-orange-700">Salida</span>
    </div>
  );
};

export default OrderTypeCell;
```

### **Componente de Timestamp (components/TimestampCell.tsx)**

```typescript
// app/inventory/orders/components/TimestampCell.tsx
import type { FC } from 'react';

type Props = {
  timestamp: string; // ISO 8601
};

const TimestampCell: FC<Props> = ({ timestamp }) => {
  const date = new Date(timestamp);

  // Formato: "15 dic 2024, 10:30 AM"
  const formatted = date.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const time = date.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="text-gray-700">
      <div className="font-medium">{formatted}</div>
      <div className="text-xs text-gray-500">{time}</div>
    </div>
  );
};

export default TimestampCell;
```

---

## 🎨 Estilos Tailwind v4

| Elemento | Clases |
|----------|--------|
| **Entrada** | `bg-green-100`, `📥`, `text-green-700` |
| **Salida** | `bg-orange-100`, `📤`, `text-orange-700` |
| **Row Hover** | `hover:bg-gray-50` |
| **Alternancia** | Filas pares: `bg-white`, impares: `bg-gray-50` |
| **Footer** | `bg-gray-50`, texto `text-gray-600` |

---

## 📊 Resumen de Datos

El footer de la tabla muestra:
```
Total: 42 órdenes | Entradas: 25 | Salidas: 17
```

---

## ✅ Criterios de Aceptación

- [ ] Carga datos reales desde `GET /inventory/orders`
- [ ] Muestra todas las columnas: ID, Producto, Cantidad, Tipo, Fecha/Hora, Usuario, Notas
- [ ] Distinción visual clara entre entrada (verde + 📥) y salida (naranja + 📤)
- [ ] Fecha/hora se formatea de forma legible (ej: "15 dic 2024, 10:30")
- [ ] Usuario se muestra acortado (primeros 8 caracteres + "...")
- [ ] Notas se truncan si son muy largas (con `title` para ver completas en hover)
- [ ] Footer muestra total, entrada, salida
- [ ] Error handling muestra mensaje legible si API falla
- [ ] Es read-only: sin botones de editar/borrar
- [ ] Redirige a login si no está autenticado
- [ ] Responsive en mobile (scroll horizontal si es necesario)

---

## 🚀 Próximos Pasos

1. Crear componentes en `/uis/backoffice/app/inventory/orders/`
2. Integrar con `lib/inventory.ts`
3. Probar con API backend
4. Validar formatting de timestamp
5. Verificar alternancia de colores en tabla

---

**Última Actualización**: Diciembre 2024  
**Responsable**: Frontend Team
