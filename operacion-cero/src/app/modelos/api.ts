/**
 * Tipos del JSON que devuelve el backend (ver docs/API.md en el repo del backend).
 */

export type TipoAgente = 'virus' | 'bacteria' | 'hongo' | 'parasito';
export type ClaseMutacion = 'infeccion' | 'resistencia' | 'letalidad';
export type Resultado = 'en_curso' | 'victoria' | 'derrota';
export type TipoRuta = 'AUTOROUTE' | 'TGV' | 'VUELO' | 'MARITIMO';

/** Nombres de los niveles de alerta (el backend manda 0, 1, 2 o 3). */
export const NIVELES_ALERTA = ['normal', 'vigilancia', 'alerta', 'emergencia'];

/** GET /agentes */
export interface Agente {
  agenteId: number;
  tipo: TipoAgente;
  velocidadMutacion: number;
  infectividadBase: number;
  letalidadBase: number;
  resistenciaBase: number;
  climaFavorable: string;
  tratamiento: string;
}

/** GET /ciudades */
export interface Ciudad {
  ciudadId: number;
  ciudadNombre: string;
  latitud: number;
  longitud: number;
  poblacion: number;
  clima: string;
  region: string;
}

/** POST /partidas (body) */
export interface CrearPartida {
  nombre: string;
  tipo: TipoAgente;
  ciudadId: number;
  jugadorNombre: string;
}

/** GET /partidas/{id} */
export interface Partida {
  partidaId: number;
  nombre: string;
  jugadorNombre: string;
  tipo: TipoAgente;
  estado: 'activa' | 'finalizada';
  resultado: Resultado;
  dia: number;
  puntos: number;
  progresoCura: number;
  nivelAlerta: number;
  poblacionTotal: number;
  sanos: number;
  infectados: number;
  muertos: number;
  recuperados: number;
  ciudadesInfectadas: number;
  ciudadesCerradas: number;
}

/** GET /partidas (historial) */
export interface PartidaResumen {
  partidaId: number;
  nombre: string;
  jugadorNombre: string;
  tipo: TipoAgente;
  estado: 'activa' | 'finalizada';
  resultado: Resultado;
  dia: number;
  puntos: number;
  progresoCura: number;
  muertos: number;
  creadaEn: string;
  finalizadaEn: string | null;
}

/** Una ciudad de GET /partidas/{id}/mapa */
export interface CiudadEstado {
  ciudadId: number;
  ciudadNombre: string;
  latitud: number;
  longitud: number;
  poblacion: number;
  sanos: number;
  infectados: number;
  muertos: number;
  recuperados: number;
  nivelContagio: number;
  cerrada: boolean;
}

/** GET /partidas/{id}/rutas */
export interface Ruta {
  origenId: number;
  destinoId: number;
  tipoRuta: TipoRuta;
  estado: 'abierta' | 'restringida' | 'casi_cerrada';
  /** % de viajeros que sigue pasando: 100, 30 o 10 */
  flujo: number;
}

/** POST /partidas/{id}/dia (lo que pasó en el turno) */
export interface ResultadoDia {
  dia: number;
  nuevosInfectados: number;
  nuevasMuertes: number;
  nuevosRecuperados: number;
  puntosGanados: number;
  puntos: number;
  ciudadesNuevas: string[];
  resultado: Resultado;
}

/** Un salto de GET /partidas/{id}/contagios (cadena de contagio en Neo4j) */
export interface Contagio {
  dia: number;
  origenId: number;
  origenNombre: string;
  destinoId: number;
  destinoNombre: string;
  tipoRuta: TipoRuta;
}

/** Un día de GET /partidas/{id}/historial (para la gráfica) */
export interface HistorialDia {
  dia: number;
  sanos: number;
  infectados: number;
  muertos: number;
  recuperados: number;
  progresoCura: number;
}

/** Una mutación de GET /partidas/{id}/mutaciones */
export interface Mutacion {
  mutacionId: number;
  mutacionNombre: string;
  clase: ClaseMutacion;
  costo: number;
  efecto: string;
  requiereId: number | null;
  adquirida: boolean;
  diaAdquirida: number | null;
  disponible: boolean;
  comprable: boolean;
}

/** Un evento de GET /partidas/{id}/eventos */
export interface Evento {
  eventoId: number;
  dia: number;
  tipo: string;
  descripcion: string;
}

/** Un paso de GET /partidas/{id}/evolucion */
export interface PasoEvolucion {
  orden: number;
  dia: number;
  mutacionId: number;
  mutacionNombre: string;
  clase: ClaseMutacion;
}
