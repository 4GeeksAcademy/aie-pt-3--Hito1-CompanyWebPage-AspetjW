# 📦 Página de Productos — `/backoffice/inventory/products`

## 📌 Propósito

Mostrar lista completa de productos con **stock actual** y **indicadores visuales** de nivel de existencias. Permite acceso rápido a formularios de entrada/salida por producto.

---

## 🎯 Comportamiento Esperado

1. **Carga inicial**: Obtiene `GET /inventory/products` y muestra todos los productos
2. **Stock actual**: Cada fila muestra `current_stock` del producto
3. **Indicadores**: Color/icono que distingue:
   - 🟢 **Stock Saludable**: > 50% de `max_stock`
   - 🟡 **Stock Bajo**: Entre 20-50% de `max_stock`
   - 🔴 **Stock Crítico**: < 20% de `max_stock` (o < `min_stock`)
4. **Acciones**: Botones para crear orden de entrada/salida directo desde cada fila
5. **Error Handling**: Si API falla, mostrar mensaje de error legible

---

## 📋 Estructura de Datos

```typescript
// Respuesta de GET /inventory/products
{
  "products": [
    {
      "id": "prod-001",
      "name": "Morfina 10mg",           // Campo BRIEFING
      "code": "MOR-10",                 // SKU del producto
      "current_stock": 150,             // Stock actual
      "unit": "ampoules",               // Unidad (caja, ampoule, etc.)
      "min_stock": 50,                  // Umbral mínimo
      "max_stock": 500                  // Capacidad máxima
    },
    {
      "id": "prod-002",
      "name": "Ibuprofeno 400mg",
      "code": "IBU-400",
      "current_stock": 10,              // ⚠️ BAJO
      "unit": "tablets",
      "min_stock": 100,
      "max_stock": 1000
    }
  ]
}
```

---

## 🎨 Layout y Componentes

### **Estructura de Archivo**

```
app/inventory/products/
├── page.tsx                 ← Componente Server (carga inicial)
├── layout.tsx               ← (Si aplica, compartir con orders/)
└── components/
    ├── ProductCard.tsx      ← Tarjeta individual
    └── StockIndicator.tsx   ← Icono/color de stock
```

### **ProductList (page.tsx)**

```typescript
// app/inventory/products/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { getProducts } from '@/lib/inventory';
import ProductCard from './components/ProductCard';
import ProtectedRoute from '../components/ProtectedRoute';

type Product = {
  id: string;
  name: string;
  code: string;
  current_stock: number;
  unit: string;
  min_stock?: number;
  max_stock?: number;
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    async function fetchProducts() {
      try {
        const data = await getProducts();
        setProducts(data);
        setErrorMessage('');
      } catch (error) {
        setErrorMessage(`Error cargando productos: ${error.message}`);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  return (
    <ProtectedRoute>
      <div className="p-6 max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-2 text-gray-900">Inventario de Productos</h1>
        <p className="text-gray-600 mb-6">
          Gestiona el stock disponible. Haz clic en un producto para registrar entrada o salida.
        </p>

        {errorMessage && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {errorMessage}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Cargando productos...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">No hay productos disponibles.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
```

### **ProductCard (components/ProductCard.tsx)**

```typescript
// app/inventory/products/components/ProductCard.tsx
import Link from 'next/link';
import StockIndicator from './StockIndicator';
import type { FC } from 'react';

type Product = {
  id: string;
  name: string;
  code: string;
  current_stock: number;
  unit: string;
  min_stock?: number;
  max_stock?: number;
};

type Props = { product: Product };

const ProductCard: FC<Props> = ({ product }) => {
  const stockPercent = product.max_stock
    ? (product.current_stock / product.max_stock) * 100
    : 100;

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 border-l-4 border-blue-500">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900">{product.name}</h2>
          <p className="text-sm text-gray-500">Código: {product.code}</p>
        </div>
        <StockIndicator currentStock={product.current_stock} maxStock={product.max_stock} />
      </div>

      {/* Stock Info */}
      <div className="mb-4">
        <div className="flex justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Stock Actual</span>
          <span className="text-lg font-bold text-gray-900">
            {product.current_stock} {product.unit}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all ${
              stockPercent > 50 ? 'bg-green-500' : stockPercent > 20 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
            style={{ width: `${Math.min(stockPercent, 100)}%` }}
          />
        </div>

        {/* Min/Max Info */}
        {product.min_stock && product.max_stock && (
          <p className="text-xs text-gray-500 mt-2">
            Mín: {product.min_stock} | Máx: {product.max_stock}
          </p>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <Link
          href={`/backoffice/inventory/orders/inbound?product=${product.id}`}
          className="flex-1 px-3 py-2 bg-green-500 text-white rounded-md text-sm font-medium hover:bg-green-600 transition text-center"
        >
          + Entrada
        </Link>
        <Link
          href={`/backoffice/inventory/orders/outbound?product=${product.id}`}
          className="flex-1 px-3 py-2 bg-orange-500 text-white rounded-md text-sm font-medium hover:bg-orange-600 transition text-center"
        >
          - Salida
        </Link>
      </div>
    </div>
  );
};

export default ProductCard;
```

### **StockIndicator (components/StockIndicator.tsx)**

```typescript
// app/inventory/products/components/StockIndicator.tsx
import type { FC } from 'react';

type Props = {
  currentStock: number;
  maxStock?: number;
};

const StockIndicator: FC<Props> = ({ currentStock, maxStock }) => {
  if (!maxStock) {
    return <div className="text-gray-400">─</div>;
  }

  const percent = (currentStock / maxStock) * 100;

  if (percent > 50) {
    return (
      <div className="flex items-center gap-2">
        <div className="w-4 h-4 bg-green-500 rounded-full" />
        <span className="text-xs font-medium text-green-700">Saludable</span>
      </div>
    );
  }

  if (percent > 20) {
    return (
      <div className="flex items-center gap-2">
        <div className="w-4 h-4 bg-yellow-500 rounded-full" />
        <span className="text-xs font-medium text-yellow-700">Bajo</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <div className="w-4 h-4 bg-red-500 rounded-full" />
      <span className="text-xs font-medium text-red-700">Crítico</span>
    </div>
  );
};

export default StockIndicator;
```

---

## 🔗 Integración con Formularios

### **Pre-selección de Producto**

Los botones de entrada/salida pasan el ID del producto como query param:

```
Entrada: /backoffice/inventory/orders/inbound?product=prod-001
Salida:  /backoffice/inventory/orders/outbound?product=prod-001
```

**En el formulario**, leer y pre-cargar:

```typescript
const { searchParams } = useSearchParams();
const preSelectedProductId = searchParams?.get('product');

useEffect(() => {
  if (preSelectedProductId) {
    setProductId(preSelectedProductId);
  }
}, [preSelectedProductId]);
```

---

## 🎨 Estilos Tailwind v4

### **Colores y Clases**

| Estado | Color | Clase Tailwind |
|--------|-------|---|
| **Stock Saludable** | Verde | `bg-green-500`, `text-green-700` |
| **Stock Bajo** | Amarillo | `bg-yellow-500`, `text-yellow-700` |
| **Stock Crítico** | Rojo | `bg-red-500`, `text-red-700` |

### **Responsive**

- Mobile: Grid de 1 columna (`grid-cols-1`)
- Tablet: Grid de 2 columnas (`md:grid-cols-2`)
- Desktop: Grid de 3 columnas (`lg:grid-cols-3`)

---

## ⚠️ Error Handling

### **Si la API falla**

```typescript
try {
  const data = await getProducts();
  setProducts(data);
} catch (error) {
  setErrorMessage(`Error cargando productos: ${error.message}`);
  // Mostrar en UI:
  // ❌ Error cargando productos: Stock insuficiente...
}
```

### **Si la lista está vacía**

```typescript
{products.length === 0 ? (
  <div className="text-center py-12">
    <p className="text-gray-500">No hay productos disponibles.</p>
  </div>
) : (
  // Mostrar grid de productos
)}
```

---

## ✅ Criterios de Aceptación

- [ ] Carga datos reales desde `GET /inventory/products`
- [ ] Muestra nombre, código, stock actual y unidad
- [ ] Indicadores de color/icono funcionan correctamente:
  - 🟢 Stock > 50% máximo
  - 🟡 Stock 20-50% máximo
  - 🔴 Stock < 20% máximo
- [ ] Barra de progreso visual del stock
- [ ] Botones de entrada/salida navegan con product ID en query param
- [ ] Error handling muestra mensaje legible si API falla
- [ ] Responsive en mobile, tablet y desktop
- [ ] Protegido por autenticación (redirige a login si no hay token)

---

## 🚀 Próximos Pasos

1. Crear componentes en `/uis/backoffice/app/inventory/products/`
2. Integrar con `lib/inventory.ts`
3. Probar con API backend en `http://localhost:8000`
4. Verificar indicadores de stock funcionan correctamente
5. Validar redirección a formularios de entrada/salida

---

**Última Actualización**: Diciembre 2024  
**Responsable**: Frontend Team
