import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Pantalla con la historia del juego. */
@Component({
  selector: 'app-historia',
  imports: [RouterLink],
  template: `
    <main class="pantalla-centrada">
      <article class="panel historia">
        <h1>La historia</h1>
        <p>
          En un laboratorio de <strong>Lyon</strong>, el científico <strong>Simón</strong> creó una
          enfermedad experimental. Salió del laboratorio y empezó a propagarse.
        </p>
        <p>
          El paciente cero apareció en Lyon y la enfermedad avanzó por carreteras, trenes, vuelos y
          puertos de toda Francia.
        </p>
        <p>
          Tú controlas el brote. Elige el patógeno, hazlo mutar con los puntos que ganas por cada
          muerte y acaba con Francia antes de que encuentre la cura.
        </p>
        <div class="acciones">
          <a class="btn btn-volver" routerLink="/">← Volver</a>
          <a class="btn btn-primario" routerLink="/nueva-partida">Empezar</a>
        </div>
      </article>
    </main>
  `,
  styles: `
    .historia { max-width: 560px; padding: 32px; line-height: 1.6; background: #0a0a0a; border-radius: 6px; }
    h1 { margin-bottom: 12px; }
    p { color: #c9d4de; }
    .acciones { display: flex; gap: 10px; justify-content: flex-end; margin-top: 24px; }
  `,
})
export class Historia {}
