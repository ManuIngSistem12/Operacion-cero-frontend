import { Component, OnDestroy, computed, effect, input, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MS_POR_DIA_AUTO } from '../../config';
import {
  CiudadEstado, Contagio, Evento, Mutacion, NIVELES_ALERTA, Partida, ResultadoDia, Ruta,
} from '../../modelos/api';
import { PartidaService } from '../../servicios/partida.service';
import { SonidoService } from '../../servicios/sonido.service';
import { Indicadores } from '../../componentes/indicadores/indicadores';
import { Mapa } from '../../componentes/mapa/mapa';
import { ModalFin } from '../../componentes/modal-fin/modal-fin';
import { Noticias } from '../../componentes/noticias/noticias';
import { PanelMutaciones } from '../../componentes/panel-mutaciones/panel-mutaciones';

// Eventos del país que suenan como alarma
const ALARMAS = ['alerta_sube', 'cuarentena', 'cierre_ruta'];

@Component({
  selector: 'app-juego',
  imports: [RouterLink, DecimalPipe, Mapa, Indicadores, PanelMutaciones, Noticias, ModalFin],
  templateUrl: './juego.html',
  styleUrl: './juego.css',
})
export class Juego implements OnDestroy {
  id = input.required<string>(); // viene de /juego/:id

  private api = inject(PartidaService);
  sonido = inject(SonidoService);

  partida = signal<Partida | null>(null);
  ciudades = signal<CiudadEstado[]>([]);
  rutas = signal<Ruta[]>([]);
  mutaciones = signal<Mutacion[]>([]);
  eventos = signal<Evento[]>([]);
  contagios = signal<Contagio[]>([]);
  resumenDia = signal<ResultadoDia | null>(null); // respuesta del último POST /dia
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

  // Después de cada día o compra se vuelve a pedir todo, así la pantalla se actualiza sola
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
          this.sonido.pararAmbiente();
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
    this.sonido.iniciarAmbiente();
    this.api.avanzarDia(Number(this.id())).subscribe({
      next: (dia) => {
        this.avanzando.set(false);
        this.resumenDia.set(dia);
        this.sonarDia(dia);
        this.cargarTodo();
      },
      error: (e) => {
        this.avanzando.set(false);
        this.detenerAutomatico();
        this.sonido.error();
        this.avisar(e?.error?.mensaje ?? 'No se pudo avanzar el día.');
      },
    });
  }

  private sonarDia(dia: ResultadoDia) {
    if (dia.resultado === 'victoria') return this.sonido.victoria();
    if (dia.resultado === 'derrota') return this.sonido.derrota();
    const tipos = dia.eventos.map((e) => e.tipo);
    if (tipos.some((t) => ALARMAS.includes(t))) this.sonido.alarma();
    else if (tipos.includes('mutacion_espontanea')) this.sonido.mutacionEspontanea();
    else if (dia.ciudadesNuevas.length) this.sonido.ciudadInfectada();
    else if (tipos.includes('cura_avanza')) this.sonido.cura();
    else this.sonido.dia();
  }

  comprar(m: Mutacion) {
    this.api.comprarMutacion(Number(this.id()), m.mutacionId).subscribe({
      next: () => {
        this.sonido.comprar();
        this.avisar(`Mutación adquirida: ${m.mutacionNombre}`);
        this.cargarTodo();
      },
      error: (e) => {
        this.sonido.error();
        this.avisar(e?.error?.mensaje ?? 'No se pudo comprar la mutación.');
      },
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

  // Auto: un día cada MS_POR_DIA_AUTO ms hasta que se pause o termine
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
    this.sonido.pararAmbiente();
  }
}
