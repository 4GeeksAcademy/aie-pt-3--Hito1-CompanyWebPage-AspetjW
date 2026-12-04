# HealthCore - Milestone 3: Talent Pipeline Tracker

**Estado**: M3 - Talent Pipeline Tracker Dashboard  
**Versión**: 1.0  
**Fecha Actualización**: 4 de Diciembre de 2026

---

## 📋 Descripción General del Proyecto

Milestone 3 construye una **aplicación web Next.js** de seguimiento de candidatos en contexto de reclutamiento para HealthCore. Este dashboard permite a los equipos de Recursos Humanos gestionar candidatos durante el proceso de selección, con etapas de reclutamiento específicas del sector sanitario.

### Objetivos Principales
1. Crear un **tracker visual** de candidatos en diferentes etapas del proceso de selección
2. Mapear etapas y estados a contexto de **HealthCore** (reclutamiento sanitario)
3. Implementar **CRUD completo** (Create, Read, Update, Delete) con feedback visual
4. Gestionar **notas y observaciones** sobre candidatos
5. Filtrado y búsqueda por estado, etapa, y datos del candidato

---

## 🏥 Contexto: HealthCore + Reclutamiento Sanitario

HealthCore es un ecosistema de gestión sanitaria integral. Dentro de M3, aplicamos este contexto al **reclutamiento de personal médico y administrativo**, definiendo:

### Etapas del Proceso (CandidateStage)
El flujo de reclutamiento en HealthCore sigue estas etapas:

| Etapa | Código | Descripción |
|-------|--------|-------------|
| Prospectiva | PROSPECT | Candidato identificado, sin contacto formal |
| Comunicación Inicial | INITIAL_CONTACT | Primer contacto establecido (teléfono, email) |
| Screening CV | SCREENING | CV revisado y filtrado |
| Entrevista Técnica | TECHNICAL_INTERVIEW | Evaluación de competencias sanitarias |
| Entrevista Final | FINAL_INTERVIEW | Entrevista con decisor final (Jefe de Departamento) |
| Oferta | OFFER | Oferta de empleo en proceso |
| Contratación | HIRED | Candidato contratado y onboarding iniciado |
| Rechazado | REJECTED | Candidato rechazado (fin del proceso) |

### Estados del Candidato (CandidateStatus)
El estado refleja disposición y actividad:

| Estado | Código | Descripción |
|--------|--------|-------------|
| Activo | ACTIVE | Candidato en proceso activo |
| En Hold | ON_HOLD | Candidato pausado (espera de feedback) |
| Pasivo | PASSIVE | Candidato archivado pero disponible |
| Retirado | WITHDRAWN | Candidato se retiró del proceso |

### Atributos del Candidato
Cada candidato en HealthCore registra:

```typescript
interface Candidate {
  // Identificación
  id: string;                    // UUID único
  first_name: string;            // Nombre
  last_name: string;             // Apellido
  email: string;                 // Email corporativo/personal
  phone: string;                 // Teléfono de contacto
  
  // Perfil Profesional
  position: string;              // Puesto solicitado (Ej: "Médico General", "Enfermero", "Admin")
  years_of_experience: number;   // Años de experiencia en sector sanitario
  
  // Contacto Digital
  linkedin_url?: string;         // Perfil LinkedIn
  cv_url?: string;               // Link a CV (PDF/Drive)
  
  // Estado en Proceso
  status: CandidateStatus;       // ACTIVE | ON_HOLD | PASSIVE | WITHDRAWN
  stage: CandidateStage;         // Etapa actual en pipeline
  
  // Auditoría
  created_at: Date;              // Cuándo se creó el registro
  updated_at: Date;              // Última actualización
  
  // Notas
  notes: Note[];                 // Array de observaciones del equipo
}

interface Note {
  id: string;
  content: string;               // Observación (ej: "Referencia verificada", "Disponible en 2 semanas")
  created_by: string;            // Usuario que creó la nota (email)
  created_at: Date;
}
```

---

## 🎯 Requisitos de UI - Contexto HealthCore

### 1. **Branding y Contexto Visual**

La interfaz debe reflejar **HealthCore** (no un tracker genérico):

- **Título**: "HealthCore - Candidates Dashboard" (no "Talent Pipeline Tracker")
- **Logo/Header**: Incluir referencia a HealthCore (branding sanitario)
- **Colores**: Usar paleta profesional de salud (azules, verdes, grises)
- **Iconografía**: Iconos que sugieran contexto médico (stethoscope, healthcare, HR)

### 2. **Mapeo de Etapas a Contexto Sanitario**

Las etapas deben mostrar el flujo de reclutamiento en HealthCore:

```
PROSPECT → INITIAL_CONTACT → SCREENING → TECHNICAL_INTERVIEW → FINAL_INTERVIEW → OFFER → HIRED
                                                                                     ↓
                                                                              REJECTED (cualquier punto)
```

**Visualización sugerida**:
- **Kanban board**: Columnas por etapa
- O **tabla con badges** coloreados por etapa
- Estados mostrados con iconos: ✓ Activo, ⏸ Hold, 📦 Pasivo, ❌ Retirado

### 3. **Feedback Visual de Operaciones**

Implementar **notificaciones visibles** para:

| Operación | Feedback Esperado | Ubicación |
|-----------|------------------|-----------|
| Crear candidato | ✅ Toast: "Candidato creado exitosamente" | Top-right |
| Editar candidato | ✅ Toast: "Candidato actualizado" | Top-right |
| Cambiar etapa | ✅ Toast: "Movido a [Nueva Etapa]" | Top-right |
| Cambiar estado | ✅ Toast: "[Candidato] ahora en estado [Estado]" | Top-right |
| Añadir nota | ✅ Toast: "Nota agregada" | Top-right |
| Eliminar nota | ✅ Toast: "Nota eliminada" (ya implementado) | Top-right |
| Error en operación | ❌ Error toast + detalle | Top-right |

Usar **librería de toast** (ej: Sonner, React-Toastify) para consistencia visual.

---

## 🔧 Especificaciones Técnicas

### Stack
- **Framework**: Next.js 16.4.6 (React 19)
- **UI**: Tailwind CSS 4.3.3
- **HTTP Client**: Fetch API nativo
- **TypeScript**: Strict mode

### API Backend
- **URL Base**: `http://localhost:8000/api` (configurable via `.env.local`)
- **Framework**: FastAPI (Python)
- **Endpoints M3**:

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/candidates` | Listar candidatos (soporta filtros) |
| POST | `/candidates` | Crear nuevo candidato |
| GET | `/candidates/{id}` | Obtener detalles de candidato |
| PUT | `/candidates/{id}` | Actualizar candidato completo |
| PATCH | `/candidates/{id}` | Actualizar campos parciales |
| DELETE | `/candidates/{id}` | Eliminar candidato |
| POST | `/candidates/{id}/notes` | Agregar nota |
| DELETE | `/candidates/{id}/notes/{noteId}` | Eliminar nota |

### Validaciones
- **Email**: Formato válido (RFC 5322 simplificado)
- **Teléfono**: Formato internacional opcional
- **Experiencia**: Número entero >= 0
- **URLs**: Formato HTTP/HTTPS válido
- **Nombre/Apellido**: No vacíos, 2-100 caracteres

---

## 📊 Interfaz Esperada

### Vista Principal (Dashboard)
```
┌─────────────────────────────────────────────────────────┐
│ HealthCore - Candidates Dashboard                       │
├─────────────────────────────────────────────────────────┤
│ [🔍 Search] [📊 Status: ] [📈 Stage: ] [+ Add Candidate]│
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Candidate Table:                                       │
│  ┌────────────────────────────────────────────────────┐ │
│  │ Name  │ Position │ Status │ Stage │ Exp │ Actions  │ │
│  ├────────────────────────────────────────────────────┤ │
│  │ Juan  │ Médico   │ 🟢 ACT │ INTER │ 5y  │ ✏️ 🗑️  │ │
│  │ María │ Enfermo  │ 🟡 HLD │ OFFER │ 3y  │ ✏️ 🗑️  │ │
│  └────────────────────────────────────────────────────┘ │
│                                                         │
└─────────────────────────────────────────────────────────┘

Toast Notifications (superior derecho):
✅ "Candidato creado: Juan García"
```

### Modal de Creación/Edición
```
┌──────────────────────────────────┐
│ ✏️ Edit Candidate                │
├──────────────────────────────────┤
│ First Name:  [____________]      │
│ Last Name:   [____________]      │
│ Email:       [____________]      │
│ Phone:       [____________]      │
│ Position:    [Médico ▼]          │
│ Experience:  [5    ] years       │
│ LinkedIn:    [____________]      │
│ CV URL:      [____________]      │
│                                  │
│           [Cancel] [Save]        │
└──────────────────────────────────┘
```

---

## 🚀 Criterios de Éxito

- ✅ **UI Refleja HealthCore**: Branding sanitario visible
- ✅ **Etapas Mapeadas**: PROSPECT → HIRED (8 etapas) + REJECTED
- ✅ **Feedback Visual**: Toast en crear, editar, cambiar estado/etapa, añadir nota
- ✅ **CRUD Completo**: Todas las operaciones funcionan sin errors
- ✅ **Build Success**: `npm run build` y `npm run lint` pasan
- ✅ **.env.example Presente**: Archivo de configuración de ejemplo
- ✅ **BRIEFING.md Actualizado**: Documento M3 en docs/00-CONTEXT/

---

## 📝 Configuración de Entorno

Crear `.env.local` en `uis/talent-pipeline-tracker/`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXT_PUBLIC_APP_ENV=development
NEXT_PUBLIC_HEALTHCARE_MODE=true
NEXT_PUBLIC_APP_TITLE=HealthCore - Candidates Tracker
```

---

## 🔄 Próximos Pasos (M4)

Después de M3:
1. Validación de entrada + sanitización
2. Tests unitarios e integración (Jest + React Testing Library)
3. Autenticación y autorización (JWT)
4. Deployment a producción (Vercel o similar)

---

**Versión**: 1.0  
**Responsable**: HealthCore Engineering Team  
**Última Actualización**: 4 de Diciembre de 2026
