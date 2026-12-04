# 🏗️ Diseño de Pipelines de Datos de HealthCore

**Versión**: 1.0.0  
**Fecha**: Noviembre 2026  
**Responsable**: Data Engineering Team  
**Estado**: Phase 1 Deliverable

---

## 📋 Propósito

Este documento especifica el diseño de tres pipelines independientes que transforman eventos de telemetría (`telemetry_events`) en reportes ejecutivos de negocio. Los pipelines se orquestan con **Prefect 2.x**, persisten en tablas de `reporting.*`, y exponen sus resultados vía endpoints FastAPI.

---

## 🔍 Phase 1: Análisis del Estado Actual

### Qué Existe Hoy

| Componente | Estado | Detalles |
|-----------|--------|---------|
| Tabla `telemetry_events` | ✅ Creada | Captura 6 tipos de eventos (claims, patients, providers) desde frontend y backend |
| Eventos capturados | ✅ Activos | Eventos de creación, actualización y cambio de estado |
| Endpoints `/telemetry/*` | ✅ Implementados | POST para ingesta, GET para debugging |
| Tablas `reporting.*` | ⚠️ Esquema definido | Existen en BRIEFING, aún sin crear en DB |
| Orquestación (Prefect) | ❌ No configurado | Framework elegido, instalación pendiente |
| Endpoints `/reporting/*` | ⚠️ Esquema definido | Endpoints en BRIEFING, aún sin implementar |

### Brecha Identificada (Gap Analysis)

**Lo que falta para Fase 2-5**:
1. **Infraestructura de BD**: Crear tablas `reporting.*` (3 principales + 1 audit log)
2. **Lógica de transformación**: Scripts SQL y Python para Extract-Transform-Load
3. **Orquestación**: Configurar flows/tasks de Prefect, horarios, reintentos
4. **Endpoints**: Implementar FastAPI routes en `services/reporting/`
5. **Resiliencia**: Manejar duplicados, eventos tardíos, timeouts de red

---

## 🎯 Phase 2: Diseño Detallado

### Pipeline 1: Claims Performance Report (Diario)

#### 1.1 Propósito
Generar reporte ejecutivo diario de rendimiento de reclamaciones: cantidad procesada, tasas de aprobación/rechazo, monto promedio, razones top de rechazo.

#### 1.2 Extracción (E)
```
Fuente:       telemetry_events
Filtro:       event_type IN ('claim_created', 'claim_status_changed')
              AND event_date >= DATE(NOW()) - 1  /* últimas 24h */
              AND processed = FALSE               /* evitar duplicados */
Cadencia:     Diaria, 02:00 AM UTC (después del cierre del día)
Payload:      {
  claim_id,
  patient_id,
  provider_id,
  amount,
  status,
  status_changed_to,
  rejection_reason,
  event_type,
  event_timestamp
}
```

#### 1.3 Transformación (T)
```sql
-- Paso 1: Enriquecer con contexto (JOIN con Claims, Patients)
SELECT 
  event.claim_id,
  event.patient_id,
  event.provider_id,
  claims.amount,
  claims.status,
  claims.rejection_reason,
  event.event_timestamp
FROM telemetry_events event
JOIN claims ON event.claim_id = claims.id
WHERE event.event_type IN ('claim_created', 'claim_status_changed')
  AND event_date >= DATE(NOW()) - 1;

-- Paso 2: Agregar por report_date
SELECT
  DATE(NOW()) as report_date,
  COUNT(DISTINCT claim_id) as total_claims,
  COUNT(CASE WHEN status = 'APPROVED' THEN 1 END) as approved_count,
  COUNT(CASE WHEN status = 'DENIED' THEN 1 END) as denied_count,
  COUNT(CASE WHEN status = 'PENDING' THEN 1 END) as pending_count,
  AVG(amount) as avg_amount,
  SUM(amount) as total_amount,
  PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY amount) as median_amount,
  -- Top 5 razones de rechazo
  ARRAY_AGG(DISTINCT rejection_reason ORDER BY COUNT(*) DESC LIMIT 5) as top_rejection_reasons,
  NOW() as created_at
FROM enriched_claims_view
GROUP BY report_date;
```

#### 1.4 Carga (L) — Tabla Destino
```
Tabla:    reporting.claims_performance_daily
Formato:  Upsert (PRIMARY KEY: report_date)
Schema:   {
  report_date DATE,
  total_claims INT,
  approved_count INT,
  denied_count INT,
  pending_count INT,
  avg_amount DECIMAL(10,2),
  total_amount DECIMAL(12,2),
  median_amount DECIMAL(10,2),
  top_rejection_reasons TEXT[],
  created_at TIMESTAMP,
  PRIMARY KEY (report_date)
}
```

---

### Pipeline 2: Provider Performance Report (Mensual)

#### 2.1 Propósito
Generar reporte mensual de desempeño de proveedores: volumen de reclamaciones, tasa de aprobación, especialidades top, desempeño por región.

#### 2.2 Extracción (E)
```
Fuente:       telemetry_events
Filtro:       event_type IN ('claim_created', 'claim_status_changed', 'provider_updated')
              AND event_date >= DATE_TRUNC('month', NOW()) - '1 month'
              AND processed = FALSE
Cadencia:     Mensual, primer día del mes 01:00 AM UTC
Payload:      {
  provider_id,
  event_type,
  claim_id,
  amount,
  status,
  event_timestamp,
  provider_specialty,
  provider_region
}
```

#### 2.3 Transformación (T)
```sql
-- Paso 1: Enriquecer proveedores
SELECT
  p.id as provider_id,
  p.name,
  p.specialty,
  p.region,
  COUNT(DISTINCT c.id) as claim_count,
  COUNT(CASE WHEN c.status = 'APPROVED' THEN 1 END) as approved_count,
  ROUND(100.0 * COUNT(CASE WHEN c.status = 'APPROVED' THEN 1 END) / 
        NULLIF(COUNT(*), 0), 2) as approval_rate,
  AVG(c.amount) as avg_claim_amount,
  SUM(c.amount) as total_claim_amount
FROM providers p
LEFT JOIN claims c ON p.id = c.provider_id
  AND DATE_TRUNC('month', c.created_at) = DATE_TRUNC('month', NOW())
GROUP BY p.id, p.name, p.specialty, p.region;

-- Paso 2: Top 5 proveedores por volumen y por región
SELECT
  EXTRACT(YEAR FROM DATE_TRUNC('month', NOW())) as year,
  EXTRACT(MONTH FROM DATE_TRUNC('month', NOW())) as month,
  provider_id,
  name,
  specialty,
  region,
  claim_count,
  approval_rate,
  avg_claim_amount,
  RANK() OVER (ORDER BY claim_count DESC) as rank_by_volume,
  RANK() OVER (PARTITION BY region ORDER BY claim_count DESC) as rank_by_region,
  NOW() as created_at
FROM enriched_providers_view;
```

#### 2.4 Carga (L) — Tabla Destino
```
Tabla:    reporting.provider_performance_monthly
Formato:  Upsert (PRIMARY KEY: year, month, provider_id)
Schema:   {
  year INT,
  month INT,
  provider_id UUID,
  name VARCHAR,
  specialty VARCHAR,
  region VARCHAR,
  claim_count INT,
  approval_rate DECIMAL(5,2),
  avg_claim_amount DECIMAL(10,2),
  rank_by_volume INT,
  rank_by_region INT,
  created_at TIMESTAMP,
  PRIMARY KEY (year, month, provider_id)
}
```

---

### Pipeline 3: Patient Risk Scores (Semanal)

#### 3.1 Propósito
Generar puntuación semanal de riesgo de pacientes basada en patrón de reclamaciones: frecuencia, monto promedio, ratio de rechazo.

#### 3.2 Extracción (E)
```
Fuente:       telemetry_events
Filtro:       event_type IN ('claim_created', 'claim_status_changed', 'patient_updated')
              AND event_date >= DATE(NOW()) - 7  /* últimos 7 días */
              AND processed = FALSE
Cadencia:     Semanal, lunes 01:00 AM UTC
Payload:      {
  patient_id,
  event_type,
  claim_id,
  amount,
  status,
  event_timestamp
}
```

#### 3.3 Transformación (T)
```sql
-- Paso 1: Calcular métricas por paciente (últimos 90 días rolling)
SELECT
  p.id as patient_id,
  COUNT(DISTINCT c.id) as claim_count_90d,
  COUNT(CASE WHEN c.status = 'DENIED' THEN 1 END) as denied_count_90d,
  ROUND(100.0 * COUNT(CASE WHEN c.status = 'DENIED' THEN 1 END) / 
        NULLIF(COUNT(*), 0), 2) as denial_rate_90d,
  AVG(c.amount) as avg_claim_amount_90d,
  STDDEV(c.amount) as stddev_claim_amount_90d,
  MAX(c.created_at) as last_claim_date
FROM patients p
LEFT JOIN claims c ON p.id = c.patient_id
  AND c.created_at >= NOW() - INTERVAL '90 days'
GROUP BY p.id;

-- Paso 2: Calcular risk_score (0-100)
-- score = (claim_frequency * 20) + (denial_rate * 30) + (amount_outliers * 50)
SELECT
  DATE(NOW()) as report_week,
  patient_id,
  LEAST(100,
    GREATEST(0,
      (LEAST(claim_count_90d, 5) * 4) +           /* 0-20 pts: frecuencia */
      (denial_rate_90d / 100 * 30) +               /* 0-30 pts: tasa rechazo */
      CASE WHEN AVG_CLAIM_AMOUNT_90D > 
           STDDEV_CLAIM_AMOUNT_90D * 2 THEN 50    /* 0-50 pts: outliers */
           ELSE 0 END
    )
  ) as risk_score,
  claim_count_90d,
  denial_rate_90d,
  last_claim_date,
  NOW() as created_at
FROM patient_metrics_view;
```

#### 3.4 Carga (L) — Tabla Destino
```
Tabla:    reporting.patient_risk_scores_weekly
Formato:  Upsert (PRIMARY KEY: report_week, patient_id)
Schema:   {
  report_week DATE,
  patient_id UUID,
  risk_score INT,                 /* 0-100 */
  claim_count_90d INT,
  denial_rate_90d DECIMAL(5,2),
  last_claim_date TIMESTAMP,
  created_at TIMESTAMP,
  PRIMARY KEY (report_week, patient_id)
}
```

---

## 🔄 Phase 3: Resiliencia e Idempotencia

### Estrategia de Duplicados

**Problema**: Si un pipeline falla a mitad de ejecución (p. ej., conexión BD perdida), ¿cómo evitamos escribir datos dos veces al reintentar?

**Solución: Upsert Idempotente**
```python
# En Prefect task (pseudocódigo)
def load_to_reporting(df, table_name, primary_keys):
    """
    Upsert idempotente: DELETE + INSERT (atomic)
    """
    # Paso 1: Extraer valores de PK del DataFrame
    pk_values = df[primary_keys].drop_duplicates()
    
    # Paso 2: DELETE todas las filas con esas PKs
    with db.transaction():
        for _, row in pk_values.iterrows():
            where_clause = " AND ".join(
                f"{pk} = '{row[pk]}'" for pk in primary_keys
            )
            db.execute(f"DELETE FROM {table_name} WHERE {where_clause}")
        
        # Paso 3: INSERT nuevas filas (atómico — si falla, todo rollback)
        df.to_sql(table_name, db.engine, if_exists='append', index=False)
    
    # Paso 4: Marcar eventos como procesados
    db.execute(f"UPDATE telemetry_events SET processed = TRUE "
               f"WHERE event_id IN ({event_ids_list})")
```

### Eventos Tardíos (Late-Arriving Data)

**Problema**: Un evento capturado hoy llega a telemetría mañana (clock skew, red lenta).

**Solución**: 
- Siempre leer últimos 2 días, no solo últimas 24h → permite recuperar atrasados.
- Usar `event_timestamp` (cliente), no `created_at` (server) para agrupar por día.
- Pipeline es **idempotente** → reejecutar con +1 día no duplica datos, solo sobrescribe.

### Reintentos y Timeouts

**Configuración Prefect**:
```python
@task(
    retries=3,
    retry_delay_seconds=60,
    timeout_seconds=600  # 10 minutos máximo
)
def extract_events(event_type, days=2):
    """Reintentar 3 veces, esperar 60s entre reintentos, timeout 10 min."""
    # Si falla: espera 60s, reintenta
    # Si sigue fallando 3 veces: marcar flow como FAILED
    pass
```

---

## 📊 Tabla de Auditoría

Cada ejecución de pipeline crea un registro en `reporting.pipeline_execution_log`:

```sql
CREATE TABLE reporting.pipeline_execution_log (
  execution_id UUID PRIMARY KEY,
  pipeline_name VARCHAR,          -- "claims_daily" | "providers_monthly" | "patients_weekly"
  status VARCHAR,                 -- "STARTED" | "COMPLETED" | "FAILED"
  started_at TIMESTAMP NOT NULL,
  completed_at TIMESTAMP,
  records_processed INT,
  error_message TEXT,
  execution_duration_seconds INT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Uso en Pipeline**:
```python
@flow(name="claims_daily_flow")
def daily_claims_pipeline():
    exec_id = uuid.uuid4()
    start_time = datetime.now()
    
    try:
        db.log_execution(exec_id, "claims_daily", "STARTED", start_time)
        
        events = extract_events("claim_created", days=2)
        transformed = transform_claims(events)
        rows_loaded = load_to_reporting(transformed, "claims_performance_daily")
        
        db.log_execution(
            exec_id, "claims_daily", "COMPLETED", 
            start_time, datetime.now(), rows_loaded
        )
    except Exception as e:
        db.log_execution(
            exec_id, "claims_daily", "FAILED",
            start_time, datetime.now(), error_message=str(e)
        )
        raise
```

---

**Continúa en PIPELINE_DESIGN_PART2.md** →
