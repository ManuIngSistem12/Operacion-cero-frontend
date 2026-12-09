import { Component, input } from '@angular/core';
import { Evento } from '../../modelos/api';

// Color de la marca de cada noticia según quién la provoca
const GRUPO: Record<string, string> = {
  alerta_sube: 'pais', cuarentena: 'pais', cierre_ruta: 'pais', reapertura_ruta: 'calma',
  medida_falla: 'falla', desobediencia: 'falla', cura_avanza: 'cura', cura_retrocede: 'falla',
  evento_aleatorio: 'azar', rebrote: 'enfermedad', mutacion_espontanea: 'enfermedad',
  ciudad_arrasada: 'enfermedad', victoria: 'enfermedad', derrota: 'cura',
};

@Component({
  selector: 'app-noticias',
  template: `
    <section class="panel caja">
      <header><h3>Noticias de Francia</h3></header>
      <ul>
        @for (e of eventos(); track e.eventoId) {
          <li [class.nueva]="e.dia === diaActual()">
            <span class="marca g-{{ grupo(e.tipo) }}"></span>
            <div>
              <span class="dia">Día {{ e.dia }}</span>
              <p>{{ e.descripcion }}</p>
            </div>
          </li>
        } @empty {
          <li class="vacio">Sin noticias. El país todavía no sospecha nada.</li>
        }
      </ul>
    </section>
  `,
  styles: `
    .caja { display: flex; flex-direction: column; min-height: 0; height: 100%; }
    header { padding: 12px 14px 8px; border-bottom: 1px solid var(--borde); }
    h3 { font-size: 1rem; }
    ul { list-style: none; margin: 0; padding: 6px; overflow-y: auto; flex: 1; min-height: 0; }
    li { display: flex; gap: 10px; padding: 8px; border-radius: 4px; }
    li.nueva { background: rgba(255, 255, 255, 0.04); }
    .marca { width: 3px; flex-shrink: 0; border-radius: 2px; background: var(--texto-2); }
    .g-pais { background: var(--naranja); }
    .g-calma { background: var(--verde); }
    .g-falla { background: var(--amarillo); }
    .g-cura { background: var(--azul); }
    .g-azar { background: var(--texto-2); }
    .g-enfermedad { background: var(--rojo); }
    .dia { font-size: .72rem; color: var(--texto-2); text-transform: uppercase; letter-spacing: .05em; }
    p { margin: 2px 0 0; font-size: .85rem; line-height: 1.4; }
    .vacio { color: var(--texto-2); font-size: .85rem; }
  `,
})
export class Noticias {
  eventos = input<Evento[]>([]);
  diaActual = input(0);
  grupo(tipo: string) {
    return GRUPO[tipo] ?? 'azar';
  }
}
