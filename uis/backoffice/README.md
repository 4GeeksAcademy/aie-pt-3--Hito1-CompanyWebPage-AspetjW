# HealthCore Backoffice - Sistema de Gestión de Inventario de Suministros Médicos

**Hito 5**: Interfaz de gestión de inventario dentro del backoffice de HealthCore.

## 📋 Descripción

Este módulo proporciona una interfaz administrativa (`/uis/backoffice`) para que el personal de operaciones gestione el inventario de suministros médicos (jeringas, vendajes, medicamentos, etc.) sin usar Postman ni herramientas técnicas.

**Requisitos Implementados:**
- ✅ Página de productos con stock actual y indicadores visuales de nivel
- ✅ Formulario de recepción de suministros (orden de entrada)
- ✅ Formulario de consumo con validación de stock disponible (orden de salida)
- ✅ Página de historial de órdenes (solo lectura)
- ✅ Protección con autenticación (Bearer token)
- ✅ Manejo explícito de errores 400/500 de la API
- ✅ Integración centralizada en módulo `lib/inventory.ts`

---

## 🏗️ Arquitectura

### Stack
- **Frontend**: Next.js 14 (App Router) + React Hooks + TypeScript + Tailwind CSS v4
- **Backend**: FastAPI (Python 3.11+)
- **Autenticación**: Bearer token (simulado en dev, JWT en prod)
- **Styling**: Tailwind CSS v4 (cero CSS personalizado)

### Mapeo de Carpetas

```
uis/backoffice/
├── app/
│   ├── layout.tsx                 ← Layout principal + navegación
│   ├── globals.css                ← Estilos base
│   ├── page.tsx                   ← Dashboard/inicio
│   └── inventory/
│       ├── products/
│       │   └── page.tsx           ← Tabla de suministros
│       └── orders/
│           ├── page.tsx           ← Historial de órdenes
│           ├── inbound/
│           │   └── page.tsx       ← Formulario de recepción
│           └── outbound/
│               └── page.tsx       ← Formulario de consumo
├── lib/
│   └── inventory.ts               ← Cliente de API centralizado
├── types/
│   └── inventory.ts               ← Tipos TypeScript
├── .env.local                     ← Variables de entorno
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── README.md

services/api/
├── main.py                        ← Endpoints FastAPI
├── requirements.txt               ← Dependencias Python
└── [tests]/
```

---

## 🚀 Cómo Iniciar

### Requisitos Previos
- Node.js 18+
- Python 3.11+
- npm

### 1. Instalar Dependencias

**Backend (FastAPI):**
```bash
cd services/api
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate
pip install -r requirements.txt
```

**Frontend (Next.js):**
```bash
cd uis/backoffice
npm install
```

### 2. Variables de Entorno

**Frontend** (`uis/backoffice/.env.local`):
```env
NEXT_PUBLIC_INVENTORY_API_URL=http://localhost:8000
NEXT_PUBLIC_AUTH_TOKEN=user-uuid-123
```

### 3. Iniciar el Backend

```bash
cd services/api
python main.py
```

Debe escuchar en `http://localhost:8000`. Verifica:
```bash
curl http://localhost:8000/health
# Respuesta esperada: {"status":"ok","timestamp":"..."}
```

### 4. Iniciar el Frontend

```bash
cd uis/backoffice
npm run dev
```

Accede en `http://localhost:3000`

---

## 🔄 Flujo de Integración API

### Módulo `lib/inventory.ts`
Centraliza **todas** las llamadas HTTP a la API. Los componentes nunca llaman directamente a `fetch()`.

**Funciones Públicas:**

```typescript
// Lectura
getProducts(): Promise<MedicalSupply[]>
getOrders(): Promise<SupplyOrder[]>
getProductStock(productId: string): Promise<number>

// Escritura
createInboundOrder(payload: InboundOrderCreate): Promise<SupplyOrder>
createOutboundOrder(payload: OutboundOrderCreate): Promise<SupplyOrder>
```

**Manejo de Errores:**
- Respuestas `4xx` / `5xx` → extrae `detail` del JSON y lanza `Error`
- Componentes capturan el `Error` y muestran el mensaje al usuario
- Nunca silencian errores

### Ejemplo de Uso en Componente

```typescript
try {
  const result = await createOutboundOrder({
    idProducto: "supply-001",
    cantidad: 5,
    notas: "Consumo en consultorio",
  });
  setSuccess(`✓ Orden creada: ${result.id}`);
} catch (err) {
  setError(err instanceof Error ? err.message : "Error desconocido");
}
```

---

## 📄 Endpoints de API

### Autenticación
Todos los endpoints requieren:
```
Authorization: Bearer <token>
```

### GET /inventory/products
Obtiene lista de todos los suministros con su stock actual.

**Respuesta:**
```json
[
  {
    "id": "supply-001",
    "nombre": "Jeringa 10ml",
    "categoria": "Inyectables",
    "precioUnitario": 5.50,
    "unidadMedida": "unidad",
    "stockMinimo": 10,
    "stockActual": 45
  }
]
```

### GET /inventory/orders
Obtiene historial de todas las órdenes (entradas + salidas).

**Respuesta:**
```json
[
  {
    "id": "order-0001",
    "idProducto": "supply-001",
    "nombreProducto": "Jeringa 10ml",
    "cantidad": 20,
    "tipoOrden": "inbound",
    "fechaCreacion": "2026-12-04T10:30:00",
    "usuarioCreador": "user-uuid-123",
    "notas": "Envío de proveedor ABC"
  }
]
```

### POST /inventory/orders/inbound
Registra una nueva recepción de suministros.

**Payload:**
```json
{
  "idProducto": "supply-001",
  "cantidad": 20,
  "notas": "Envío de proveedor ABC"
}
```

**Respuesta (201):** SupplyOrder (igual a GET /orders)

**Error (400):**
```json
{
  "detail": "Producto 'invalid-id' no existe"
}
```

### POST /inventory/orders/outbound
Registra un nuevo consumo/salida de suministros.

**Payload:**
```json
{
  "idProducto": "supply-001",
  "cantidad": 5,
  "notas": "Consumo en consultorio 3"
}
```

**Respuesta (201):** SupplyOrder

**Error (400):**
```json
{
  "detail": "Stock insuficiente. Disponible: 10, Solicitado: 25"
}
```

---

## 🎨 Componentes y Vistas

### 1. **Dashboard** (`app/page.tsx`)
- Entrada principal del backoffice
- 4 tarjetas navegables:
  - Suministros (ver stock)
  - Recepción (registrar entrada)
  - Consumo (registrar salida)
  - Historial (ver órdenes)

### 2. **Tabla de Suministros** (`app/inventory/products/page.tsx`)
- Muestra todos los productos
- Indicadores visuales de stock:
  - 🔴 **Bajo**: `actual < mínimo`
  - 🟡 **Aviso**: `actual < (mínimo × 1.5)`
  - 🟢 **Saludable**: `actual ≥ (mínimo × 1.5)`
- Botones rápidos "Recibir" y "Consumir" por producto

### 3. **Formulario de Recepción** (`app/inventory/orders/inbound/page.tsx`)
- Selector de producto (desplegable con stock actual)
- Campo de cantidad
- Notas opcionales
- Validación básica en cliente
- Muestra confirmación o error legible de API

### 4. **Formulario de Consumo** (`app/inventory/orders/outbound/page.tsx`)
- **Característica clave:** Muestra stock disponible ANTES de enviar
- Stock se actualiza reactivamente al cambiar producto
- ⚠️ Advertencia visual si cantidad > stock disponible
- Validación en cliente previo a envío
- Manejo explícito de error 400 (stock insuficiente)

### 5. **Historial de Órdenes** (`app/inventory/orders/page.tsx`)
- Tabla de solo lectura con todas las órdenes
- Distinción visual: Recepción (🟢) vs Consumo (🟠)
- Filtros por tipo
- Muestra: ID, tipo, suministro, cantidad, fecha, usuario, notas

---

## ✅ Validaciones Implementadas

### En Cliente (Prevención de UX pobre)
✅ Cantidad > 0  
✅ Suministro seleccionado  
✅ Cantidad ≤ stock disponible (advertencia visual)

### En API (Validación de negocio)
✅ Producto existe  
✅ Cantidad > 0  
✅ Stock disponible ≥ cantidad solicitada (error 400)

### Manejo de Errores
✅ Errores HTTP extraídos de respuesta JSON  
✅ Mostrados en alerta visible al usuario  
✅ Nunca fallos silenciosos  
✅ Mensajes específicos (no genéricos)

---

## 🔐 Seguridad

### Autenticación
- Bearer token en header `Authorization`
- En dev: token simulado (env var `NEXT_PUBLIC_AUTH_TOKEN`)
- En prod: JWT real + refresh tokens + HttpOnly cookies

### Protección de Rutas
- Todas las páginas de inventario requieren token
- Si no hay token: error 401 en API
- Próxima mejora: guard de rutas en cliente (redireccionar a login)

---

## 🧪 Testing

### Verificar Backend Manual
```bash
# Health check
curl http://localhost:8000/health

# GET productos (con token)
curl -H "Authorization: Bearer user-uuid-123" \
  http://localhost:8000/inventory/products

# POST recepción
curl -X POST http://localhost:8000/inventory/orders/inbound \
  -H "Authorization: Bearer user-uuid-123" \
  -H "Content-Type: application/json" \
  -d '{"idProducto":"supply-001","cantidad":10}'
```

### Verificar Frontend
1. Ir a `http://localhost:3000`
2. Navegar a "Suministros"
3. Verificar tabla de productos carga
4. Ir a "Recepción", seleccionar producto, registrar orden
5. Verificar confirmación o error

---

## 📊 Base de Datos (Simulada)

En desarrollo, la API usa una base de datos en memoria (`SUPPLIES_DB` y `ORDERS_DB` en `main.py`).

**Suministros de Ejemplo:**
```python
"supply-001": {"nombre": "Jeringa 10ml", "stockActual": 45, ...}
"supply-002": {"nombre": "Vendaje elástico 5cm", "stockActual": 120, ...}
"supply-003": {"nombre": "Algodón médico 500g", "stockActual": 8, ...} # Bajo
"supply-004": {"nombre": "Suero fisiológico 1L", "stockActual": 32, ...}
```

**En Producción:**
- PostgreSQL 14+ con ORM (SQLAlchemy)
- Migraciones con Alembic
- Auditoría de cambios (tabla `audit_log`)

---

## 🚨 Problemas Comunes

### Error: "Falta header Authorization"
**Causa:** Env var `NEXT_PUBLIC_AUTH_TOKEN` no configurada  
**Solución:** Revisar `.env.local` en `/uis/backoffice/`

### Error: "No se puede conectar a localhost:8000"
**Causa:** Backend no está ejecutándose  
**Solución:** Iniciar `python main.py` en `/services/api/`

### Tabla vacía de suministros
**Causa:** API no respondió  
**Solución:** Revisar logs del backend, verificar CORS

### "Stock insuficiente" pero parece haber stock
**Causa:** Stock se actualiza en tiempo real. Alguien más consumió.  
**Solución:** Recargar página, verificar historial de órdenes

---

## 📚 Documentación Adicional

- [HealthCore BRIEFING](../../BRIEFING.md) - Contexto empresarial
- [Memory Bank](../../memory-bank/) - Decisiones arquitectónicas
- [AGENTS.md](../../AGENTS.md) - Protocolo de desarrollo
- [docs/](../../docs/) - Documentación técnica centralizada

---

## 📝 Notas de Desarrollo

### Criterios de Stock
Configurables en `app/inventory/products/page.tsx`:
```typescript
const getStockStatus = (actual: number, minimo: number) => {
  if (actual < minimo) return "low";           // Rojo
  if (actual < minimo * 1.5) return "warning"; // Amarillo
  return "healthy";                            // Verde
};
```

### Componentes Reutilizables
La arquitectura permite extender fácilmente:
- Agregar más campos a suministros
- Crear reportes de consumo por período
- Integrar gráficos de tendencias
- Alertas automáticas si stock < mínimo

---

**Versión**: 1.0.0  
**Última actualización**: 4 de diciembre de 2026  
**Responsable**: HealthCore Engineering Team

