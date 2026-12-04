# 🔐 Protección de Rutas & Autenticación

## 📌 Propósito

Garantizar que **todas las páginas del inventario** (`/backoffice/inventory/*`) requieran autenticación. Si el usuario no tiene un token válido, se redirige automáticamente a `/login`.

---

## 🎯 Comportamiento Esperado

1. **Sin autenticación**: Acceso a `/backoffice/inventory/*` → Redirección a `/login`
2. **Con autenticación válida**: Acceso permitido, página carga datos
3. **Token expirado/inválido**: Durante la sesión, si token se vuelve inválido → Redirección a login
4. **Protección gradual**: Cada página tiene su propio check (redundancia)

---

## 🏗️ Componente ProtectedRoute

Este es un **wrapper** que valida autenticación antes de renderizar el contenido.

```typescript
// app/inventory/components/ProtectedRoute.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

type Props = {
  children: ReactNode;
};

export default function ProtectedRoute({ children }: Props) {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // Verificar si hay token de autenticación
    const token = localStorage.getItem('auth_token');

    if (!token) {
      // No hay token → Redirigir a login
      router.push('/login');
      return;
    }

    // Validación básica: token no vacío
    if (token.trim().length === 0) {
      localStorage.removeItem('auth_token');
      router.push('/login');
      return;
    }

    // ✅ Token válido
    setIsAuthorized(true);
    setIsChecking(false);
  }, [router]);

  // Mientras se verifica, mostrar loading
  if (isChecking) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <p className="text-gray-600">Verificando autenticación...</p>
        </div>
      </div>
    );
  }

  // Si no está autorizado, el efecto ya redirigió, pero como fallback:
  if (!isAuthorized) {
    return null; // No renderizar nada mientras se redirige
  }

  // ✅ Autorizado → Renderizar contenido
  return <>{children}</>;
}
```

---

## 🔄 Cómo Usar en Páginas

### **Patrón en Cada Página**

```typescript
// app/inventory/products/page.tsx
'use client';

import ProtectedRoute from '../components/ProtectedRoute';

export default function ProductsPage() {
  return (
    <ProtectedRoute>
      <div className="p-6">
        {/* Contenido protegido aquí */}
        <h1>Inventario de Productos</h1>
        {/* ... */}
      </div>
    </ProtectedRoute>
  );
}
```

Cada página envuelve su contenido con `<ProtectedRoute>`, garantizando que solo usuarios autenticados llegan al contenido.

---

## 🔐 Almacenamiento de Token

### **Lectura**

```typescript
const token = localStorage.getItem('auth_token');
```

### **Escritura (en página de login)**

```typescript
// Después de login exitoso
localStorage.setItem('auth_token', response.token);
```

### **Limpieza (en logout)**

```typescript
// Cuando el usuario hace logout
localStorage.removeItem('auth_token');
router.push('/login'); // Redirigir a login
```

---

## 🚀 Variantes Según Sistema de Auth

Adapta `ProtectedRoute.tsx` según cómo se almacene el token en tu sistema:

### **Variante 1: localStorage (Actual)**

```typescript
const token = localStorage.getItem('auth_token');
```

### **Variante 2: Cookie HttpOnly**

```typescript
// Si usas cookies, puedes:
// 1. Usar middleware de Next.js en lib/auth.ts
// 2. Consultar en el servidor si está autenticado
// Esta es más segura pero requiere setup en backend

import { getAuthCookie } from '@/lib/auth';

const token = await getAuthCookie();
if (!token) router.push('/login');
```

### **Variante 3: Context de React**

```typescript
// Si ya tienes un Context de autenticación
import { useAuth } from '@/context/AuthContext';

export default function ProtectedRoute({ children }: Props) {
  const router = useRouter();
  const { token, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !token) {
      router.push('/login');
    }
  }, [token, isLoading, router]);

  if (isLoading) return <div>Loading...</div>;
  if (!token) return null;

  return <>{children}</>;
}
```

---

## 🛡️ Capas de Protección

La arquitectura tiene **tres capas** de validación:

```
Capa 1: ProtectedRoute en cada página
         ↓
Capa 2: lib/inventory.ts valida token antes de fetch
         ↓
Capa 3: Servidor (FastAPI) rechaza requests sin Authorization header válido
```

Si una capa falla:
- **Capa 1 falla**: ProtectedRoute no deja acceder a la página
- **Capa 2 falla**: lib/inventory.ts lanza error "No authentication token found"
- **Capa 3 falla**: API responde 401/403, lib extrae mensaje, componente lo muestra

---

## ⚠️ Casos Especiales

### **Token Expirado Durante la Sesión**

Si el usuario tiene token válido pero expira mientras está usando la app:

```typescript
// En lib/inventory.ts, cuando API responde 401:
if (response.status === 401) {
  // Token expirado
  localStorage.removeItem('auth_token');
  // Redirigir a login (opcional, en componente)
  window.location.href = '/login';
  throw new Error('Sesión expirada. Inicia sesión de nuevo.');
}
```

### **Validación de Formato de Token**

Puedes agregar validaciones más estrictas:

```typescript
function isValidToken(token: string): boolean {
  // Validaciones básicas:
  // - No vacío
  // - Tiene formato esperado (ej: JWT con 3 partes separadas por .)
  if (!token || typeof token !== 'string') return false;
  if (token.includes(' ') && token.startsWith('Bearer ')) return false;
  // Si es JWT: debe tener 3 partes
  if (token.split('.').length !== 3) return false; // No es JWT
  return true;
}

// En ProtectedRoute:
const token = localStorage.getItem('auth_token');
if (!token || !isValidToken(token)) {
  router.push('/login');
}
```

---

## 📋 Layout Protegido (Opcional)

Si todas las páginas bajo `/backoffice/inventory/` necesitan protección, puedes usar un layout:

```typescript
// app/inventory/layout.tsx
'use client';

import ProtectedRoute from './components/ProtectedRoute';

export default function InventoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      {children}
    </ProtectedRoute>
  );
}
```

Luego **todas las páginas** dentro de `/inventory/` se protegen automáticamente sin repetir `<ProtectedRoute>`.

---

## 🔄 Flujo Completo de Acceso

```
1. Usuario (no autenticado) accede a /backoffice/inventory/products
   ↓
2. ProtectedRoute verifica localStorage.getItem('auth_token')
   ↓
3. ¿Token existe?
   NO → router.push('/login') → Usuario ve página de login
   SÍ → Continúa...
   ↓
4. Página carga y llama getProducts()
   ↓
5. lib/inventory.ts obtiene token de nuevo: const token = getAuthToken()
   ↓
6. Envía fetch con header: Authorization: Bearer <token>
   ↓
7. API valida token en servidor:
   VÁLIDO → Responde datos
   INVÁLIDO → Responde 401/403
   ↓
8. Componente recibe datos/error y renderiza
```

---

## ✅ Criterios de Aceptación

- [ ] `ProtectedRoute.tsx` existe en `/app/inventory/components/`
- [ ] Verifica presencia de token en `localStorage.getItem('auth_token')`
- [ ] Redirige a `/login` si no hay token (usando `useRouter`)
- [ ] Muestra loading mientras verifica autenticación
- [ ] Todas las páginas de inventario usan `<ProtectedRoute>` como wrapper
- [ ] Token se pasa en header `Authorization: Bearer <token>` en `lib/inventory.ts`
- [ ] Si API responde 401/403, se extrae mensaje de error y se muestra
- [ ] Logout limpia token y redirige a login
- [ ] Acceso directo a URL protegida sin token → Redirige a login

---

## 🚀 Próximos Pasos

1. Crear `/app/inventory/components/ProtectedRoute.tsx`
2. Envolver todas las páginas con `<ProtectedRoute>`
3. Verificar que `lib/inventory.ts` incluye token en headers
4. Testear acceso sin autenticación → debe redirigir a login
5. Testear logout → debe limpiar token y redirigir
6. Validar error 401 de API → debe mostrar mensaje legible

---

## 🔗 Referencias

- **Login Page**: `/backoffice/login` o donde esté configurado
- **Auth Context** (si existe): `/context/AuthContext.tsx`
- **API Error Handling**: `lib/inventory.ts` (función `extractErrorMessage`)

---

**Última Actualización**: Diciembre 2024  
**Responsable**: Frontend Team + Security
