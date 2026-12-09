import { Component, OnDestroy, computed, effect, input, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MS_POR_DIA_AUTO } from '../../config';
import {
  CiudadEstado, Contagio, Evento, Mutacion, NIVELES_ALERTA, Partida, ResultadoDia, Ruta,
} from '../../modelos/api';
import { PartidaService } from '../../servicios/partida.service';
import { Indicadores } from '../../componentes/indicadores/indicadores';
import { Mapa } from '../../componentes/mapa/mapa';
import { ModalFin } from '../../componentes/modal-fin/modal-fin';
import { Noticias } from '../../componentes/noticias/noticias';
import { PanelMutaciones } from '../../componentes/panel-mutaciones/panel-mutaciones';

/**
 * Pantalla de juego. Pide al backend el estado de la partida y se lo pasa a los
 * componentes. Después de cada día o compra vuelve a pedir todo, así la interfaz
 * se actualiza sola, sin recargar la página.
 */
@Component({
  selector: 'app-juego',
  imports: [RouterLink, DecimalPipe, Mapa, Indicadores, PanelMutaciones, Noticias, ModalFin],
  templateUrl: './juego.html',
  styleUrl: './juego.css',
})
export class Juego implements OnDestroy {
  /** El :id de la ruta /juego/:id */
  id = input.required<string>();

  private api = inject(PartidaService);

  partida = signal<Partida | null>(null);
  ciudades = signal<CiudadEstado[]>([]);
  rutas = signal<Ruta[]>([]);
  mutaciones = signal<Mutacion[]>([]);
  eventos = signal<Evento[]>([]);
  contagios = signal<Contagio[]>([]);
  /** Lo que pasó en el último día avanzado (sale de la respuesta de POST /dia). */
  resumenDia = signal<ResultadoDia | null>(null);
  verContagios = signal(false);
  /** Panel lateral (mutaciones y noticias): empieza cerrado para que el mapa se vea más grande. */
  panelAbierto = signal(false);
  /** Mutaciones que se pueden comprar ya; se muestran en el botón aunque el panel esté cerrado. */
  comprables = computed(() => this.mutaciones().filter((m) => m.comprable && !m.adquirida).length);

  avanzando = signal(false);
  automatico = signal(false);
  pausado = signal(false);
  mostrarFin = signal(false);
  mensaje = signal('');
  error = signal('');

  niveles = NIVELES_ALERTA;
  private temporizador?: ReturnType<typeof setInterval>;

  constructor() {
    effect(() => this.cargarTodo(Number(this.id())));
  }

  get terminada() {
    return this.partida()?.estado === 'finalizada';
  }

  /** Pide todo lo de la pantalla al mismo tiempo. */
  cargarTodo(id = Number(this.id())) {
    forkJoin({
      partida: this.api.obtener(id),
      ciudades: this.api.mapa(id),
      rutas: this.api.rutas(id),
      mutaciones: this.api.mutaciones(id),
      eventos: this.api.eventos(id),
    }).subscribe({
      next: (r) => {
        this.partida.set(r.partida);
        this.ciudades.set(r.ciudades);
        this.rutas.set(r.rutas);
        this.mutaciones.set(r.mutaciones);
        this.eventos.set(r.eventos);
        this.error.set('');
        if (this.verContagios()) this.cargarContagios();
        if (r.partida.estado === 'finalizada') {
          this.detenerAutomatico();
          this.mostrarFin.set(true);
          this.verContagios.set(true);
          this.cargarContagios();
        }
      },
      error: (e) => {
        this.detenerAutomatico();
        this.error.set(e?.error?.mensaje ?? 'No se pudo conectar con el backend (http://localhost:8080).');
      },
    });
  }

  avanzarDia() {
    if (this.terminada || this.avanzando()) return;
    this.avanzando.set(true);
    this.api.avanzarDia(Number(this.id())).subscribe({
      next: (dia) => {
        this.avanzando.set(false);
        this.resumenDia.set(dia);
        this.cargarTodo();
      },
      error: (e) => {
        this.avanzando.set(false);
        this.detenerAutomatico();
        this.avisar(e?.error?.mensaje ?? 'No se pudo avanzar el día.');
      },
    });
  }

  comprar(m: Mutacion) {
    this.api.comprarMutacion(Number(this.id()), m.mutacionId).subscribe({
      next: () => {
        this.avisar(`Mutación adquirida: ${m.mutacionNombre}`);
        this.cargarTodo();
      },
      error: (e) => this.avisar(e?.error?.mensaje ?? 'No se pudo comprar la mutación.'),
    });
  }

  alternarPanel() {
    this.panelAbierto.update((abierto) => !abierto);
  }

  /** Muestra u oculta en el mapa la cadena de contagio (Neo4j). */
  alternarContagios() {
    this.verContagios.update((v) => !v);
    if (this.verContagios()) this.cargarContagios();
    else this.contagios.set([]);
  }

  private cargarContagios() {
    this.api.contagios(Number(this.id())).subscribe({
      next: (c) => this.contagios.set(c),
      error: () => this.contagios.set([]),
    });
  }

  /** "Auto": avanza un día cada MS_POR_DIA_AUTO milisegundos. */
  alternarAutomatico() {
    if (this.automatico()) {
      this.detenerAutomatico();
      return;
    }
    this.automatico.set(true);
    this.avanzarDia();
    this.temporizador = setInterval(() => this.avanzarDia(), MS_POR_DIA_AUTO);
  }

  pausar() {
    this.detenerAutomatico();
    this.pausado.set(true);
  }

  private detenerAutomatico() {
    this.automatico.set(false);
    clearInterval(this.temporizador);
  }

  private avisar(texto: string) {
    this.mensaje.set(texto);
    setTimeout(() => this.mensaje.set(''), 3000);
  }

  ngOnDestroy() {
    clearInterval(this.temporizador);
  }
}
