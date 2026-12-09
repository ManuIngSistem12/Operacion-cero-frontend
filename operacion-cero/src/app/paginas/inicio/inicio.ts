import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Menú principal. */
@Component({
  selector: 'app-inicio',
  imports: [RouterLink],
  template: `
    <main class="inicio">
      <div class="contenido">
        <img class="virus" src="virus.svg" alt="" />
        <h1>Operación Cero</h1>
        <p class="lema">El brote empieza en Lyon. El resto depende de ti.</p>
        <nav>
          <a class="btn btn-primario" routerLink="/nueva-partida">Nueva partida</a>
          <a class="btn" routerLink="/historia">La historia</a>
          <a class="btn" routerLink="/historial">Historial de partidas</a>
        </nav>
      </div>
    </main>
  `,
  styles: `
    .inicio {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 32px 24px;
      background: #000;
    }
    .contenido {
      width: 100%;
      max-width: 340px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }
    .virus {
      width: 210px;
      height: 210px;
      margin-bottom: 4px;
    }
    h1 {
      font-size: 2.5rem;
      letter-spacing: 0.02em;
      text-transform: uppercase;
    }
    .lema {
      color: var(--texto-2);
      font-size: 0.9rem;
      line-height: 1.5;
      margin: 10px 0 28px;
    }
    nav {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    nav .btn {
      width: 100%;
      padding: 13px 18px;
    }
  `,
})
export class Inicio {}
