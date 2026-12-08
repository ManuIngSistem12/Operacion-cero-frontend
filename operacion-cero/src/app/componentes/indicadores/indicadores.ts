import { Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Partida } from '../../modelos/api';

/** Indicadores generales del país: población, sanos, infectados, muertos, cura y puntos. */
@Component({
  selector: 'app-indicadores',
  imports: [DecimalPipe],
  template: `
    @if (partida(); as p) {
      <div class="indicadores">
        <div class="dato"><span>Población</span><strong>{{ p.poblacionTotal | number }}</strong></div>
        <div class="dato sanos"><span>Sanos</span><strong>{{ p.sanos | number }}</strong><small>{{ pct(p.sanos) }}%</small></div>
        <div class="dato infectados"><span>Infectados</span><strong>{{ p.infectados | number }}</strong><small>{{ pct(p.infectados) }}%</small></div>
        <div class="dato muertos"><span>Muertos</span><strong>{{ p.muertos | number }}</strong><small>{{ pct(p.muertos) }}%</small></div>
        <div class="dato recuperados"><span>Recuperados</span><strong>{{ p.recuperados | number }}</strong><small>{{ pct(p.recuperados) }}%</small></div>
        <div class="dato puntos"><span>Puntos</span><strong>{{ p.puntos }}</strong><small>para mutar</small></div>
        <div class="cura">
          <div class="fila"><span>Cura</span><strong>{{ p.progresoCura | number: '1.0-1' }}%</strong></div>
          <div class="barra"><div class="relleno" [style.width.%]="p.progresoCura"></div></div>
        </div>
      </div>
      <div class="barra-poblacion" title="Sanos / infectados / muertos">
        <div class="b-sanos" [style.flex]="p.sanos"></div>
        <div class="b-infectados" [style.flex]="p.infectados"></div>
        <div class="b-muertos" [style.flex]="p.muertos"></div>
        <div class="b-recuperados" [style.flex]="p.recuperados"></div>
      </div>
    }
  `,
  styles: `
    .indicadores { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)) 1.4fr; gap: 10px; }
    .dato, .cura { background: var(--panel); border: 1px solid var(--borde); border-radius: 10px; padding: 8px 12px; min-width: 0; }
    span { display: block; font-size: .72rem; color: var(--texto-2); text-transform: uppercase; letter-spacing: .05em; }
    strong { font-size: 1.1rem; font-variant-numeric: tabular-nums; white-space: nowrap; }
    small { display: block; font-size: .72rem; color: var(--texto-2); }
    .sanos strong { color: var(--verde); }
    .infectados strong { color: var(--rojo); }
    .muertos strong { color: #d4d4d8; }
    .puntos strong { color: var(--amarillo); }
    .recuperados strong { color: var(--azul); }
    .b-recuperados { background: var(--azul); }
    .cura .fila { display: flex; justify-content: space-between; align-items: baseline; }
    .cura strong { color: var(--azul); }
    .barra { height: 8px; border-radius: 99px; background: var(--panel-2); overflow: hidden; margin-top: 8px; }
    .relleno { height: 100%; background: linear-gradient(90deg, #0ea5e9, #38bdf8); transition: width .5s ease; }
    .barra-poblacion { display: flex; height: 5px; border-radius: 99px; overflow: hidden; margin-top: 8px; background: var(--panel-2); }
    .barra-poblacion div { transition: flex .5s ease; }
    .b-sanos { background: var(--verde); }
    .b-infectados { background: var(--rojo); }
    .b-muertos { background: #52525b; }
    @media (max-width: 1100px) { .indicadores { grid-template-columns: repeat(4, 1fr); } }
  `,
})
export class Indicadores {
  partida = input<Partida | null>(null);
  private total = computed(() => this.partida()?.poblacionTotal || 1);
  pct(n: number) {
    const v = (100 * n) / this.total();
    return v < 0.1 && v > 0 ? '<0,1' : v.toFixed(1).replace('.', ',');
  }
}
