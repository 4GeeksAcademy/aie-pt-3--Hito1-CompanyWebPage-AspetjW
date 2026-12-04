# 🧪 M3 Testing Guide - Feedback Visual & HealthCore Branding

## 🎯 Objetivo
Proporcionar una guía paso a paso para validar interactivamente los cambios implementados en M3.

---

## 🚀 Requisitos Previos

1. **Node.js 18+** instalado
2. **Backend FastAPI** ejecutándose en `http://localhost:8000/api`
   ```bash
   # En otra terminal, en la carpeta /services/api (si existe)
   # python -m uvicorn main:app --reload
   ```

3. **Repositorio actualizado**
   ```bash
   cd /workspaces/aie-pt-3--Hito1-CompanyWebPage-AspetjW
   git pull origin feature/m4-06-testing-suite
   ```

---

## 📋 Procedimiento de Testing

### 1. Iniciar la Aplicación

```bash
cd uis/talent-pipeline-tracker
npm install  # Si no lo has hecho
npm run dev
```

**Esperado**: 
```
▲ Next.js 16.4.6
✓ Ready in 2.5s
Local:        http://localhost:3000
```

---

### 2. Validar Branding HealthCore

**Paso 1**: Abre `http://localhost:3000` en el navegador

**Verificar**:
- [ ] Título en la página: "HealthCore Candidates"
- [ ] Logo visual "HC" en azul (10x10 con rounded-lg)
- [ ] Gradiente de fondo: azul claro → gris pizarra
- [ ] Descripción: "Healthcare Recruitment Pipeline Management System"
- [ ] Subtítulo: "Track and manage healthcare professional candidates..."

**Visual esperado**:
```
╔════════════════════════════════════════╗
║  HC  HealthCore Candidates             ║
║      Healthcare Recruitment...          ║
║      Track and manage healthcare...     ║
║                                         ║
║  [+ Nuevo Candidato]  [Filtros...]     ║
║                                         ║
║  [Tabla de candidatos]                  ║
╚════════════════════════════════════════╝
```

---

### 3. Validar Feedback Visual (Toasts) - Crear Candidato

**Paso 1**: Click en botón "+ Nuevo Candidato"

**Paso 2**: Completar formulario con datos válidos
```
Nombre:        Juan
Apellido:      Pérez
Email:         juan.perez@example.com
Teléfono:      +1234567890 (opcional)
Puesto:        Nurse Practitioner
LinkedIn:      https://linkedin.com/in/juanperez (opcional)
CV:            https://example.com/cv.pdf (opcional)
Años Exp:      5 (opcional)
```

**Paso 3**: Click "Registrar Candidato"

**Esperado**:
- [ ] Toast de éxito en top-right:
  ```
  ✅ Candidato Juan Pérez creado exitosamente
  El candidato ha sido registrado en el sistema
  ```
- [ ] Modal cierra automáticamente
- [ ] Candidato aparece en la tabla
- [ ] Toast desaparece después de 3-4 segundos

---

### 4. Validar Feedback Visual (Toasts) - Errores en Crear

**Paso 1**: Click en "+ Nuevo Candidato" nuevamente

**Paso 2**: Dejar campos requeridos vacíos y hacer click en "Registrar"

**Esperado**:
- [ ] Validación en cliente previene submit
- [ ] Si de todas formas hay error, toast rojo:
  ```
  ❌ Error al crear candidato
  [descripción específica del error]
  ```

---

### 5. Validar Feedback Visual (Toasts) - Ver Detalle

**Paso 1**: En la tabla de candidatos, click en "Ver Detalle" de cualquier candidato

**Paso 2**: Espera a que cargue la página de detalle

**Verificar**:
- [ ] Página detallada del candidato cargó
- [ ] Se muestran todos los campos
- [ ] Existen selectores para "Estado" y "Etapa"

---

### 6. Validar Toast - Cambio de Estado

**Paso 1**: En la página de detalle, ubica el selector "Estado"

**Paso 2**: Cambia de un estado a otro (ej: ACTIVE → ON_HOLD)

**Esperado**:
- [ ] Toast de éxito en top-right:
  ```
  ✅ Estado actualizado a ON_HOLD
  El cambio ha sido guardado
  ```
- [ ] El estado en la UI se actualiza
- [ ] Toast desaparece automáticamente

**Validar también error**: Si el backend falla, debe haber toast rojo con descripción

---

### 7. Validar Toast - Cambio de Etapa

**Paso 1**: En la misma página, ubica el selector "Etapa"

**Paso 2**: Cambia de una etapa a otra (ej: PROSPECT → SCREENING)

**Esperado**:
- [ ] Toast de éxito:
  ```
  ✅ Etapa actualizada a SCREENING
  El candidato ha sido movido
  ```
- [ ] La etapa en la UI se actualiza
- [ ] Toast desaparece

---

### 8. Validar Toast - Editar Candidato

**Paso 1**: En la página de detalle, busca botón "Editar Candidato" o similar

**Paso 2**: Modifica algún campo (ej: nombre, email)

**Paso 3**: Guarda los cambios

**Esperado**:
- [ ] Toast de éxito:
  ```
  ✅ Candidato actualizado exitosamente
  Los cambios han sido guardados
  ```
- [ ] La información en la UI se actualiza
- [ ] Modal cierra

---

### 9. Validar Toast - Agregar Nota

**Paso 1**: En la página de detalle, busca sección "Notas" o botón "Agregar Nota"

**Paso 2**: Click en "Agregar Nota"

**Paso 3**: Escribe una nota (ej: "Excelente candidato, disponible en 2 semanas")

**Paso 4**: Envía la nota

**Esperado**:
- [ ] Toast de éxito:
  ```
  ✅ Nota agregada exitosamente
  La nota ha sido registrada
  ```
- [ ] La nota aparece en la lista de notas
- [ ] Modal se cierra

---

### 10. Validar Toast - Eliminar Nota

**Paso 1**: En la sección de notas, busca un botón eliminar (papelera/X)

**Paso 2**: Click en botón eliminar

**Paso 3**: Confirma en el diálogo de confirmación

**Esperado**:
- [ ] Toast de éxito:
  ```
  ✅ Nota eliminada exitosamente
  La nota ha sido removida del sistema
  ```
- [ ] La nota desaparece de la lista
- [ ] Toast desaparece

---

### 11. Validar Responsividad

**Paso 1**: Redimensiona la ventana del navegador a 320px ancho (mobile)

**Paso 2**: Navega por la aplicación

**Verificar**:
- [ ] No hay scroll horizontal
- [ ] Los toasts se ven correctamente en mobile
- [ ] La tabla se adapta o muestra alternativa
- [ ] Los botones son clickeables

---

## 🧪 Checklist de Testing

| Aspecto | Estado | Notas |
|---------|--------|-------|
| Branding HealthCore visible | ☐ | Logo, color, gradiente |
| Toast crear candidato | ☐ | Éxito + error |
| Toast cambio estado | ☐ | Con label correcto |
| Toast cambio etapa | ☐ | Con label correcto |
| Toast editar candidato | ☐ | Éxito + error |
| Toast agregar nota | ☐ | Éxito + error |
| Toast eliminar nota | ☐ | Éxito + error |
| Toasts posicionados correctamente | ☐ | Top-right |
| Toasts desaparecen automáticamente | ☐ | 3-4 segundos |
| Responsividad mobile | ☐ | 320px - ok |
| Responsividad tablet | ☐ | 768px - ok |
| Responsividad desktop | ☐ | 1024px+ - ok |
| Sin errores en consola | ☐ | F12 DevTools |
| Backend conecta correctamente | ☐ | API responde |

---

## 🐛 Troubleshooting

### Los toasts no aparecen

**Solución 1**: Verifica que `Toaster` está en `app/layout.tsx`
```bash
grep -n "Toaster" uis/talent-pipeline-tracker/app/layout.tsx
# Debe haber: import { Toaster } from "sonner"
# Debe haber: <Toaster position="top-right" richColors />
```

**Solución 2**: Verifica que `toast` se importa en componentes
```bash
grep -n "import { toast }" uis/talent-pipeline-tracker/components/candidates/CandidatesList.tsx
grep -n "import { toast }" uis/talent-pipeline-tracker/app/candidates/components/CandidateDetail.tsx
```

### Backend no conecta

**Solución**: Verifica que FastAPI está ejecutándose
```bash
# Terminal 1: Backend
cd /services/api  # o ubicación del servidor
python -m uvicorn main:app --reload --port 8000

# Terminal 2: Frontend
npm run dev
```

### Build falla

**Solución**: Recompila desde cero
```bash
cd uis/talent-pipeline-tracker
rm -rf .next node_modules
npm install
npm run build
```

---

## 📸 Capturas Esperadas

### Página Principal - Branding HealthCore
```
Debe mostrar:
- Logo "HC" azul
- Título "HealthCore Candidates"
- Descripción healthcare
- Gradiente azul → gris
```

### Toast de Éxito
```
Debe verse como:
┌─────────────────────────────────┐
│ ✅ Candidato Juan Pérez creado  │
│    El candidato ha sido...      │
└─────────────────────────────────┘
```

### Toast de Error
```
Debe verse como:
┌─────────────────────────────────┐
│ ❌ Error al crear candidato     │
│    Email inválido               │
└─────────────────────────────────┘
```

---

## ✅ Validación Final

Una vez completado todo el testing, marca este checklist:

- [ ] Todos los toasts funcionan como se esperaba
- [ ] Branding HealthCore es evidente en la UI
- [ ] No hay errores en la consola del navegador
- [ ] La aplicación es responsiva (mobile/tablet/desktop)
- [ ] El backend se conecta correctamente
- [ ] Los cambios se persisten en la BD

**Resultado**: ✅ M3 LISTO PARA PRODUCCIÓN

---

## 📝 Notas Adicionales

- Los toasts usan librería **Sonner** (superior a notificaciones nativas)
- Posición: **top-right** (no interfiere con navegación)
- Duración: **~3-4 segundos** (auto-dismiss)
- Colores: **Verde** para éxito, **Rojo** para error
- Descripciones: Contextualizadas según acción

---

## 🔗 Referencias

- [Sonner Docs](https://sonner.emilkowal.ski/)
- [Next.js 16 App Router](https://nextjs.org/docs)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [BRIEFING-M3.md](/docs/00-CONTEXT/BRIEFING-M3.md)

