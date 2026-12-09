import { Component, inject, input, output, signal, OnInit } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HistorialDia, Partida, PasoEvolucion } from '../../modelos/api';
import { PartidaService } from '../../servicios/partida.service';

// Fin de partida: resumen, gráfica por día y mutaciones en orden (evolución desde Neo4j)
@Component({
  selector: 'app-modal-fin',
  imports: [RouterLink, DecimalPipe],
  template: `
    <div class="fondo-modal">
      <div class="panel modal" [class.victoria]="partida().resultado === 'victoria'">
        <img class="virus" src="virus.svg" alt="" />
        <h2>{{ partida().resultado === 'victoria' ? '¡Victoria!' : 'Derrota' }}</h2>
        <p>
          @if (partida().resultado === 'victoria') {
            "{{ partida().nombre }}" acabó con Francia en {{ partida().dia }} días.
          } @else {
            Francia detuvo a "{{ partida().nombre }}" el día {{ partida().dia }}.
          }
        </p>
        <div class="resumen">
          <div><span>Muertos</span><strong>{{ partida().muertos | number }}</strong></div>
          <div><span>Infectados</span><strong>{{ partida().infectados | number }}</strong></div>
          <div><span>Cura</span><strong>{{ partida().progresoCura | number: '1.0-0' }}%</strong></div>
        </div>

        @if (dias().length > 1) {
          <h3>Francia día a día</h3>
          <svg class="grafica" viewBox="0 0 300 100" preserveAspectRatio="none">
            <polyline [attr.points]="linea('sanos')" stroke="#22c55e" />
            <polyline [attr.points]="linea('infectados')" stroke="#ef4444" />
            <polyline [attr.points]="linea('muertos')" stroke="#a1a1aa" />
            <polyline [attr.points]="lineaCura()" stroke="#38bdf8" stroke-dasharray="3 3" />
          </svg>
          <div class="leyenda">
            <span class="l-sanos">Sanos</span><span class="l-infectados">Infectados</span>
            <span class="l-muertos">Muertos</span><span class="l-cura">Cura</span>
          </div>
        }

        <h3>Evolución de la enfermedad</h3>
        <ol class="evolucion">
          @for (p of pasos(); track p.orden) {
            <li><span class="etiqueta c-{{ p.clase }}">{{ p.clase }}</span> {{ p.mutacionNombre }} <small>día {{ p.dia }}</small></li>
          } @empty {
            <li class="vacio">No compró ninguna mutación.</li>
          }
        </ol>

        <div class="acciones">
          <a class="btn btn-primario" routerLink="/nueva-partida">Jugar otra vez</a>
          <button class="btn" (click)="cerrar.emit()">Ver el mapa</button>
          <a class="btn btn-volver" routerLink="/">← Menú principal</a>
        </div>
      </div>
    </div>
  `,
  styles: `
    .fondo-modal { position: fixed; inset: 0; background: rgba(0,0,0,.85); display: flex; align-items: center; justify-content: center; z-index: 3000; padding: 16px; }
    .modal { width: min(480px, 100%); max-height: 90vh; overflow-y: auto; padding: 28px; text-align: center; border-color: var(--azul); }
    .modal.victoria { border-color: var(--rojo); }
    .virus { width: 110px; height: 110px; filter: grayscale(1) brightness(.6); }
    .victoria .virus { filter: none; }
    h2 { font-size: 1.8rem; margin: 6px 0; text-transform: uppercase; letter-spacing: 0.02em; }
    h3 { font-size: .9rem; color: var(--texto-2); text-align: left; margin-bottom: 6px; }
    p { color: var(--texto-2); }
    .resumen { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 18px 0; }
    .resumen span { display: block; font-size: .72rem; color: var(--texto-2); text-transform: uppercase; }
    .resumen strong { font-size: 1.05rem; }
    .evolucion { text-align: left; margin: 0 0 18px; padding-left: 22px; font-size: .88rem; line-height: 1.9; }
    .evolucion small, .vacio { color: var(--texto-2); }
    .grafica { width: 100%; height: 110px; background: #000; border: 1px solid var(--borde); border-radius: 4px; margin-bottom: 4px; }
    .grafica polyline { fill: none; stroke-width: 1.5; vector-effect: non-scaling-stroke; }
    .leyenda { display: flex; gap: 12px; font-size: .75rem; margin-bottom: 16px; }
    .leyenda span::before { content: ''; display: inline-block; width: 10px; height: 2px; margin-right: 5px; vertical-align: 3px; }
    .l-sanos { color: #22c55e; } .l-sanos::before { background: #22c55e; }
    .l-infectados { color: #ef4444; } .l-infectados::before { background: #ef4444; }
    .l-muertos { color: #a1a1aa; } .l-muertos::before { background: #a1a1aa; }
    .l-cura { color: #38bdf8; } .l-cura::before { background: #38bdf8; }
    .acciones { display: flex; flex-direction: column; gap: 10px; max-width: 340px; margin: 0 auto; }
    .acciones .btn { width: 100%; padding: 13px 18px; }
  `,
})
export class ModalFin implements OnInit {
  private partidaService = inject(PartidaService);
  partida = input.required<Partida>();
  cerrar = output<void>();
  pasos = signal<PasoEvolucion[]>([]);
  dias = signal<HistorialDia[]>([]);

  ngOnInit() {
    const id = this.partida().partidaId;
    this.partidaService.evolucion(id).subscribe((p) => this.pasos.set(p));
    this.partidaService.historialDias(id).subscribe((d) => this.dias.set(d));
  }

  // puntos "x,y" de la línea en un lienzo de 300x100 (y = % de la población)
  linea(campo: 'sanos' | 'infectados' | 'muertos') {
    return this.puntos((d) => d[campo] / this.partida().poblacionTotal);
  }

  lineaCura() {
    return this.puntos((d) => d.progresoCura / 100);
  }

  private puntos(valor: (d: HistorialDia) => number) {
    const dias = this.dias();
    const ultimo = dias.length - 1;
    return dias.map((d, i) => `${(i / ultimo) * 300},${100 - valor(d) * 100}`).join(' ');
  }
}
