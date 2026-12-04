# 🚀 Milestone 6 — Backoffice Inventory Module | Fase 1: Pipeline Design

## 📌 Resumen Ejecutivo

**Milestone 6** implementa la interfaz interna de **gestión de inventario** del backoffice de HealthCore. Es una herramienta operacional de alta velocidad diseñada para que el equipo de operaciones gestione entregas, consumos y el historial de órdenes **sin abandonar el navegador**.

**Fase 1 — Pipeline Design & Inventory Integration** (actual) entrega:
- ✅ Capa de integración con la API de inventario (`lib/inventory.ts`)
- ✅ Página de productos con indicadores de nivel de stock
- ✅ Formulario de orden de entrada (entregas recibidas)
- ✅ Formulario de orden de salida (consumos/salidas) con stock reactivo
- ✅ Página de historial de órdenes (read-only)
- ✅ Protección de rutas y autenticación

---

## 🎯 Objetivos de Fase 1

| Objetivo | Resultado Esperado |
|----------|-------------------|
| **Integración con API** | Módulo centralizado sin `fetch` directo en componentes |
| **Autenticación** | Todos los endpoints incluyen `Authorization: Bearer <token>` |
| **Gestión de Errores** | Respuestas 4xx/5xx muestran mensajes legibles al usuario |
| **UX Operacional** | Stock reactivo antes de envío, advertencias de exceso |
| **Protección de Rutas** | Redirige a login si no está autenticado |
| **Alineación de Dominio** | Nombres de entidades y campos coinciden con `BRIEFING.md` |

---

## 📂 Estructura de Fase 1

```
uis/backoffice/
├── lib/
│   └── inventory.ts               ← Integración centralizada con API
│
├── app/
│   └── inventory/
│       ├── layout.tsx             ← Layout compartido
│       ├── page.tsx               ← Redirección a /products
│       │
│       ├── products/
│       │   ├── page.tsx           ← Lista de productos + stock
│       │   └── components/
│       │       ├── ProductCard.tsx
│       │       └── StockIndicator.tsx
│       │
│       ├── orders/
│       │   ├── layout.tsx
│       │   ├── page.tsx           ← Historial de órdenes (read-only)
│       │   │
│       │   ├── inbound/
│       │   │   ├── page.tsx       ← Formulario de entrada
│       │   │   └── components/
│       │   │       └── InboundForm.tsx
│       │   │
│       │   └── outbound/
│       │       ├── page.tsx       ← Formulario de salida
│       │       └── components/
│       │           └── OutboundForm.tsx
│       │
│       └── components/
│           └── ProtectedRoute.tsx ← Wrapper de autenticación
```

---

## 🔄 Flujo de Datos

```
Usuario (autenticado)
       ↓
ProtectedRoute.tsx (middleware de auth)
       ↓
Página (ProductList / OrderForm / OrderHistory)
       ↓
lib/inventory.ts (centraliza fetch + headers + auth)
       ↓
API FastAPI (/inventory/*)
       ↓
Respuesta (data o error)
       ↓
Componente renderiza resultado o muestra error legible
```

---

## ✅ Criterios de Aceptación (Fase 1)

### **Integración**
- [ ] Existe `lib/inventory.ts` que centraliza **todos** los endpoints `/inventory`
- [ ] Todas las peticiones incluyen `Authorization: Bearer <token>` automáticamente
- [ ] Los errores 4xx/5xx extraen el mensaje del cuerpo de respuesta y lo exponen a la UI

### **Página de Productos** (`/backoffice/inventory/products`)
- [ ] Carga datos reales desde `GET /inventory/products`
- [ ] Muestra `current_stock` con indicadores de color/icono (saludable vs bajo)
- [ ] Incluye enlaces a crear órdenes de entrada/salida

### **Formulario de Entrada** (`/backoffice/inventory/orders/inbound`)
- [ ] Selector de producto (lista de nombres, no IDs)
- [ ] Envía `POST /inventory/orders/inbound` correctamente
- [ ] Muestra confirmación tras éxito
- [ ] Muestra error legible en fallo (400/500)

### **Formulario de Salida** (`/backoffice/inventory/orders/outbound`)
- [ ] Selector de producto reactive: actualiza stock mostrado al cambiar selección
- [ ] Stock disponible visible antes de que el usuario envíe
- [ ] Advertencia en cliente si cantidad > stock disponible
- [ ] Envía `POST /inventory/orders/outbound`
- [ ] Error 400 (stock insuficiente) se muestra inline junto al campo

### **Historial de Órdenes** (`/backoffice/inventory/orders`)
- [ ] Carga datos desde `GET /inventory/orders`
- [ ] Cada fila: nombre producto, cantidad, tipo (entrada/salida), fecha, user_uuid
- [ ] Distinción visual clara entre entrada y salida
- [ ] Read-only (sin borrar ni editar)

### **Autenticación & Rutas**
- [ ] Todas las páginas redirigen a login si no hay token
- [ ] Token se lee correctamente de donde lo almacena el sistema actual
- [ ] Ningún componente hace `fetch` directo — todo a través de `lib/inventory.ts`

### **Alineación de Dominio**
- [ ] Nombres de campos y etiquetas coinciden con `BRIEFING.md` (no es genérico)
- [ ] Lenguaje de la interfaz es operacional (claro, directo, sin jerga técnica)

---

## 🔧 Tecnología & Stack

| Capa | Componente | Versión |
|------|-----------|---------|
| **Frontend** | Next.js (App Router) | 15+ |
| **UI** | React | 18+ |
| **Estilos** | Tailwind CSS v4 | 4.0+ |
| **Lenguaje** | TypeScript | 5+ |
| **HTTP** | fetch API nativa | (con headers automáticos) |
| **Backend** | FastAPI | 0.100+ |
| **DB** | PostgreSQL | 15+ |

---

## 📋 Hitos de Implementación

### **Semana 1: Integración & Productos**
- [ ] Crear `lib/inventory.ts` con cliente HTTP + auth
- [ ] Implementar `GET /inventory/products` y renderizar página
- [ ] Agregar indicadores de stock

### **Semana 2: Órdenes de Entrada**
- [ ] Formulario de entrada con validación
- [ ] Error handling para 400/500
- [ ] Confirmación de éxito

### **Semana 2-3: Órdenes de Salida**
- [ ] Formulario con stock reactivo
- [ ] Advertencia de exceso
- [ ] Error handling de stock insuficiente

### **Semana 3: Historial & Finalización**
- [ ] Página de historial con entrada/salida
- [ ] Protección de rutas
- [ ] Testing completo

---

## 🔐 Seguridad & Autenticación

### **Headers de Autenticación**
Todas las peticiones a endpoints protegidos incluyen:
```
Authorization: Bearer <token_del_usuario>
```

El token se obtiene de:
- **localStorage**: `localStorage.getItem('auth_token')`
- **Context de React**: `useAuth()` (si existe)
- **Cookie HttpOnly**: (si está configurada)

### **Redireccionamiento**
Si no hay token válido, `ProtectedRoute.tsx` redirige a `/login`.

---

## 📊 Validaciones en Cliente

| Campo | Validación |
|-------|-----------|
| **Producto** | Obligatorio, debe existir en la API |
| **Cantidad (entrada)** | Número positivo, mayor a 0 |
| **Cantidad (salida)** | Número positivo, NO mayor que stock disponible |
| **Notas** | Opcional, máximo 500 caracteres |

---

## 🧪 Testing & Validación

### **Checklist Pre-Merge**
- [ ] `npm run build` sin errores
- [ ] TypeScript compilation sin warnings
- [ ] ESLint + Prettier pasan
- [ ] Todos los datos de entrada se validan
- [ ] Error handling probado (API caída, 400, 500)
- [ ] Stock reactivo funciona (cambiar producto actualiza número)
- [ ] Redireccionamiento de login probado (sin token → `/login`)
- [ ] Nombres de entidades coinciden con `BRIEFING.md`

### **Testing Manual**
1. **Sin autenticación**: Acceso a `/backoffice/inventory/*` redirige a login
2. **Con autenticación válida**: Todas las páginas cargan datos reales
3. **Stock reactivo**: Cambiar producto en formulario de salida actualiza stock mostrado
4. **Error 400**: Intentar salida con stock insuficiente muestra error legible
5. **Éxito silencioso**: Formularios se limpian y se muestra confirmación tras envío exitoso

---

## 🚀 Próximas Fases (Futuro)

### **Fase 2: Dashboard & Reports**
- Dashboard de inventario con gráficos
- Tendencias de stock en el tiempo
- Alertas de reorden automático
- Reportes de conformidad

### **Fase 3: HealthCore Integration**
- Correlación de órdenes con citas/pacientes
- Predicción de consumo basada en datos clínicos
- Auditoría completa y cumplimiento HIPAA/GDPR
- Integración con otros módulos del backoffice

---

## 📖 Documentación Relacionada

- **[Integración de API](./01-Inventory-Integration.md)** — Cómo implementar `lib/inventory.ts`
- **[Página de Productos](./02-Products-List-Page.md)** — Detalles de `/backoffice/inventory/products`
- **[Formulario Entrada](./03-Inbound-Orders-Form.md)** — Detalles de `/backoffice/inventory/orders/inbound`
- **[Formulario Salida](./04-Outbound-Orders-Form.md)** — Detalles de `/backoffice/inventory/orders/outbound`
- **[Historial Órdenes](./05-Orders-History-Page.md)** — Detalles de `/backoffice/inventory/orders`
- **[Protección & Auth](./06-Route-Protection-Auth.md)** — Middleware y rutas protegidas

---

## 🔗 Referencias

- **API Backend**: `http://localhost:8000/docs` (Swagger de FastAPI)
- **BRIEFING.md**: `/BRIEFING.md` (contexto empresarial)
- **Backoffice Main**: `/uis/backoffice/README.md`

---

**Fase 1 Status**: 🚀 En Desarrollo  
**Última Actualización**: Diciembre 2024  
**Responsable**: Equipo de Frontend HealthCore
