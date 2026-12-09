import { Component, input } from '@angular/core';
import { Evento } from '../../modelos/api';

/** Quién protagoniza cada tipo de noticia que genera el backend (define el color de la línea). */
type Categoria = 'enfermedad' | 'pais' | 'falla' | 'azar';

const CATEGORIA: Record<string, Categoria> = {
  rebrote: 'enfermedad', mutacion_espontanea: 'enfermedad', ciudad_arrasada: 'enfermedad', victoria: 'enfermedad',
  alerta_sube: 'pais', cuarentena: 'pais', cierre_ruta: 'pais', cura_avanza: 'pais', derrota: 'pais',
  medida_falla: 'falla', desobediencia: 'falla', reapertura_ruta: 'falla', cura_retrocede: 'falla',
  evento_aleatorio: 'azar',
};

const NOMBRE: Record<Categoria, string> = {
  enfermedad: 'Enfermedad',
  pais: 'Francia responde',
  falla: 'Falla del país',
  azar: 'Imprevisto',
};

/** Noticias del país: decisiones del gobierno y sucesos de la partida (más reciente primero). */
@Component({
  selector: 'app-noticias',
  template: `
    <section class="panel caja">
      <header><h3>Noticias de Francia</h3></header>
      <ul>
        @for (e of eventos(); track e.eventoId) {
          <li class="cat-{{ categoria(e.tipo) }}" [class.nueva]="e.dia === diaActual()">
            <span class="dia">Día {{ e.dia }} · <b>{{ nombre(e.tipo) }}</b></span>
            <p>{{ e.descripcion }}</p>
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
    li { padding: 6px 10px; margin: 2px 0; border-left: 2px solid var(--borde); }
    li.nueva { background: var(--panel); animation: entrar .4s ease; }
    .dia { font-size: .72rem; color: var(--texto-2); text-transform: uppercase; letter-spacing: .05em; }
    .dia b { font-weight: 600; }
    p { margin: 2px 0 0; font-size: .85rem; line-height: 1.4; }
    .cat-enfermedad { border-left-color: var(--rojo); }
    .cat-enfermedad b { color: var(--rojo); }
    .cat-pais { border-left-color: var(--azul); }
    .cat-pais b { color: var(--azul); }
    .cat-falla { border-left-color: var(--amarillo); }
    .cat-falla b { color: var(--amarillo); }
    .cat-azar b { color: var(--texto); }
    .vacio { color: var(--texto-2); font-size: .85rem; border-left: none; }
    @keyframes entrar { from { opacity: 0; } to { opacity: 1; } }
  `,
})
export class Noticias {
  eventos = input<Evento[]>([]);
  diaActual = input(0);

  categoria(tipo: string): Categoria {
    return CATEGORIA[tipo] ?? 'azar';
  }

  nombre(tipo: string) {
    return NOMBRE[this.categoria(tipo)];
  }
}
