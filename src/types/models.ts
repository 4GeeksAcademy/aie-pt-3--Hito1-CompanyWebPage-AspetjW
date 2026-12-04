/**
 * Modelos de Datos de HealthCore
 * Interfaces TypeScript para procesamiento de datos sanitarios
 */

// ==================== TIPOS DE RECLAMACIÓN ====================

export type EstadoReclamacion =
  | "ENVIADA"
  | "EN_REVISION"
  | "APROBADA"
  | "PARCIALMENTE_APROBADA"
  | "DENEGADA"
  | "APELADA";

export interface Reclamacion {
  id: string;
  numeroReclamacion: string;
  idPaciente: string;
  idProveedor: string;
  fechaEnvio: Date;
  montoReclamacion: number;
  montoDenegado: number;
  montoAprobado: number;
  estado: EstadoReclamacion;
  razonesRechazo: string[];
  fechaServicio: Date;
  fechaActualizacion: Date;
  region: "US" | "UK";
  prioridad: "BAJA" | "MEDIA" | "ALTA";
  requiereRevisionIA: boolean;
  notas: string;
}

export interface FiltroReclamacion {
  estados?: EstadoReclamacion[];
  montoMinimo?: number;
  montoMaximo?: number;
  region?: "US" | "UK";
  fechaInicio?: Date;
  fechaFin?: Date;
  razonesRechazoIncluidas?: string[];
  requiereRevisionIA?: boolean;
  prioridades?: ("BAJA" | "MEDIA" | "ALTA")[];
}

export interface ReporteEstadisticasReclamaciones {
  totalReclamaciones: number;
  totalMontoEnviado: number;
  totalMontoAprobado: number;
  totalMontoDenegado: number;
  tasaDenegacion: number;
  montoPromedio: number;
  montoMediana: number;
  reclamacionesPorEstado: Record<EstadoReclamacion, number>;
  reclamacionesPorRegion: Record<"US" | "UK", number>;
  reclamacionesPorPrioridad: Record<"BAJA" | "MEDIA" | "ALTA", number>;
  razonesRechazoMasComunes: Array<{ razon: string; cantidad: number }>;
}

// ==================== TIPOS DE PACIENTE ====================

export interface Paciente {
  id: string;
  nombre: string;
  apellido: string;
  fechaNacimiento: Date;
  correo: string;
  telefonoContacto: string;
  fechaRegistro: Date;
  totalCitas: number;
  citasFaltadas: number;
  fechaUltimaVisita: Date | null;
  puntuacionRiesgo: number;
  region: "US" | "UK";
}

export interface FiltroPaciente {
  region?: "US" | "UK";
  citasFaltadasMinimo?: number;
  citasFaltadasMaximo?: number;
  puntuacionRiesgoMinima?: number;
  puntuacionRiesgoMaxima?: number;
  registradoDesde?: Date;
  registradoHasta?: Date;
}

export interface ReporteAnalisisPacientes {
  totalPacientes: number;
  tasaInasistencia: number;
  pacientesAltoRiesgo: number;
  pacientesConInasistencias: number;
  promedioCitas: number;
  inasistenciasPorRegion: Record<"US" | "UK", number>;
  distribucionPuntuacionRiesgo: {
    riesgoBajo: number;
    riesgoMedio: number;
    riesgoAlto: number;
  };
}

// ==================== TIPOS DE PROVEEDOR ====================

export type TipoProveedor =
  | "HOSPITAL"
  | "CLINICA"
  | "LABORATORIO"
  | "FARMACIA"
  | "ESPECIALISTA";

export interface Proveedor {
  id: string;
  nombre: string;
  tipoProveedor: TipoProveedor;
  npi: string;
  reclamacionesEnviadas: number;
  tasaDenegacion: number;
  region: "US" | "UK";
  montoPromedioCita: number;
  especialidades: string[];
}

export interface ReporteDesempenoProveedor {
  totalProveedores: number;
  tasaDenegacionPromedio: number;
  montoPromedio: number;
  proveedoresPorTipo: Record<TipoProveedor, number>;
  proveedoresTopVolumen: Array<{
    id: string;
    nombre: string;
    reclamacionesEnviadas: number;
  }>;
  proveedoresPorRegion: Record<"US" | "UK", number>;
  desempenoPorRegion: Array<{
    region: "US" | "UK";
    totalProveedores: number;
    tasaDenegacionPromedio: number;
    montoPromedioRegion: number;
  }>;
  especialidadesMasComunes: Array<{
    especialidad: string;
    cantidad: number;
  }>;
}

// ==================== TIPOS DE NOTA CLÍNICA ====================

export type TipoNota =
  | "DIAGNOSTICO"
  | "EVOLUCION"
  | "ALTA"
  | "CONSULTA_EXTERNA";

export interface NotaClinica {
  id: string;
  idPaciente: string;
  idProveedor: string;
  fechaCreacion: Date;
  contenido: string;
  tipo: TipoNota;
  diagnosticos: string[];
  medicamentos: string[];
  recomendaciones: string[];
  region: "US" | "UK";
}

// ==================== TIPOS DE CITA ====================

export type EstadoCita =
  | "PROGRAMADA"
  | "COMPLETADA"
  | "FALTADA"
  | "CANCELADA";

export interface Cita {
  id: string;
  idPaciente: string;
  idProveedor: string;
  fechaCita: Date;
  estado: EstadoCita;
  duracionMinutos: number;
  tipoVisita: "PRESENCIAL" | "TELEMEDICA";
  razonVisita: string;
  montoFacturado: number;
  region: "US" | "UK";
}

export interface FiltroCita {
  estado?: EstadoCita[];
  region?: "US" | "UK";
  fechaInicio?: Date;
  fechaFin?: Date;
  tipoVisita?: "PRESENCIAL" | "TELEMEDICA";
}

export interface ReportePrediccionInasistencia {
  totalCitas: number;
  tasaAsistencia: number;
  tasaInasistencia: number;
  inasistenciasPorRegion: Record<"US" | "UK", number>;
  inasistenciasPorTipoVisita: Record<"PRESENCIAL" | "TELEMEDICA", number>;
  pacientesAltoRiesgo: number;
  correlacionEdadNoShow: number;
  pacientesAltoRiesgoTop10: Array<{
    idPaciente: string;
    puntuacionRiesgo: number;
    citasFaltadas: number;
  }>;
}

// ==================== TIPOS UTILITARIOS ====================

export type Ordenamiento = "ASC" | "DESC";

export interface OpcionesOrdenamiento<T> {
  campo: keyof T;
  orden: Ordenamiento;
}

export interface ResultadoValidacion {
  esValido: boolean;
  errores: string[];
}

// ==================== TIPOS HELPER ====================

export type Comparador<T> = (a: T, b: T) => number;
export type Predicado<T> = (item: T) => boolean;
export type Mapeador<T, U> = (item: T) => U;
export type Reductor<T, U> = (acumulador: U, actual: T) => U;
