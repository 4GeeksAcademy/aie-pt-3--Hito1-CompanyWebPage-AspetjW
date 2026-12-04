# 🏗️ Índice de Diseño de Pipelines de Datos de HealthCore

**Versión**: 1.0.0  
**Fecha**: Noviembre 2026  
**Estado**: Phase 1 Deliverable ✅  
**Próxima Fase**: Phase 2 Implementación (Diciembre 2026)

---

## 📚 Estructura de Documentación

Este directorio contiene el diseño completo del ETL pipeline que transforma eventos de telemetría en reportes ejecutivos de negocio para HealthCore.

### 📖 Documentos Principales

#### **1. PIPELINE_DESIGN_PART1.md** (11.7 KB)
**Cobertura**: Phase 1-3 (Análisis, Diseño, Resiliencia)

- **Phase 1: Análisis del Estado Actual**
  - Qué existe hoy: tabla `telemetry_events`, eventos capturados
  - Qué falta: Prefect, tablas reporting, endpoints
  - Gap analysis explícito

- **Phase 2: Diseño Detallado**
  - **Pipeline 1**: Claims Performance Report (diario)
  - **Pipeline 2**: Provider Performance Report (mensual)
  - **Pipeline 3**: Patient Risk Scores (semanal)
  - Extracción, transformación, carga especificadas para cada pipeline
  - SQL de agregación + lógica de negocio

- **Phase 3: Resiliencia e Idempotencia**
  - Estrategia DELETE + INSERT atómico (upsert idempotente)
  - Manejo de eventos tardíos (late-arriving data)
  - Configuración de reintentos y timeouts
  - Tabla de auditoría `pipeline_execution_log`

---

#### **2. PIPELINE_DESIGN_PART2.md** (24.7 KB)
**Cobertura**: Phase 4-5 (Prefect, Endpoints)

- **Phase 4: Mapeo Prefect 2.x**
  - Estructura de proyecto (flows/, tasks/, blocks/)
  - Database Block reutilizable
  - 4 tareas: Extract, Transform, Load, Audit
  - 3 flows: claims_daily, providers_monthly, patients_weekly
  - Configuración de retries, timeouts, logging

- **Phase 5: Integración de Endpoints**
  - Esquemas Pydantic (4 tipos de response)
  - 5 rutas FastAPI GET/POST
  - Query parameters y filtros
  - Autenticación (Bearer token)
  - Endpoint manual trigger (admin only)

---

## 🎯 Por Dónde Empezar

### 👤 Para Product/Business Analyst
1. Lee [PIPELINE_DESIGN_PART1.md](./PIPELINE_DESIGN_PART1.md) → Phase 2 (Diseño Detallado)
2. Verifica que las 3 pipelines generan los reportes que necesitas
3. Valida KPIs y frecuencias en BRIEFING.md

### 👨‍💻 Para Data Engineer / Backend Developer
1. Lee ambas partes en orden: PART1 → PART2
2. Implementa en esta secuencia:
   - Crear tablas: `reporting.*` + `pipeline_execution_log` (DDL)
   - Instalar Prefect: `pip install -r requirements.txt`
   - Implementar flows en `flows/`
   - Implementar endpoints en `services/reporting/`
3. Valida idempotencia con reintentos

### 🏗️ Para Architect / Tech Lead
1. Lee PART2 → Phase 4 (Mapeo Prefect)
2. Verifica que la estructura de Prefect cumpla estándares del proyecto
3. Revisa manejo de errores y logging

---

## 🔗 Referencias Cruzadas

| Referencia | Ubicación |
|-----------|-----------|
| **Requisitos de negocio** | `/BRIEFING.md` (sección "Data Pipelines y Telemetría", líneas 207-406) |
| **Estructura real del monorepo** | `memory-bank/techContext.md` |
| **Telemetría capturada** | M2 — eventos definidos en `telemetry_events` table schema |
| **Protocolo de agentes** | `AGENTS.md` (Phase 1-5 approval workflow) |
| **Histórico de decisiones** | `memory-bank/progress.md` (sección M6) |

---

## ✅ Validación de Entrega (Phase 1 Checklist)

- [x] Archivo index exists: `/services/pipelines/` with PART1 + PART2
- [x] Estado actual analizado (gap analysis)
- [x] Propósito de cada pipeline claramente definido (1 línea)
- [x] Extracción documentada: fuentes, filtros, cadencia
- [x] Transformación especificada: SQL + lógica paso a paso
- [x] Carga explicada: tablas destino, upsert idempotente
- [x] Idempotencia garantizada: DELETE + INSERT atómico
- [x] Resiliencia documentada: duplicados, eventos tardíos, reintentos
- [x] Auditoría especificada: tabla + tareas de logging
- [x] Prefect flows mapeados: 3 flows con tasks explícitas
- [x] Endpoints diseñados: 5 rutas HTTP con autenticación
- [x] Esquemas Pydantic definidos: 4 response types
- [x] Autenticación: Bearer token incluido en todas las llamadas protegidas
- [x] Gestión de errores: HTTP 4xx/5xx con mensajes legibles

---

## 📊 Estadísticas de Entrega

| Métrica | Valor |
|---------|-------|
| Total líneas Markdown | ~36,000 |
| Figuras/diagramas | 0 (texto puro) |
| Tablas (SQL, configuración) | 12+ |
| Código pseudocódigo | 50+ líneas |
| Endpoints especificados | 5 |
| Flows Prefect mapeados | 3 |
| Tasks (E-T-L-A) | 10+ |
| Esquemas Pydantic | 4 |
| Decisiones arquitectónicas | 5+ |

---

## 🚀 Próximas Fases (Phase 2+)

### Phase 2: Implementación (Diciembre 2026)
```
[ ] DDL: Crear tablas reporting.* + pipeline_execution_log
[ ] Instalar Prefect: pip install -r requirements.txt
[ ] Implementar flows: services/pipelines/flows/*.py
[ ] Implementar tasks: services/pipelines/tasks/*.py
[ ] Deploy deployments: prefect deployment build + schedule
[ ] Testing: E2E para cada pipeline
```

### Phase 3: Validación & Monitoreo (Enero 2027)
```
[ ] Testing en staging (con datos reales filtrados)
[ ] Validar idempotencia (reintentos sin duplicados)
[ ] Setup alertas en Prefect UI
[ ] Documentar runbooks de recuperación
[ ] Deploy a producción
```

---

## 📞 Contacto y Escalación

| Pregunta | Responsable | Archivo |
|----------|-------------|---------|
| ¿Qué reportes genera cada pipeline? | Product Manager | PART1 → Phase 2 |
| ¿Cómo se implementa la idempotencia? | Data Engineer | PART1 → Phase 3 |
| ¿Cómo se configura Prefect? | DevOps | PART2 → Phase 4 |
| ¿Cuáles son los endpoints disponibles? | Backend Dev | PART2 → Phase 5 |
| ¿Cómo se autenticar las llamadas? | Backend Dev | PART2 → Phase 5 |

---

## 📌 Convenciones de Nomenclatura

**Pipelines**:
- `claims_daily` — Claims Performance Report (diario)
- `providers_monthly` — Provider Performance Report (mensual)
- `patients_weekly` — Patient Risk Scores (semanal)

**Tablas**:
- `reporting.claims_performance_daily`
- `reporting.provider_performance_monthly`
- `reporting.patient_risk_scores_weekly`
- `reporting.pipeline_execution_log` (auditoría)

**Eventos**:
- Fuente: `telemetry_events` (capturados desde frontend/backend)
- Tipos: `claim_created`, `claim_status_changed`, `provider_updated`, `patient_updated`

---

## 🔐 Notas Importantes

1. **Idempotencia es Crítica**: Ninguna pipeline debe duplicar datos al reintentar. Usa PRIMARY KEY + DELETE + INSERT.

2. **Auditoría Obligatoria**: Cada ejecución se registra en `pipeline_execution_log`. Crítico para debugging y compliance.

3. **Autenticación en Endpoints**: Todos los endpoints reportes requieren Bearer token. Validar en middleware.

4. **Late-Arriving Events**: Las pipelines siempre leen últimos 2 días (no solo 24h) para recuperar atrasados.

5. **Frecuencias No Negociables**:
   - Claims: Diario @ 02:00 AM UTC
   - Providers: Mensual @ 01:00 AM UTC primer día del mes
   - Patients: Semanal @ 01:00 AM UTC (lunes)

---

**Versión**: 1.0.0  
**Estado**: Phase 1 Deliverable ✅  
**Próxima revisión**: Después de completar Phase 2 Implementación  
**Autores**: Data Engineering Team + Backend Team
