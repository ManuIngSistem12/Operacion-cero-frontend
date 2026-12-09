import { Component, computed, input, output, signal } from '@angular/core';
import { ClaseMutacion, Mutacion } from '../../modelos/api';

/** Panel de mutaciones: qué se puede comprar, qué está bloqueado y qué ya se adquirió. */
@Component({
  selector: 'app-panel-mutaciones',
  template: `
    <section class="panel caja">
      <header>
        <h3>Mutaciones</h3>
        <span class="puntos">{{ puntos() }} pts</span>
      </header>
      <div class="tabs" role="tablist">
        @for (c of clases; track c.id) {
          <button role="tab" [class.activa]="clase() === c.id" (click)="clase.set(c.id)" [attr.aria-selected]="clase() === c.id">
            {{ c.nombre }} <small>{{ contar(c.id) }}</small>
          </button>
        }
      </div>
      <ul>
        @for (m of visibles(); track m.mutacionId) {
          <li [class.adquirida]="m.adquirida" [class.bloqueada]="!m.adquirida && !m.disponible">
            <div class="info">
              <div class="nombre">
                @if (m.requiereId) { <span class="rama" title="Requiere otra mutación">↳</span> }
                {{ m.mutacionNombre }}
              </div>
              <div class="efecto">{{ m.efecto }}</div>
              @if (!m.adquirida && !m.disponible && m.requiereId) {
                <div class="req">🔒 Requiere: {{ nombreDe(m.requiereId) }}</div>
              }
            </div>
            <div class="accion">
              @if (m.adquirida) {
                <span class="ok">✓ Día {{ m.diaAdquirida }}</span>
              } @else {
                <button
                  class="btn btn-chico"
                  [class.btn-primario]="m.comprable"
                  [disabled]="!m.comprable || bloqueado()"
                  (click)="comprar.emit(m)"
                  [title]="!m.disponible ? 'Bloqueada' : !m.comprable ? 'Puntos insuficientes' : 'Comprar'"
                >
                  {{ m.costo }} pts
                </button>
              }
            </div>
          </li>
        } @empty {
          <li class="vacio">Cargando mutaciones…</li>
        }
      </ul>
    </section>
  `,
  styles: `
    .caja { display: flex; flex-direction: column; min-height: 0; height: 100%; }
    header { display: flex; justify-content: space-between; align-items: center; padding: 12px 14px 8px; }
    h3 { font-size: 1rem; }
    .puntos { color: var(--amarillo); font-weight: 700; }
    .tabs { display: flex; gap: 4px; padding: 0 10px 8px; border-bottom: 1px solid var(--borde); }
    .tabs button { flex: 1; font: inherit; font-size: .8rem; font-weight: 500; padding: 6px 4px; border-radius: 4px; border: 1px solid transparent; background: none; color: var(--texto-2); cursor: pointer; transition: border-color .15s, color .15s; }
    .tabs button:hover { color: var(--texto); }
    .tabs button.activa { border-color: var(--borde); color: var(--texto); }
    .tabs small { opacity: .7; }
    ul { list-style: none; margin: 0; padding: 6px; overflow-y: auto; flex: 1; min-height: 0; }
    li { display: flex; gap: 10px; align-items: center; padding: 8px; border-radius: 4px; }
    li:hover { background: var(--panel); }
    li.bloqueada { opacity: .5; }
    li.adquirida .nombre { color: var(--verde); }
    .info { flex: 1; min-width: 0; }
    .nombre { font-weight: 600; font-size: .88rem; }
    .rama { color: var(--texto-2); margin-right: 2px; }
    .efecto { font-size: .78rem; color: var(--texto-2); }
    .req { font-size: .74rem; color: var(--naranja); margin-top: 2px; }
    .ok { font-size: .78rem; color: var(--verde); white-space: nowrap; }
    .vacio { color: var(--texto-2); font-size: .85rem; }
  `,
})
export class PanelMutaciones {
  mutaciones = input<Mutacion[]>([]);
  puntos = input(0);
  bloqueado = input(false);
  comprar = output<Mutacion>();

  clases: { id: ClaseMutacion; nombre: string }[] = [
    { id: 'infeccion', nombre: 'Infección' },
    { id: 'resistencia', nombre: 'Resistencia' },
    { id: 'letalidad', nombre: 'Letalidad' },
  ];
  clase = signal<ClaseMutacion>('infeccion');

  visibles = computed(() => this.mutaciones().filter((m) => m.clase === this.clase()));

  nombreDe(id: number) {
    return this.mutaciones().find((m) => m.mutacionId === id)?.mutacionNombre ?? '';
  }

  contar(c: ClaseMutacion) {
    const de = this.mutaciones().filter((m) => m.clase === c);
    return `${de.filter((m) => m.adquirida).length}/${de.length}`;
  }
}
