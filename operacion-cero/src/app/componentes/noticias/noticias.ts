import { Component, input } from '@angular/core';
import { Evento } from '../../modelos/api';

/** Íconos para los tipos de evento que genera el backend. */
const ICONO: Record<string, string> = {
  alerta_sube: '🚨', cura_avanza: '💉', cura_retrocede: '🧪', cuarentena: '🏠',
  cierre_ruta: '🚧', reapertura_ruta: '🛣️', medida_falla: '⚠️', desobediencia: '🙅',
  evento_aleatorio: '🎲', rebrote: '🔁', mutacion_espontanea: '🧬', ciudad_arrasada: '💀',
  victoria: '☠️', derrota: '🏁',
};

/** Noticias del país: decisiones del gobierno y sucesos de la partida (más reciente primero). */
@Component({
  selector: 'app-noticias',
  template: `
    <section class="panel caja">
      <header><h3>Noticias de Francia</h3></header>
      <ul>
        @for (e of eventos(); track e.eventoId) {
          <li [class.nueva]="e.dia === diaActual()">
            <span class="icono">{{ icono(e.tipo) }}</span>
            <div>
              <span class="dia">Día {{ e.dia }}</span>
              <p>{{ e.descripcion }}</p>
            </div>
          </li>
        } @empty {
          <li class="vacio">Sin noticias por ahora… el país no sospecha nada.</li>
        }
      </ul>
    </section>
  `,
  styles: `
    .caja { display: flex; flex-direction: column; min-height: 0; height: 100%; }
    header { padding: 12px 14px 8px; border-bottom: 1px solid var(--borde); }
    h3 { font-size: 1rem; }
    ul { list-style: none; margin: 0; padding: 6px; overflow-y: auto; flex: 1; min-height: 0; }
    li { display: flex; gap: 10px; padding: 8px; border-radius: 8px; }
    li.nueva { background: rgba(239, 68, 68, 0.08); animation: entrar .5s ease; }
    .icono { font-size: 1.1rem; }
    .dia { font-size: .72rem; color: var(--texto-2); text-transform: uppercase; letter-spacing: .05em; }
    p { margin: 2px 0 0; font-size: .85rem; line-height: 1.4; }
    .vacio { color: var(--texto-2); font-size: .85rem; }
    @keyframes entrar { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
  `,
})
export class Noticias {
  eventos = input<Evento[]>([]);
  diaActual = input(0);
  icono(tipo: string) {
    return ICONO[tipo] ?? '📰';
  }
}
