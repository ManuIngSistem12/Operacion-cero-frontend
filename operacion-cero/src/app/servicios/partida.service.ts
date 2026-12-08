import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API_URL } from '../config';
import {
  Agente, Ciudad, CiudadEstado, Contagio, CrearPartida, Evento, HistorialDia, Mutacion,
  Partida, PartidaResumen, PasoEvolucion, ResultadoDia, Ruta,
} from '../modelos/api';

/** Todas las llamadas HTTP al backend. */
@Injectable({ providedIn: 'root' })
export class PartidaService {
  private http = inject(HttpClient);

  // ---- Catálogos (pantalla "Nueva partida")
  agentes(): Observable<Agente[]> {
    return this.http.get<Agente[]>(`${API_URL}/agentes`);
  }

  ciudades(): Observable<Ciudad[]> {
    return this.http.get<Ciudad[]>(`${API_URL}/ciudades`);
  }

  // ---- Partidas
  crear(datos: CrearPartida): Observable<Partida> {
    return this.http.post<Partida>(`${API_URL}/partidas`, datos);
  }

  historial(): Observable<PartidaResumen[]> {
    return this.http.get<PartidaResumen[]>(`${API_URL}/partidas`);
  }

  obtener(id: number): Observable<Partida> {
    return this.http.get<Partida>(`${API_URL}/partidas/${id}`);
  }

  avanzarDia(id: number): Observable<ResultadoDia> {
    return this.http.post<ResultadoDia>(`${API_URL}/partidas/${id}/dia`, {});
  }

  // ---- Pantalla de juego
  mapa(id: number): Observable<CiudadEstado[]> {
    return this.http
      .get<{ ciudades: CiudadEstado[] }>(`${API_URL}/partidas/${id}/mapa`)
      .pipe(map((r) => r.ciudades));
  }

  rutas(id: number): Observable<Ruta[]> {
    return this.http.get<Ruta[]>(`${API_URL}/partidas/${id}/rutas`);
  }

  mutaciones(id: number): Observable<Mutacion[]> {
    return this.http
      .get<{ mutaciones: Mutacion[] }>(`${API_URL}/partidas/${id}/mutaciones`)
      .pipe(map((r) => r.mutaciones));
  }

  comprarMutacion(id: number, mutacionId: number): Observable<unknown> {
    return this.http.post(`${API_URL}/partidas/${id}/mutaciones/${mutacionId}`, {});
  }

  eventos(id: number): Observable<Evento[]> {
    return this.http
      .get<{ eventos: Evento[] }>(`${API_URL}/partidas/${id}/eventos`)
      .pipe(map((r) => r.eventos));
  }

  evolucion(id: number): Observable<PasoEvolucion[]> {
    return this.http
      .get<{ pasos: PasoEvolucion[] }>(`${API_URL}/partidas/${id}/evolucion`)
      .pipe(map((r) => r.pasos));
  }

  contagios(id: number): Observable<Contagio[]> {
    return this.http.get<Contagio[]>(`${API_URL}/partidas/${id}/contagios`);
  }

  historialDias(id: number): Observable<HistorialDia[]> {
    return this.http.get<HistorialDia[]>(`${API_URL}/partidas/${id}/historial`);
  }
}
