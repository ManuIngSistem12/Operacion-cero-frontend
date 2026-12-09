import { Injectable, signal } from '@angular/core';

// Los sonidos se generan con Web Audio (osciladores), así no hay que cargar archivos.
// El estado de silencio se guarda en localStorage para que se mantenga entre partidas.

type Onda = OscillatorType;

@Injectable({ providedIn: 'root' })
export class SonidoService {
  silencio = signal(localStorage.getItem('silencio') === '1');

  private ctx?: AudioContext;
  private ambiente?: { osc: OscillatorNode[]; gain: GainNode };

  alternarSilencio() {
    this.silencio.update((s) => !s);
    localStorage.setItem('silencio', this.silencio() ? '1' : '0');
    if (this.silencio()) this.pararAmbiente();
  }

  // ---- sonidos del juego

  clic() {
    this.tono(520, 0.04, 'square', 0.04);
  }

  dia() {
    this.tono(180, 0.08, 'sine', 0.06);
  }

  comprar() {
    this.tono(440, 0.09, 'triangle', 0.12);
    this.tono(660, 0.12, 'triangle', 0.12, 0.08);
    this.tono(880, 0.18, 'triangle', 0.1, 0.16);
  }

  mutacionEspontanea() {
    this.tono(300, 0.25, 'sawtooth', 0.05);
    this.barrido(300, 900, 0.35, 'sine', 0.08, 0.05);
  }

  ciudadInfectada() {
    this.tono(110, 0.3, 'sawtooth', 0.09);
    this.tono(82, 0.4, 'sine', 0.12, 0.05);
  }

  alarma() {
    for (let i = 0; i < 3; i++) {
      this.tono(880, 0.12, 'square', 0.05, i * 0.22);
      this.tono(660, 0.12, 'square', 0.05, i * 0.22 + 0.11);
    }
  }

  cura() {
    this.tono(784, 0.15, 'sine', 0.08);
    this.tono(1047, 0.25, 'sine', 0.07, 0.12);
  }

  error() {
    this.tono(140, 0.18, 'square', 0.07);
  }

  victoria() {
    // acorde grave que baja
    [196, 233, 294].forEach((f, i) => this.barrido(f, f / 2, 1.8, 'sawtooth', 0.05, i * 0.05));
    this.tono(65, 2, 'sine', 0.15);
  }

  derrota() {
    // la cura gana: arpegio que sube
    [523, 659, 784, 1047].forEach((f, i) => this.tono(f, 0.5, 'sine', 0.08, i * 0.15));
  }

  // Zumbido grave mientras se juega
  iniciarAmbiente() {
    if (this.silencio() || this.ambiente) return;
    const ctx = this.contexto();
    if (!ctx) return;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.025, ctx.currentTime + 2);
    gain.connect(ctx.destination);
    const osc = [55, 55.7, 82.4].map((f) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      o.connect(gain);
      o.start();
      return o;
    });
    this.ambiente = { osc, gain };
  }

  pararAmbiente() {
    if (!this.ambiente || !this.ctx) return;
    const { osc, gain } = this.ambiente;
    const t = this.ctx.currentTime;
    gain.gain.linearRampToValueAtTime(0, t + 0.5);
    osc.forEach((o) => o.stop(t + 0.6));
    this.ambiente = undefined;
  }

  // ---- utilidades

  private contexto() {
    if (!this.ctx) {
      try {
        this.ctx = new AudioContext();
      } catch {
        return undefined;
      }
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  private tono(frecuencia: number, duracion: number, onda: Onda, volumen: number, retraso = 0) {
    this.barrido(frecuencia, frecuencia, duracion, onda, volumen, retraso);
  }

  private barrido(desde: number, hasta: number, duracion: number, onda: Onda, volumen: number, retraso = 0) {
    if (this.silencio()) return;
    const ctx = this.contexto();
    if (!ctx) return;
    const t = ctx.currentTime + retraso;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = onda;
    o.frequency.setValueAtTime(desde, t);
    if (hasta !== desde) o.frequency.exponentialRampToValueAtTime(hasta, t + duracion);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volumen, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + duracion + 0.05);
  }
}
