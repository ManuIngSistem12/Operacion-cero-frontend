import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PartidaService } from '../../servicios/partida.service';
import { PartidaResumen } from '../../modelos/api';

/** Historial de partidas jugadas y ranking (GET /api/partidas). */
@Component({
  selector: 'app-historial',
  imports: [RouterLink, DecimalPipe],
  template: `
    <main class="pantalla-centrada">
      <section class="panel caja">
        <div class="cabecera">
          <h1>{{ ranking() ? 'Ranking' : 'Historial de partidas' }}</h1>
          <div class="botones">
            <button class="btn btn-chico" [class.activo]="!ranking()" (click)="ranking.set(false)">Recientes</button>
            <button class="btn btn-chico" [class.activo]="ranking()" (click)="ranking.set(true)">🏆 Ranking</button>
            <a class="btn btn-chico" routerLink="/">Volver</a>
          </div>
        </div>
        @if (error()) {
          <p class="error">{{ error() }}</p>
        } @else if (lista().length === 0 && ranking()) {
          <p class="vacio">Todavía nadie ha ganado. ¡Sé el primero!</p>
        } @else if (partidas().length === 0) {
          <p class="vacio">Todavía no hay partidas. <a routerLink="/nueva-partida">Crea la primera</a>.</p>
        } @else {
          <table>
            <thead>
              <tr>@if (ranking()) {<th>#</th>}<th>Enfermedad</th><th>Jugador</th><th>Día</th><th>Muertos</th><th>Cura</th><th>Resultado</th><th></th></tr>
            </thead>
            <tbody>
              @for (p of lista(); track p.partidaId; let i = $index) {
                <tr>
                  @if (ranking()) {<td class="puesto">{{ i + 1 }}</td>}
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
    </main>
  `,
  styles: `
    .caja { width: min(900px, 100%); padding: 24px; }
    .botones { display: flex; gap: 6px; }
    .btn.activo { border-color: var(--rojo); }
    .puesto { font-weight: 700; color: var(--amarillo); }
    .gano { color: #22c55e; background: rgba(34,197,94,.12); }
    .cabecera { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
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
  ranking = signal(false);

  /** Recientes: todas, de la más nueva a la más vieja.
   *  Ranking: solo victorias; gana quien acabó con Francia en menos días (y con más muertos si empatan). */
  lista = computed(() => {
    const todas = this.partidas();
    if (!this.ranking()) return todas;
    return todas
      .filter((p) => p.resultado === 'victoria')
      .sort((a, b) => a.dia - b.dia || b.muertos - a.muertos);
  });

  constructor() {
    this.partidaService.historial().subscribe({
      next: (lista) => this.partidas.set([...lista].sort((a, b) => b.partidaId - a.partidaId)),
      error: () => this.error.set('No se pudo cargar el historial. ¿Está encendido el backend?'),
    });
  }
}
