import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Menú principal. */
@Component({
  selector: 'app-inicio',
  imports: [RouterLink],
  template: `
    <main class="pantalla-centrada">
      <div class="menu">
        <div class="logo" aria-hidden="true">☣</div>
        <h1>Operación Cero</h1>
        <p class="sub">Francia</p>
        <p class="intro">
          Una enfermedad escapó del laboratorio de Simón en Lyon. Hazla evolucionar
          y acaba con Francia antes de que el país encuentre la cura.
        </p>
        <nav>
          <a class="btn btn-primario btn-grande" routerLink="/nueva-partida">Nueva partida</a>
          <a class="btn" routerLink="/historia">La historia</a>
          <a class="btn" routerLink="/historial">Historial de partidas</a>
        </nav>
      </div>
    </main>
  `,
  styles: `
    .menu { text-align: center; max-width: 460px; }
    .logo { font-size: 4.5rem; color: var(--rojo); line-height: 1; text-shadow: 0 0 40px rgba(239,68,68,.55); }
    h1 { font-size: 3rem; margin-top: 8px; }
    .sub { color: var(--rojo); text-transform: uppercase; letter-spacing: .2em; font-size: .8rem; margin: 6px 0 18px; }
    .intro { color: var(--texto-2); line-height: 1.55; margin: 0 0 28px; }
    nav { display: flex; flex-direction: column; gap: 10px; }
  `,
})
export class Inicio {}
