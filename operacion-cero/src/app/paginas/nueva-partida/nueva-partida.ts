import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PartidaService } from '../../servicios/partida.service';
import { Agente, Ciudad, TipoAgente } from '../../modelos/api';

const DESCRIPCION: Record<TipoAgente, { nombre: string; icono: string; texto: string }> = {
  virus: { nombre: 'Virus', icono: '🦠', texto: 'Muta y se propaga muy rápido, sobre todo en frío y ciudades densas. Débil ante la vacuna si no gana resistencias.' },
  bacteria: { nombre: 'Bacteria', icono: '🧫', texto: 'Le favorecen el agua contaminada y el calor. Sus resistencias a antibióticos retrasan mucho la cura.' },
  hongo: { nombre: 'Hongo', icono: '🍄', texto: 'Lento para arrancar, pero muy difícil de detener en ciudades cálidas y húmedas.' },
  parasito: { nombre: 'Parásito', icono: '🦟', texto: 'Depende de vectores: fuerte en tierras bajas y cálidas, débil en la montaña salvo que mute.' },
};

/** Nueva partida: tipo de enfermedad, nombres y ciudad del paciente cero. */
@Component({
  selector: 'app-nueva-partida',
  imports: [FormsModule, RouterLink, DecimalPipe],
  templateUrl: './nueva-partida.html',
  styleUrl: './nueva-partida.css',
})
export class NuevaPartida {
  private partidaService = inject(PartidaService);
  private router = inject(Router);

  agentes = signal<Agente[]>([]);
  ciudades = signal<Ciudad[]>([]);
  descripcion = DESCRIPCION;

  tipoAgente = signal<TipoAgente>('virus');
  nombreEnfermedad = 'Cepa Simón';
  nombreJugador = '';
  ciudadInicialId = 3; // Lyon, donde está el laboratorio de Simón

  creando = signal(false);
  error = signal('');

  agenteElegido = computed(() => this.agentes().find((a) => a.tipo === this.tipoAgente()));

  constructor() {
    this.partidaService.agentes().subscribe({
      next: (a) => this.agentes.set(a),
      error: () => this.error.set('No se pudieron cargar los tipos de enfermedad.'),
    });
    this.partidaService.ciudades().subscribe({
      next: (c) => this.ciudades.set([...c].sort((x, y) => x.ciudadNombre.localeCompare(y.ciudadNombre))),
      error: () => this.error.set('No se pudieron cargar las ciudades.'),
    });
  }

  crear() {
    if (!this.nombreEnfermedad.trim() || !this.nombreJugador.trim()) {
      this.error.set('Ponle nombre a tu enfermedad y escribe tu nombre de jugador.');
      return;
    }
    this.creando.set(true);
    this.error.set('');
    this.partidaService
      .crear({
        nombre: this.nombreEnfermedad.trim(),
        tipo: this.tipoAgente(),
        ciudadId: Number(this.ciudadInicialId),
        jugadorNombre: this.nombreJugador.trim(),
      })
      .subscribe({
        next: (p) => this.router.navigate(['/juego', p.partidaId]),
        error: (e) => {
          this.creando.set(false);
          this.error.set(e?.error?.mensaje ?? 'No se pudo crear la partida.');
        },
      });
  }
}
