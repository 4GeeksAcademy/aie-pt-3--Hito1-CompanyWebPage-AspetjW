/**
 * Utilidades de Transformación y Agregación
 * Funciones para generar reportes y agregaciones de datos
 */

import type {
  Reclamacion,
  EstadoReclamacion,
  ReporteEstadisticasReclamaciones,
  Paciente,
  ReporteAnalisisPacientes,
  Proveedor,
  TipoProveedor,
  ReporteDesempenoProveedor,
  Cita,
  ReportePrediccionInasistencia,
} from "../types/models";

// ==================== FUNCIONES DE AGREGACIÓN GENÉRICAS ====================

/**
 * Cuenta elementos agrupados por una propiedad
 * Complejidad temporal: O(n)
 *
 * @param items - Array a contar
 * @param propiedad - Propiedad por la cual contar
 * @returns Objeto con conteos por valor
 */
export function contarPorPropiedad<T, K extends keyof T>(
  items: T[],
  propiedad: K
): Record<string, number> {
  if (!Array.isArray(items) || items.length === 0) {
    return {};
  }

  const conteos: Record<string, number> = {};

  for (const item of items) {
    const clave = String(item[propiedad]);
    conteos[clave] = (conteos[clave] || 0) + 1;
  }

  return conteos;
}

/**
 * Suma valores de una propiedad numérica
 * Complejidad temporal: O(n)
 *
 * @param items - Array a sumar
 * @param propiedad - Propiedad numérica a sumar
 * @returns Suma total
 */
export function sumarPorPropiedad<T, K extends keyof T>(
  items: T[],
  propiedad: K
): number {
  if (!Array.isArray(items) || items.length === 0) {
    return 0;
  }

  return items.reduce((suma, item) => {
    const valor = item[propiedad];
    return suma + (typeof valor === "number" ? valor : 0);
  }, 0);
}

/**
 * Calcula el promedio de una propiedad numérica
 * Complejidad temporal: O(n)
 *
 * @param items - Array para calcular promedio
 * @param propiedad - Propiedad numérica a promediar
 * @returns Promedio o 0 si array vacío
 */
export function promediarPorPropiedad<T, K extends keyof T>(
  items: T[],
  propiedad: K
): number {
  if (!Array.isArray(items) || items.length === 0) {
    return 0;
  }

  const suma = sumarPorPropiedad(items, propiedad);
  return suma / items.length;
}

/**
 * Encuentra el valor máximo de una propiedad
 * Complejidad temporal: O(n)
 *
 * @param items - Array de búsqueda
 * @param propiedad - Propiedad numérica
 * @returns Valor máximo o -Infinity si array vacío
 */
export function maximoPorPropiedad<T, K extends keyof T>(
  items: T[],
  propiedad: K
): number {
  if (!Array.isArray(items) || items.length === 0) {
    return -Infinity;
  }

  return items.reduce((maximo, item) => {
    const valor = item[propiedad];
    const numValor = typeof valor === "number" ? valor : 0;
    return Math.max(maximo, numValor);
  }, -Infinity);
}

/**
 * Encuentra el valor mínimo de una propiedad
 * Complejidad temporal: O(n)
 *
 * @param items - Array de búsqueda
 * @param propiedad - Propiedad numérica
 * @returns Valor mínimo o Infinity si array vacío
 */
export function minimoPorPropiedad<T, K extends keyof T>(
  items: T[],
  propiedad: K
): number {
  if (!Array.isArray(items) || items.length === 0) {
    return Infinity;
  }

  return items.reduce((minimo, item) => {
    const valor = item[propiedad];
    const numValor = typeof valor === "number" ? valor : 0;
    return Math.min(minimo, numValor);
  }, Infinity);
}

/**
 * Calcula la mediana de una propiedad numérica
 * Complejidad temporal: O(n log n)
 *
 * @param items - Array para calcular mediana
 * @param propiedad - Propiedad numérica
 * @returns Mediana o 0 si array vacío
 */
export function medianaPorPropiedad<T, K extends keyof T>(
  items: T[],
  propiedad: K
): number {
  if (!Array.isArray(items) || items.length === 0) {
    return 0;
  }

  const valores = items
    .map((item) => {
      const valor = item[propiedad];
      return typeof valor === "number" ? valor : 0;
    })
    .sort((a, b) => a - b);

  const mitad = Math.floor(valores.length / 2);

  if (valores.length % 2 === 0) {
    return (valores[mitad - 1] + valores[mitad]) / 2;
  }

  return valores[mitad];
}

// ==================== REPORTES DE RECLAMACIONES ====================

/**
 * Genera reporte completo de estadísticas de reclamaciones
 * Complejidad temporal: O(n)
 *
 * @param reclamaciones - Array de reclamaciones
 * @returns Reporte detallado de estadísticas
 */
export function generarReporteEstadisticasReclamaciones(
  reclamaciones: Reclamacion[]
): ReporteEstadisticasReclamaciones {
  if (!Array.isArray(reclamaciones) || reclamaciones.length === 0) {
    return {
      totalReclamaciones: 0,
      totalMontoEnviado: 0,
      totalMontoAprobado: 0,
      totalMontoDenegado: 0,
      tasaDenegacion: 0,
      montoPromedio: 0,
      montoMediana: 0,
      reclamacionesPorEstado: {} as Record<EstadoReclamacion, number>,
      reclamacionesPorRegion: { US: 0, UK: 0 },
      reclamacionesPorPrioridad: { BAJA: 0, MEDIA: 0, ALTA: 0 },
      razonesRechazoMasComunes: [],
    };
  }

  const totalMontoEnviado = sumarPorPropiedad(reclamaciones, "montoReclamacion");
  const totalMontoAprobado = sumarPorPropiedad(reclamaciones, "montoAprobado");
  const totalMontoDenegado = sumarPorPropiedad(reclamaciones, "montoDenegado");

  // Contar reclamaciones por estado
  const conteosPorEstado = contarPorPropiedad(reclamaciones, "estado");
  const reclamacionesPorEstado = {
    ENVIADA: conteosPorEstado["ENVIADA"] || 0,
    EN_REVISION: conteosPorEstado["EN_REVISION"] || 0,
    APROBADA: conteosPorEstado["APROBADA"] || 0,
    PARCIALMENTE_APROBADA: conteosPorEstado["PARCIALMENTE_APROBADA"] || 0,
    DENEGADA: conteosPorEstado["DENEGADA"] || 0,
    APELADA: conteosPorEstado["APELADA"] || 0,
  };

  // Contar por región
  const conteosPorRegion = contarPorPropiedad(reclamaciones, "region");
  const reclamacionesPorRegion = {
    US: conteosPorRegion["US"] || 0,
    UK: conteosPorRegion["UK"] || 0,
  };

  // Contar por prioridad
  const conteosPorPrioridad = contarPorPropiedad(reclamaciones, "prioridad");
  const reclamacionesPorPrioridad = {
    BAJA: conteosPorPrioridad["BAJA"] || 0,
    MEDIA: conteosPorPrioridad["MEDIA"] || 0,
    ALTA: conteosPorPrioridad["ALTA"] || 0,
  };

  // Razones de rechazo más comunes
  const contadorRazones: Record<string, number> = {};
  for (const rec of reclamaciones) {
    for (const razon of rec.razonesRechazo) {
      contadorRazones[razon] = (contadorRazones[razon] || 0) + 1;
    }
  }

  // Razones de rechazo más comunes (Top 5)
  const razonesRechazoMasComunes = Object.entries(contadorRazones)
    .map(([razon, cantidad]) => ({ razon, cantidad }))
    .sort((a, b) => b.cantidad - a.cantidad)
    .slice(0, 5);

  return {
    totalReclamaciones: reclamaciones.length,
    totalMontoEnviado,
    totalMontoAprobado,
    totalMontoDenegado,
    tasaDenegacion:
      totalMontoEnviado > 0
        ? (totalMontoDenegado / totalMontoEnviado) * 100
        : 0,
    montoPromedio: promediarPorPropiedad(reclamaciones, "montoReclamacion"),
    montoMediana: medianaPorPropiedad(reclamaciones, "montoReclamacion"),
    reclamacionesPorEstado,
    reclamacionesPorRegion,
    reclamacionesPorPrioridad,
    razonesRechazoMasComunes,
  };
}

// ==================== REPORTES DE PACIENTES ====================

/**
 * Genera reporte de análisis de pacientes
 * Complejidad temporal: O(n)
 *
 * @param pacientes - Array de pacientes
 * @returns Reporte de análisis de pacientes
 */
export function generarReporteAnalisisPacientes(
  pacientes: Paciente[]
): ReporteAnalisisPacientes {
  if (!Array.isArray(pacientes) || pacientes.length === 0) {
    return {
      totalPacientes: 0,
      tasaInasistencia: 0,
      pacientesAltoRiesgo: 0,
      pacientesConInasistencias: 0,
      promedioCitas: 0,
      inasistenciasPorRegion: { US: 0, UK: 0 },
      distribucionPuntuacionRiesgo: {
        riesgoBajo: 0,
        riesgoMedio: 0,
        riesgoAlto: 0,
      },
    };
  }

  // Contar pacientes con alto riesgo (>70)
  const pacientesAltoRiesgo = pacientes.filter(
    (p) => p.puntuacionRiesgo > 70
  ).length;

  // Contar pacientes con inasistencias
  const pacientesConInasistencias = pacientes.filter(
    (p) => p.citasFaltadas > 0
  ).length;

  // Calcular tasa de inasistencia general
  const totalInasistencias = sumarPorPropiedad(pacientes, "citasFaltadas");
  const totalCitas = sumarPorPropiedad(pacientes, "totalCitas");
  const tasaInasistencia =
    totalCitas > 0 ? (totalInasistencias / totalCitas) * 100 : 0;

  // Inasistencias por región
  const pacientesUS = pacientes.filter((p) => p.region === "US");
  const pacientesUK = pacientes.filter((p) => p.region === "UK");
  const inasistenciasPorRegion = {
    US: sumarPorPropiedad(pacientesUS, "citasFaltadas"),
    UK: sumarPorPropiedad(pacientesUK, "citasFaltadas"),
  };

  // Distribución de puntuación de riesgo
  const riesgoBajo = pacientes.filter((p) => p.puntuacionRiesgo <= 30).length;
  const riesgoMedio = pacientes.filter(
    (p) => p.puntuacionRiesgo > 30 && p.puntuacionRiesgo <= 70
  ).length;
  const riesgoAlto = pacientes.filter(
    (p) => p.puntuacionRiesgo > 70
  ).length;

  return {
    totalPacientes: pacientes.length,
    tasaInasistencia,
    pacientesAltoRiesgo,
    pacientesConInasistencias,
    promedioCitas: promediarPorPropiedad(pacientes, "totalCitas"),
    inasistenciasPorRegion,
    distribucionPuntuacionRiesgo: {
      riesgoBajo,
      riesgoMedio,
      riesgoAlto,
    },
  };
}

// ==================== REPORTES DE PROVEEDORES ====================

/**
 * Genera reporte de desempeño de proveedores
 * Complejidad temporal: O(n log n)
 *
 * @param proveedores - Array de proveedores
 * @returns Reporte de desempeño
 */
export function generarReporteDesempenoProveedor(
  proveedores: Proveedor[]
): ReporteDesempenoProveedor {
  if (!Array.isArray(proveedores) || proveedores.length === 0) {
    return {
      totalProveedores: 0,
      tasaDenegacionPromedio: 0,
      montoPromedio: 0,
      proveedoresPorTipo: {} as Record<TipoProveedor, number>,
      proveedoresTopVolumen: [],
      proveedoresPorRegion: { US: 0, UK: 0 },
      desempenoPorRegion: [],
      especialidadesMasComunes: [],
    };
  }

  // Tipos de proveedor
  const conteosPorTipo = contarPorPropiedad(proveedores, "tipoProveedor");
  const proveedoresPorTipo = {
    HOSPITAL: conteosPorTipo["HOSPITAL"] || 0,
    CLINICA: conteosPorTipo["CLINICA"] || 0,
    LABORATORIO: conteosPorTipo["LABORATORIO"] || 0,
    FARMACIA: conteosPorTipo["FARMACIA"] || 0,
    ESPECIALISTA: conteosPorTipo["ESPECIALISTA"] || 0,
  };

  // Proveedores por región
  const conteosPorRegion = contarPorPropiedad(proveedores, "region");
  const proveedoresPorRegion = {
    US: conteosPorRegion["US"] || 0,
    UK: conteosPorRegion["UK"] || 0,
  };

  // Top proveedores por volumen (Top 5)
  const proveedoresTopVolumen = [...proveedores]
    .sort((a, b) => b.reclamacionesEnviadas - a.reclamacionesEnviadas)
    .slice(0, 5)
    .map((p) => ({
      id: p.id,
      nombre: p.nombre,
      reclamacionesEnviadas: p.reclamacionesEnviadas,
    }));

  // Desempeño por región
  const proveedoresUS = proveedores.filter((p) => p.region === "US");
  const proveedoresUK = proveedores.filter((p) => p.region === "UK");

  const desempenoPorRegion = [
    {
      region: "US" as const,
      totalProveedores: proveedoresUS.length,
      tasaDenegacionPromedio: promediarPorPropiedad(
        proveedoresUS,
        "tasaDenegacion"
      ),
      montoPromedioRegion: promediarPorPropiedad(
        proveedoresUS,
        "montoPromedioCita"
      ),
    },
    {
      region: "UK" as const,
      totalProveedores: proveedoresUK.length,
      tasaDenegacionPromedio: promediarPorPropiedad(
        proveedoresUK,
        "tasaDenegacion"
      ),
      montoPromedioRegion: promediarPorPropiedad(
        proveedoresUK,
        "montoPromedioCita"
      ),
    },
  ];

  // Especialidades más comunes
  const contadorEspecialidades: Record<string, number> = {};
  for (const prov of proveedores) {
    for (const esp of prov.especialidades) {
      contadorEspecialidades[esp] = (contadorEspecialidades[esp] || 0) + 1;
    }
  }

  const especialidadesMasComunes = Object.entries(contadorEspecialidades)
    .map(([especialidad, cantidad]) => ({ especialidad, cantidad }))
    .sort((a, b) => b.cantidad - a.cantidad)
    .slice(0, 10);

  return {
    totalProveedores: proveedores.length,
    tasaDenegacionPromedio: promediarPorPropiedad(
      proveedores,
      "tasaDenegacion"
    ),
    montoPromedio: promediarPorPropiedad(proveedores, "montoPromedioCita"),
    proveedoresPorTipo,
    proveedoresTopVolumen,
    proveedoresPorRegion,
    desempenoPorRegion,
    especialidadesMasComunes,
  };
}

// ==================== REPORTES DE CITAS ====================

/**
 * Genera reporte de predicción de inasistencia
 * Complejidad temporal: O(n)
 *
 * @param citas - Array de citas
 * @param pacientes - Array de pacientes (para riesgo)
 * @returns Reporte de predicción de inasistencia
 */
export function generarReportePrediccionInasistencia(
  citas: Cita[],
  pacientes: Paciente[] = []
): ReportePrediccionInasistencia {
  if (!Array.isArray(citas) || citas.length === 0) {
    return {
      totalCitas: 0,
      tasaAsistencia: 0,
      tasaInasistencia: 0,
      inasistenciasPorRegion: { US: 0, UK: 0 },
      inasistenciasPorTipoVisita: { PRESENCIAL: 0, TELEMEDICA: 0 },
      pacientesAltoRiesgo: 0,
      correlacionEdadNoShow: 0,
      pacientesAltoRiesgoTop10: [],
    };
  }

  // Contar asistencias e inasistencias
  const completadas = citas.filter((c) => c.estado === "COMPLETADA");
  const faltadas = citas.filter((c) => c.estado === "FALTADA");

  // Tasas
  const tasaAsistencia = (completadas.length / citas.length) * 100;
  const tasaInasistencia = (faltadas.length / citas.length) * 100;

  // Inasistencias por región
  const conteosPorRegion = contarPorPropiedad(faltadas, "region");
  const inasistenciasPorRegion = {
    US: conteosPorRegion["US"] || 0,
    UK: conteosPorRegion["UK"] || 0,
  };

  // Inasistencias por tipo de visita
  const conteosPorTipo = contarPorPropiedad(faltadas, "tipoVisita");
  const inasistenciasPorTipoVisita = {
    PRESENCIAL: conteosPorTipo["PRESENCIAL"] || 0,
    TELEMEDICA: conteosPorTipo["TELEMEDICA"] || 0,
  };

  // Pacientes de alto riesgo
  const pacientesAltoRiesgo = pacientes.filter(
    (p) => p.puntuacionRiesgo > 70
  ).length;

  // Correlación edad-no-show: calcular coeficiente de correlación real
  let correlacionEdadNoShow = 0;
  let pacientesAltoRiesgoTop10: Array<{
    idPaciente: string;
    puntuacionRiesgo: number;
    citasFaltadas: number;
  }> = [];

  if (pacientes.length > 0 && faltadas.length > 0) {
    const hoy = new Date();
    
    // Mapear pacientes a sus citas faltadas
    const pacientesConMetricas = pacientes.map((p) => {
      const edad = hoy.getFullYear() - p.fechaNacimiento.getFullYear();
      const citasFaltadas = faltadas.filter(
        (c) => c.idPaciente === p.id
      ).length;
      return {
        idPaciente: p.id,
        edad,
        puntuacionRiesgo: p.puntuacionRiesgo,
        citasFaltadas,
      };
    });

    // Calcular correlación real (Pearson-like)
    const pacientesConFaltadas = pacientesConMetricas.filter(
      (p) => p.citasFaltadas > 0
    );

    if (pacientesConFaltadas.length > 0) {
      const edades = pacientesConFaltadas.map((p) => p.edad);
      const inasistencias = pacientesConFaltadas.map((p) => p.citasFaltadas);

      const edadPromedio =
        edades.reduce((a, b) => a + b, 0) / edades.length;
      const inasisPromedio =
        inasistencias.reduce((a, b) => a + b, 0) / inasistencias.length;

      let numerador = 0;
      let denominadorEdad = 0;
      let denominadorInasis = 0;

      for (let i = 0; i < edades.length; i++) {
        const edadDiff = edades[i] - edadPromedio;
        const inasisDiff = inasistencias[i] - inasisPromedio;
        numerador += edadDiff * inasisDiff;
        denominadorEdad += edadDiff * edadDiff;
        denominadorInasis += inasisDiff * inasisDiff;
      }

      const denominador = Math.sqrt(denominadorEdad * denominadorInasis);
      correlacionEdadNoShow =
        denominador > 0
          ? Math.round((numerador / denominador) * 100)
          : 0;
    }

    // Top 10 pacientes de alto riesgo (por puntuación + citas faltadas)
    pacientesAltoRiesgoTop10 = pacientesConMetricas
      .filter((p) => p.puntuacionRiesgo > 70 && p.citasFaltadas > 0)
      .map((p) => ({
        idPaciente: p.idPaciente,
        puntuacionRiesgo: p.puntuacionRiesgo,
        citasFaltadas: p.citasFaltadas,
      }))
      .sort((a, b) => b.puntuacionRiesgo - a.puntuacionRiesgo)
      .slice(0, 10);
  }

  return {
    totalCitas: citas.length,
    tasaAsistencia,
    tasaInasistencia,
    inasistenciasPorRegion,
    inasistenciasPorTipoVisita,
    pacientesAltoRiesgo,
    correlacionEdadNoShow,
    pacientesAltoRiesgoTop10,
  };
}
