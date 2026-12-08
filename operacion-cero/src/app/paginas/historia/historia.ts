import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Pantalla con la historia del juego (texto tomado de docs/diseno.md del backend). */
@Component({
  selector: 'app-historia',
  imports: [RouterLink],
  template: `
    <main class="pantalla-centrada">
      <article class="panel historia">
        <h1>La historia</h1>
        <p>
          En un laboratorio en <strong>Lyon</strong>, el científico <strong>Simón</strong> creó una
          enfermedad experimental. Nadie sabe con certeza cómo ni por qué, pero salió del laboratorio y
          empezó a propagarse.
        </p>
        <p>
          El paciente cero apareció en Lyon y, desde ahí, la enfermedad empezó a avanzar por las
          autopistas, los TGV, los vuelos y los puertos de Francia.
        </p>
        <p>
          Tú controlas la enfermedad. Elige si será un <strong>virus</strong>, una
          <strong>bacteria</strong>, un <strong>hongo</strong> o un <strong>parásito</strong>, hazla
          mutar con los puntos que ganas por cada muerte y acaba con Francia antes de que el país
          desarrolle la cura.
        </p>
        <h2>Cómo se juega</h2>
        <ul>
          <li>Cada turno es un <strong>día</strong>: la enfermedad se propaga dentro de cada ciudad y entre ciudades.</li>
          <li>Las <strong>muertes dan puntos</strong>; gástalos en mutaciones de infección, resistencia o letalidad.</li>
          <li>El país reacciona solo: sube la alerta, <strong>restringe rutas</strong> e invierte en la cura.</li>
          <li><strong>Ganas</strong> cuando muere el 80% de toda la población de Francia. <strong>Pierdes</strong> si la cura llega al 100%: ahí la gente empieza a curarse.</li>
        </ul>
        <div class="acciones">
          <a class="btn" routerLink="/">Volver</a>
          <a class="btn btn-primario" routerLink="/nueva-partida">Empezar</a>
        </div>
      </article>
    </main>
  `,
  styles: `
    .historia { max-width: 640px; padding: 32px; line-height: 1.6; }
    h1 { margin-bottom: 12px; }
    h2 { font-size: 1.1rem; margin-top: 20px; }
    p, li { color: #c9d4de; }
    .acciones { display: flex; gap: 10px; justify-content: flex-end; margin-top: 24px; }
  `,
})
export class Historia {}
