import { Component, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PartidaService } from '../../servicios/partida.service';
import { PartidaResumen } from '../../modelos/api';

/** Historial de partidas recientes (GET /api/partidas). */
@Component({
  selector: 'app-historial',
  imports: [RouterLink, DecimalPipe],
  template: `
    <main class="pantalla-centrada">
      <div class="envoltura">
        <a class="btn btn-volver" routerLink="/">← Volver al menú</a>
        <section class="panel caja">
          <h1>Partidas recientes</h1>
          @if (error()) {
            <p class="error">{{ error() }}</p>
          } @else if (partidas().length === 0) {
            <p class="vacio">Todavía no hay partidas. <a routerLink="/nueva-partida">Crea la primera</a>.</p>
          } @else {
            <table>
              <thead>
                <tr><th>Enfermedad</th><th>Jugador</th><th>Día</th><th>Muertos</th><th>Cura</th><th>Resultado</th><th></th></tr>
              </thead>
              <tbody>
                @for (p of partidas(); track p.partidaId) {
                  <tr>
                    <td>{{ p.nombre }}<small>{{ p.tipo }}</small></td>
                    <td>{{ p.jugadorNombre }}</td>
                    <td>{{ p.dia }}</td>
                    <td>{{ p.muertos | number }}</td>
                    <td>{{ p.progresoCura | number: '1.0-0' }}%</td>
                    <td>
                      @switch (p.resultado) {
                        @case ('victoria') { <span class="etiqueta gano">Victoria</span> }
                        @case ('derrota') { <span class="etiqueta perdio">Derrota</span> }
                        @default { <span class="etiqueta curso">En curso</span> }
                      }
                    </td>
                    <td><a class="btn btn-chico" [routerLink]="['/juego', p.partidaId]">{{ p.estado === 'finalizada' ? 'Ver' : 'Continuar' }}</a></td>
                  </tr>
                }
              </tbody>
            </table>
          }
        </section>
      </div>
    </main>
  `,
  styles: `
    .envoltura { width: min(900px, 100%); display: flex; flex-direction: column; align-items: flex-start; gap: 14px; }
    .caja { width: 100%; padding: 24px; background: #0a0a0a; border-radius: 6px; }
    .caja h1 { margin-bottom: 16px; }
    .gano { color: #22c55e; background: rgba(34,197,94,.12); }
    table { width: 100%; border-collapse: collapse; }
    th { text-align: left; color: var(--texto-2); font-weight: 500; font-size: .8rem; padding: 8px; border-bottom: 1px solid var(--borde); }
    td { padding: 10px 8px; border-bottom: 1px solid var(--borde); vertical-align: middle; }
    small { display: block; color: var(--texto-2); font-size: .78rem; }
    .vacio { color: var(--texto-2); }
    .perdio { color: var(--rojo); background: rgba(239,68,68,.12); }
    .curso { color: var(--amarillo); background: rgba(250,204,21,.12); }
  `,
})
export class Historial {
  private partidaService = inject(PartidaService);
  partidas = signal<PartidaResumen[]>([]);
  error = signal('');

  constructor() {
    this.partidaService.historial().subscribe({
      next: (lista) => this.partidas.set([...lista].sort((a, b) => b.partidaId - a.partidaId)),
      error: () => this.error.set('No se pudo cargar el historial. ¿Está encendido el backend?'),
    });
  }
}
