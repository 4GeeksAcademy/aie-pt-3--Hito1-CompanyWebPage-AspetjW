# HealthCore - Briefing Empresarial

## 🏥 Identidad de la Empresa

**Nombre**: HealthCore  
**Sector**: Healthcare Technology & Insurance Claims Management  
**Región**: US + UK  
**Misión**: Transformar la gestión de reclamaciones de seguros médicos mediante IA y automatización, reduciendo tiempos de procesamiento y mejorando la experiencia de pacientes y proveedores.

---

## 🎯 Problemas que Resolvemos

### 1. **Retraso en Procesamiento de Reclamaciones**
- Reclamaciones médicas procesadas manualmente tardan semanas
- Sistema actual: hojas de cálculo compartidas + correos
- **Solución**: Automatización de revisión inicial y señalización de riesgo con IA

### 2. **Denegaciones Inesperadas y Apelaciones Costosas**
- 25-30% de reclamaciones denegadas sin causa clara
- Pacientes y proveedores desconocen razones específicas
- **Solución**: Reglas de negocio transparentes y reportes detallados

### 3. **Fragmentación de Datos Clínicos**
- Notas médicas dispersas en múltiples sistemas
- Falta estructura para análisis predictivo
- **Solución**: Centralización de documentación clínica con tipado estructurado

### 4. **Inasistencia No Predicha en Citas**
- 15-20% de no-shows sin patrón identificable
- Impacto económico: pérdida de ingresos y desincentivo operativo
- **Solución**: Modelos predictivos basados en datos de pacientes y comportamiento

---

## 👥 Usuarios Objetivo

### 1. **Equipo de People & Talent**
- Gestión de candidatos en campañas de selección
- Seguimiento de etapas del pipeline (Application → Hire/Reject)
- Notas internas, cambios de estado, registros de nuevos candidatos

### 2. **Revisores de Reclamaciones**
- Análisis de reclamaciones médicas
- Señalización automática de riesgos y casos fuera de lo normal
- Acceso a documentación clínica y reglas de negocio

### 3. **Analistas de Datos**
- Generación de reportes de desempeño de proveedores
- Análisis de patrones de inasistencia
- Segmentación de riesgo de pacientes

### 4. **Administradores de Sistema**
- Configuración de reglas de validación
- Monitoreo de integridad de datos
- Auditoría de cambios

---

## 📊 Datos Principales

### Entidades Clave

#### **1. Reclamación**
```typescript
{
  id: string;                      // UUID
  numeroReclamacion: string;       // Número legible
  idPaciente: string;              // Referencia a paciente
  idProveedor: string;             // Referencia a proveedor
  fechaEnvio: Date;                // Fecha de envío
  montoReclamacion: number;        // Monto en USD
  montoDenegado: number;           // Monto rechazado
  montoAprobado: number;           // Monto aprobado
  estado: "ENVIADA" | "EN_REVISION" | "APROBADA" | "PARCIALMENTE_APROBADA" | "DENEGADA" | "APELADA";
  razonesRechazo: string[];        // Códigos de razones
  fechaServicio: Date;             // Cuándo se brindó el servicio
  fechaActualizacion: Date;        // Última modificación
  region: "US" | "UK";             // Región
  prioridad: "BAJA" | "MEDIA" | "ALTA"; // Nivel de riesgo
  requiereRevisionIA: boolean;     // Revisión asistida
  notas: string;                   // Notas clínicas/admin
}
```

#### **2. Paciente**
```typescript
{
  id: string;                      // UUID
  nombre: string;                  // Nombre
  apellido: string;                // Apellido
  fechaNacimiento: Date;           // Fecha de nacimiento
  correo: string;                  // Email
  telefonoContacto: string;        // Teléfono
  fechaRegistro: Date;             // Fecha registro
  totalCitas: number;              // Total de citas programadas
  citasFaltadas: number;           // Citas no-show
  fechaUltimaVisita: Date | null;  // Última visita
  puntuacionRiesgo: number;        // 0-100 (predicción no-show)
  region: "US" | "UK";             // Región
}
```

#### **3. Proveedor**
```typescript
{
  id: string;                      // UUID
  nombre: string;                  // Nombre
  tipoProveedor: "HOSPITAL" | "CLINICA" | "LABORATORIO" | "FARMACIA" | "ESPECIALISTA";
  npi: string;                     // ID Nacional del Proveedor
  reclamacionesEnviadas: number;   // Volumen
  tasaDenegacion: number;          // % de denegación
  region: "US" | "UK";             // Región
  montoPromedioCita: number;       // Promedio por cita
  especialidades: string[];        // Lista de especialidades
}
```

#### **4. Cita Médica**
```typescript
{
  id: string;                      // UUID
  idPaciente: string;              // Referencia a paciente
  idProveedor: string;             // Referencia a proveedor
  fechaCita: Date;                 // Fecha/hora
  estado: "PROGRAMADA" | "COMPLETADA" | "FALTADA" | "CANCELADA";
  duracionMinutos: number;         // Duración
  tipoVisita: "PRESENCIAL" | "TELEMEDICA";
  razonVisita: string;             // Motivo
  montoFacturado: number;          // Monto facturado
  region: "US" | "UK";             // Región
}
```

#### **5. Nota Clínica**
```typescript
{
  id: string;                      // UUID
  idPaciente: string;              // Referencia a paciente
  idProveedor: string;             // Referencia a proveedor
  fechaCreacion: Date;             // Fecha creación
  contenido: string;               // Texto de la nota
  tipo: "DIAGNOSTICO" | "EVOLUCION" | "ALTA" | "CONSULTA_EXTERNA";
  diagnosticos: string[];          // Códigos ICD-10
  medicamentos: string[];          // Medicamentos prescritos
  recomendaciones: string[];       // Recomendaciones de seguimiento
  region: "US" | "UK";             // Región
}
```

---

## 🔐 Reglas de Negocio Críticas

### Reclamaciones
- Monto aprobado + denegado ≤ monto reclamación (tolerancia ±$0.01)
- Si estado = "DENEGADA", razonesRechazo no puede estar vacío
- fechaServicio < fechaEnvio
- Prioridad basada en monto y estado

### Pacientes
- Email válido (patrón: `^[^\s@]+@[^\s@]+\.[^\s@]+$`)
- fechaNacimiento siempre en el pasado
- citasFaltadas ≤ totalCitas
- puntuacionRiesgo: 0-100

### Proveedores
- NPI: exactamente 10 dígitos
- tasaDenegacion: 0-100%
- Especialidades no vacías
- montoPromedioCita > 0

### Citas
- Si estado = "FALTADA", debe haber evidencia
- duracionMinutos > 0
- fechaCita válida

### Notas Clínicas
- contenido ≥ 10 caracteres
- diagnosticos no vacío
- fechaCreacion ≤ hoy

---

## 📈 Reportes Clave

### 1. Reporte de Estadísticas de Reclamaciones
- Total de reclamaciones y montos (enviado, aprobado, denegado)
- Tasa de denegación por región y prioridad
- Razones de rechazo más comunes (top 5)
- Distribución por estado

### 2. Reporte de Análisis de Pacientes
- Tasa de inasistencia general
- Distribución de riesgo (bajo, medio, alto)
- Pacientes de alto riesgo (puntuación ≥ 70)
- Inasistencias por región

### 3. Reporte de Desempeño de Proveedores
- Top 5 proveedores por volumen
- Desempeño por región
- Especialidades más comunes
- Tasa de denegación promedio

### 4. Reporte de Predicción de Inasistencia
- Tasa de no-show por tipo de visita (presencial vs telemédica)
- Top 10 pacientes de alto riesgo
- Correlación de edad y no-show
- Distribución regional

---

## 📊 Data Pipelines y Telemetría

### Arquitectura de Eventos

Todos los cambios en el sistema generan eventos de telemetría en la tabla `telemetry_events` (capturada en M2 de Telemetría). Este BRIEFING define cómo convertir esos eventos en reportes ejecutivos mediante **tres pipelines de datos independientes**, uno para cada área crítica de negocio.

#### Tipos de Eventos Capturados

**Dominio de Reclamaciones**:
- `claim_created`: Reclamación nueva enviada
  - `claim_id`, `provider_id`, `patient_id`, `amount`, `region`, `created_at`
- `claim_status_changed`: Cambio de estado (ENVIADA → EN_REVISION → APROBADA/DENEGADA)
  - `claim_id`, `old_status`, `new_status`, `updated_at`, `updated_by`
- `claim_approved`: Reclamación aprobada (monto completo o parcial)
  - `claim_id`, `approved_amount`, `approved_at`
- `claim_rejected`: Reclamación denegada
  - `claim_id`, `rejection_reasons` (array), `rejected_at`
- `claim_appealed`: Apelación iniciada
  - `claim_id`, `appeal_reason`, `appealed_at`, `appealed_by`

**Dominio de Pacientes**:
- `patient_registered`: Paciente nuevo en sistema
  - `patient_id`, `region`, `registered_at`
- `appointment_scheduled`: Cita programada
  - `appointment_id`, `patient_id`, `provider_id`, `scheduled_date`, `appointment_type`, `scheduled_at`
- `appointment_completed`: Cita asistida
  - `appointment_id`, `patient_id`, `completed_at`
- `appointment_no_show`: No-show (inasistencia)
  - `appointment_id`, `patient_id`, `provider_id`, `no_show_at`

**Dominio de Proveedores**:
- `provider_added`: Proveedor registrado
  - `provider_id`, `specialties`, `npi`, `region`, `added_at`
- `provider_metrics_updated`: Actualización de métricas (volumen, tasas)
  - `provider_id`, `monthly_volume`, `denial_rate`, `updated_at`

---

### Pipeline 1: Business Performance Report (Reporting de Reclamaciones)

**Propósito**: Producir un reporte ejecutivo diario de desempeño de reclamaciones para Head of Claims y el CEO, respondiendo: "¿Cómo procesamos reclamaciones hoy? ¿Estamos cumpliendo SLAs?"

**Frecuencia**: Diaria (00:30 UTC, después del cierre de día)

**KPIs Producidos** (tabla destino: `reporting.claims_performance_daily`):
- `report_date`: Fecha del reporte (DATE)
- `total_claims_received`: Total de reclamaciones recibidas en el día (INT)
- `total_amount_received`: Suma de montos (DECIMAL(15,2))
- `claims_approved`: Reclamaciones aprobadas (INT)
- `claims_approved_amount`: Suma de aprobados (DECIMAL)
- `claims_denied`: Reclamaciones denegadas (INT)
- `claims_denied_amount`: Suma de denegados (DECIMAL)
- `claims_appealed`: Apelaciones iniciadas (INT)
- `avg_processing_time_hours`: Tiempo medio (ENVIADA → APROBADA/DENEGADA) (DECIMAL)
- `denial_rate_percent`: Tasa de denegación (denials / total) × 100 (DECIMAL)
- `processing_sla_met`: ¿Cumplimos SLA < 72 horas? (BOOLEAN)
- `by_region`: JSON con breakdown por US/UK
- `created_at`: Timestamp de generación (TIMESTAMP)

**Estrategia de Idempotencia**:
- **Clave primaria**: `(report_date)` — cada día produce 1 fila
- **Manejo de reintento**: Si falla durante carga, delete por `report_date` y reintentar (upsert por DELETE + INSERT)
- **Eventos tardíos**: Las reclamaciones que llegan después de 00:30 se incluyen en el reporte del día siguiente

**Tabla Fuente**: `telemetry_events` filtrada por:
- `event_type IN ('claim_created', 'claim_status_changed', 'claim_approved', 'claim_rejected', 'claim_appealed')`
- `created_at >= DATE_TRUNC('day', NOW() - INTERVAL '1 day')` AND `created_at < DATE_TRUNC('day', NOW())`

---

### Pipeline 2: Provider Performance Report (Desempeño de Proveedores)

**Propósito**: Producir un reporte mensual de desempeño de proveedores, ranking y segmentación, respondiendo: "¿Qué proveedores están generando más reclamos? ¿Cuál es su tasa de denegación?"

**Frecuencia**: Mensual (1º de cada mes a las 02:00 UTC, covering mes anterior)

**KPIs Producidos** (tabla destino: `reporting.provider_performance_monthly`):
- `report_month`: Año-mes (DATE, primer día del mes)
- `provider_id`, `provider_name`, `npi`, `specialties` (JSON)
- `total_claims`: Reclamaciones procesadas (INT)
- `total_amount`: Suma de montos (DECIMAL)
- `approved_claims`: Aprobadas (INT)
- `denied_claims`: Denegadas (INT)
- `denial_rate_percent`: Tasa de denegación (DECIMAL)
- `avg_claim_amount`: Monto medio por reclamación (DECIMAL)
- `region`: US o UK (VARCHAR)
- `performance_tier`: Segmentación ("GOLD", "SILVER", "BRONZE", "REVIEW") basada en denial_rate y volumen
- `created_at`: TIMESTAMP

**Estrategia de Idempotencia**:
- **Clave primaria**: `(report_month, provider_id)` — cada proveedor tiene 1 fila por mes
- **Reintento**: Upsert por DELETE por `(report_month, provider_id)` + INSERT
- **Eventos tardíos**: Las reclamaciones del mes se "cierran" el 1º del mes siguiente a las 02:00 UTC

**Tabla Fuente**: `telemetry_events` filtrada por:
- `event_type IN ('claim_created', 'claim_approved', 'claim_rejected')`
- Mes objetivo (ej. EXTRACT(YEAR_MONTH FROM created_at) = '2026-12')

---

### Pipeline 3: Patient Risk Score Report (Predicción de Riesgo de No-Show)

**Propósito**: Producir un reporte semanal de riesgo de no-show de pacientes, identificando quién tiene mayor probabilidad de faltar a citas, respondiendo: "¿A qué pacientes debemos enfocarnos en recordatorios?"

**Frecuencia**: Semanal (cada lunes a las 03:00 UTC, covering semana anterior)

**KPIs Producidos** (tabla destino: `reporting.patient_risk_scores_weekly`):
- `report_week`: Lunes de la semana (DATE)
- `patient_id`, `patient_age`, `region` (US/UK)
- `historical_no_show_count`: Inasistencias en últimos 6 meses (INT)
- `historical_total_appointments`: Total citas en últimos 6 meses (INT)
- `historical_no_show_rate`: (no_shows / total) × 100 (DECIMAL)
- `risk_score`: Puntuación 0-100 (INT)
  - Fórmula: `(historical_no_show_rate × 0.5) + (age_factor × 0.3) + (region_factor × 0.2)`
  - `age_factor`: >60 años → 20, 40-60 → 10, <40 → 5
  - `region_factor`: UK → 15, US → 10
- `risk_tier`: Categoría ("HIGH": >70, "MEDIUM": 40-70, "LOW": <40)
- `upcoming_appointments_count`: Citas programadas para siguiente mes (INT)
- `created_at`: TIMESTAMP

**Estrategia de Idempotencia**:
- **Clave primaria**: `(report_week, patient_id)` — cada paciente tiene 1 fila por semana
- **Reintento**: Upsert por DELETE por `(report_week, patient_id)` + INSERT
- **Eventos tardíos**: Las inasistencias se consolidan el lunes siguiente

**Tabla Fuente**: `telemetry_events` filtrada por:
- `event_type IN ('appointment_completed', 'appointment_no_show')`
- Histórico de 6 meses previos al lunes de la semana de reporte

---

### Integración: Endpoints de Consumo

Los tres pipelines producen sus resultados en tablas bajo el esquema `reporting`, separadas de `telemetry_events` y del reporte técnico de telemetría (`GET /telemetry/report`).

**Endpoints nuevos en `services/reporting/`** (separado de `services/telemetry/`):

1. **GET /reporting/claims/performance**
   - Query: `?start_date=YYYY-MM-DD&end_date=YYYY-MM-DD&region=US|UK` (default: últimos 30 días)
   - Response: Array de `reporting.claims_performance_daily`
   - Consumidor: Head of Claims, CEO

2. **GET /reporting/providers/performance**
   - Query: `?report_month=YYYY-MM&performance_tier=GOLD|SILVER|BRONZE|REVIEW` (default: mes anterior)
   - Response: Array de `reporting.provider_performance_monthly` ordenado por denial_rate descendente
   - Consumidor: Chief Medical Officer, Ops

3. **GET /reporting/patients/risk-scores**
   - Query: `?report_week=YYYY-MM-DD&risk_tier=HIGH|MEDIUM|LOW&region=US|UK` (default: semana anterior)
   - Response: Array de `reporting.patient_risk_scores_weekly` ordenado por risk_score descendente
   - Consumidor: Patient Engagement, Ops

4. **POST /reporting/trigger-manual** (admin only)
   - Body: `{ "pipeline": "claims|providers|patients", "force_recompute": true }`
   - Response: `{ "job_id", "status", "scheduled_at" }`
   - Disparador manual si se requiere regenerar un reporte

---

### Log de Ejecución (Auditoría del Pipeline)

Cada corrida del pipeline registra una entrada en `reporting.pipeline_execution_log`:

```sql
CREATE TABLE reporting.pipeline_execution_log (
  execution_id UUID PRIMARY KEY,
  pipeline_name VARCHAR(50),          -- 'claims', 'providers', 'patients'
  report_date DATE,                    -- Fecha del reporte generado
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  status VARCHAR(20),                  -- 'RUNNING', 'COMPLETED', 'FAILED'
  records_processed INT,
  records_loaded INT,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

Mínimos campos registrados por corrida:
- `execution_id`: ID único (UUID)
- `pipeline_name`: Qué pipeline corrió
- `report_date`: Cobertura de qué período
- `started_at` / `completed_at`: Duración
- `status`: Resultado (COMPLETED, FAILED, PARTIAL)
- `records_processed` / `records_loaded`: Volumen procesado vs. cargado
- `error_message`: Si falló, qué salió mal

**Propósito**: Auditar, debuggear, detectar gaps de datos o fallos silenciosos

---

## 🛠️ Stack Tecnológico

### Backend
- **Node.js** 18+
- **TypeScript** 5.3+
- **FastAPI** (Python) para modelos de IA
- **PostgreSQL** para persistencia

### Frontend
- **Next.js** 14 (App Router)
- **React** 18
- **TypeScript**
- **Tailwind CSS** v4
- **React Hooks** (sin Redux/Zustand)

### Infraestructura
- **Docker** para containerización
- **GitHub Actions** para CI/CD
- **Vercel/AWS** para deployment

### Utilerías
- **Jest** para testing
- **ESLint** para linting
- **Prettier** para formatteo

---

## 📋 Estándares de Desarrollo

### Código
- TypeScript strict mode (no `any`)
- Funciones puras e inmutables
- Responsabilidad única
- Nombres descriptivos (camelCase funciones, PascalCase tipos)

### Commits
- Formato: `type(scope): descripción`
- Tipos: feat, fix, docs, style, refactor, test, chore
- Incluir co-author cuando sea colaborativo

### Ramas
- Nueva rama por milestone: `feat/milestone-X-{nombre}`
- Merge a `main` vía PR con revisión
- Histórico limpio sin merge commits

### Documentación
- Español/Castellano para comentarios
- JSDoc para funciones públicas
- README.md por componente mayor
- Ejemplos de uso incluidos

---

## ✅ Hitos Completados

| Hito | Título | Estado | Rama |
|------|--------|--------|------|
| M1 | Setup Inicial | ✅ | - |
| M2 | TypeScript Utilities | ✅ | `feat/milestone-2-typescript-utilities` |
| M3 | Talent Pipeline Tracker | ✅ | `feat/milestone-3-talent-pipeline-tracker` |
| M4 | AI-driven Engineering (Memory Bank) | 🔄 | `feature/agent-memory-bank` |

---

## 🚀 Próximos Pasos

1. **M4**: Configuración de Memory Bank y Agents
2. **M5**: Implementación del dashboard de Analytics
3. **M6**: Sistema de notificaciones en tiempo real
4. **M7**: Integración de modelos de IA predictiva

---

**Versión**: 2.0.0  
**Última actualización**: 21 de noviembre de 2026  
**Responsable**: HealthCore Engineering Team
