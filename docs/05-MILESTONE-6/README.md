# 🚀 Milestone 6 — Backoffice Inventory Module

## 📌 Descripción General

Milestone 6 implementa la **interfaz de gestión de inventario** del backoffice de HealthCore. Es una herramienta interna diseñada para que el personal de operaciones gestione entregas, consumos y el historial de órdenes **en tiempo real, sin abandonar el navegador**.

Estructura en **3 fases**:
1. **Fase 1 — Pipeline Design** (actual): Diseño del pipeline, integración API, 4 vistas core
2. **Fase 2 — Dashboard & Reports** (futuro): Métricas, tendencias, alertas
3. **Fase 3 — HealthCore Integration** (futuro): Correlación con pacientes, predicción, auditoría

---

## 📚 Documentación de Fase 1

| Documento | Propósito |
|-----------|-----------|
| **[00-M6-Phase-1-Overview.md](./00-M6-Phase-1-Overview.md)** | Resumen ejecutivo, objetivos, criterios de aceptación |
| **[01-Inventory-Integration.md](./01-Inventory-Integration.md)** | Capa de integración con API: `lib/inventory.ts`, auth, error handling |
| **[02-Products-List-Page.md](./02-Products-List-Page.md)** | Página de productos: `/backoffice/inventory/products` |
| **[03-Inbound-Orders-Form.md](./03-Inbound-Orders-Form.md)** | Formulario de entrada: `/backoffice/inventory/orders/inbound` |
| **[04-Outbound-Orders-Form.md](./04-Outbound-Orders-Form.md)** | Formulario de salida: `/backoffice/inventory/orders/outbound` (stock reactivo) |
| **[05-Orders-History-Page.md](./05-Orders-History-Page.md)** | Historial de órdenes: `/backoffice/inventory/orders` (read-only) |
| **[06-Route-Protection-Auth.md](./06-Route-Protection-Auth.md)** | Protección de rutas y autenticación (`ProtectedRoute`) |

---

## 🎯 Funcionalidades de Fase 1

### **Capa de Integración API**
- Módulo centralizado `lib/inventory.ts` que encapsula **todos** los endpoints `/inventory`
- Headers de autenticación automáticos (`Authorization: Bearer <token>`)
- Extracción centralizada de mensajes de error (4xx/5xx)
- Tipado TypeScript completo

### **Página de Productos** (`/backoffice/inventory/products`)
- Listado de todos los productos con stock actual
- Indicadores visuales de nivel de stock (🟢 saludable, 🟡 bajo, 🔴 crítico)
- Acceso directo a formularios de entrada/salida por producto

### **Formulario de Entrada** (`/backoffice/inventory/orders/inbound`)
- Registro de entregas recibidas
- Selector de producto, cantidad y notas opcionales
- Validación en cliente y servidor
- Confirmación de éxito, error handling

### **Formulario de Salida** (`/backoffice/inventory/orders/outbound`)
- Registro de consumos/salidas
- **Stock reactivo**: muestra disponibilidad actual antes de envío
- Advertencia visual si cantidad > stock disponible
- Manejo específico de error 400 (stock insuficiente)

### **Historial de Órdenes** (`/backoffice/inventory/orders`)
- Listado completo de entrada/salida con distinción visual
- Información: producto, cantidad, tipo, fecha/hora, usuario
- Read-only para auditoría
- Resumen de totales

### **Autenticación & Protección**
- Todas las rutas requieren token válido
- Redirección automática a login si no hay autenticación
- Validación de token en cliente y servidor

---

## 📊 Estructura de Proyecto

```
uis/backoffice/
├── lib/
│   └── inventory.ts               ← Integración centralizada con API
│       ├── getProducts()
│       ├── createInboundOrder()
│       ├── createOutboundOrder()
│       ├── getOrders()
│       └── getProductById()
│
├── app/
│   └── inventory/
│       ├── layout.tsx
│       ├── page.tsx               ← Redirección
│       ├── components/
│       │   └── ProtectedRoute.tsx
│       │
│       ├── products/
│       │   ├── page.tsx
│       │   └── components/
│       │       ├── ProductCard.tsx
│       │       └── StockIndicator.tsx
│       │
│       └── orders/
│           ├── layout.tsx
│           ├── page.tsx
│           ├── components/
│           │   ├── OrdersTable.tsx
│           │   ├── OrderTypeCell.tsx
│           │   └── TimestampCell.tsx
│           │
│           ├── inbound/
│           │   ├── page.tsx
│           │   └── components/
│           │       └── InboundForm.tsx
│           │
│           └── outbound/
│               ├── page.tsx
│               └── components/
│                   └── OutboundForm.tsx
```

---

## 🔄 Flujos Principales

### **1. Cargar Productos**
```
Página → ProtectedRoute (verifica auth)
      → getProducts() (GET /inventory/products)
      → Renderiza ProductCard × N
      → Botones: Entrada / Salida
```

### **2. Registrar Entrada**
```
Usuario en /inbound
      → Selector producto
      → Input cantidad + notas
      → Click "Registrar Entrada"
      → createInboundOrder() → POST /inventory/orders/inbound
      → ✅ Éxito: confirmación + limpiar
      → ❌ Error: mostrar mensaje (ej: "Producto no existe")
```

### **3. Registrar Salida (Reactivo)**
```
Usuario en /outbound
      → Selector producto
      → handleProductChange() → getProductById() → muestra stock
      → Input cantidad
      → Cliente valida: si cantidad > stock → advertencia
      → Click "Registrar Salida"
      → createOutboundOrder() → POST /inventory/orders/outbound
      → ✅ Éxito: confirmación + limpiar
      → ❌ Error 400: mostrar "Stock insuficiente. Disponible: X..."
```

### **4. Ver Historial**
```
Página /orders
      → getOrders() (GET /inventory/orders)
      → Renderiza tabla (read-only)
      → Entrada: 🟢 📥 Entrada
      → Salida: 🟠 📤 Salida
      → Footer: total, entrada, salida
```

---

## ✅ Checklist de Implementación (Fase 1)

### **Integración API**
- [ ] `lib/inventory.ts` creado con todas las funciones
- [ ] Headers `Authorization: Bearer <token>` automáticos
- [ ] Extracción de errores centralizada
- [ ] Tipado TypeScript en inputs/outputs

### **Página de Productos**
- [ ] Componentes ProductCard + StockIndicator
- [ ] Carga datos reales desde API
- [ ] Indicadores de stock funcionan (🟢🟡🔴)
- [ ] Botones pre-seleccionan producto en formularios

### **Formulario Entrada**
- [ ] Componente InboundForm
- [ ] Selector de producto funciona
- [ ] Validación en cliente
- [ ] Éxito limpia formulario + muestra confirmación
- [ ] Error muestra mensaje legible

### **Formulario Salida**
- [ ] Componente OutboundForm
- [ ] Stock reactivo al cambiar producto
- [ ] Advertencia si cantidad > stock
- [ ] Error 400 se muestra inline
- [ ] Validación en cliente previene envío inválido

### **Historial**
- [ ] Componentes OrdersTable + OrderTypeCell + TimestampCell
- [ ] Muestra todas las órdenes correctamente
- [ ] Distinción entrada/salida clara
- [ ] Timestamps formateados
- [ ] Footer con resumen

### **Autenticación**
- [ ] ProtectedRoute.tsx existe
- [ ] Redirige a login si no hay token
- [ ] Todas las páginas protegidas
- [ ] Token se valida en lib/inventory.ts

### **Testing**
- [ ] `npm run build` sin errores
- [ ] TypeScript compilation sin warnings
- [ ] ESLint + Prettier pasan
- [ ] Acceso sin autenticación → redirige a login
- [ ] Stock reactivo funciona correctamente
- [ ] Error 400 se muestra legible

---

## 🚀 Hitos de Implementación

| Hito | Tarea | Duración |
|------|-------|----------|
| **1** | Crear `lib/inventory.ts` + tests | 2-3 horas |
| **2** | Implementar página de productos + indicadores | 2-3 horas |
| **3** | Formulario de entrada (validación + error handling) | 2 horas |
| **4** | Formulario de salida (stock reactivo + validación) | 3-4 horas |
| **5** | Página de historial (tabla + componentes) | 2-3 horas |
| **6** | Protección de rutas + testing completo | 2 horas |

**Total estimado**: 13-18 horas

---

## 📋 Variables de Entorno

Crear `.env.local` en `/uis/backoffice/`:

```bash
# URL del backend de inventario
NEXT_PUBLIC_INVENTORY_API_URL=http://localhost:8000

# (Desarrollo)
NEXT_PUBLIC_INVENTORY_API_URL=http://localhost:8000

# (Producción)
NEXT_PUBLIC_INVENTORY_API_URL=https://api.healthcore.com
```

---

## 🔗 Referencias

- **API Backend**: `http://localhost:8000/docs` (Swagger de FastAPI)
- **BRIEFING.md**: `/BRIEFING.md` (contexto empresarial de HealthCore)
- **Backoffice Main**: `uis/backoffice/README.md`
- **Memory Bank**: `memory-bank/progress.md` (estado del proyecto)

---

## 🎯 Próximas Fases (Futuro)

### **Fase 2 — Dashboard & Reports**
- Dashboard de inventario con gráficos en tiempo real
- Tendencias de stock en el tiempo (línea/columna)
- Alertas de reorden automático
- Reportes de conformidad y auditoría

### **Fase 3 — HealthCore Integration**
- Correlación de órdenes con citas/pacientes
- Predicción de consumo basada en datos clínicos
- Integración con módulos de pacientes
- Cumplimiento HIPAA/GDPR en trazabilidad
- Auditoría completa de consumos

---

## 🧑‍💻 Responsables

- **Frontend**: Equipo de desarrollo (Next.js + React)
- **Backend**: API FastAPI (ya completada)
- **QA**: Validación de flujos y error handling
- **Docs**: Documentación técnica y de usuario

---

## 📞 Soporte & Troubleshooting

**¿Problemas?**
1. Revisa el documento correspondiente (02-05 según la vista)
2. Verifica que el backend esté ejecutándose en `http://localhost:8000`
3. Consulta `lib/inventory.ts` para debug de headers/auth
4. Revisa la consola del navegador para errores de cliente

---

**Estado**: 🚀 Fase 1 en Desarrollo  
**Última Actualización**: Diciembre 2024  
**Responsable**: Frontend Team + HealthCore Engineering
