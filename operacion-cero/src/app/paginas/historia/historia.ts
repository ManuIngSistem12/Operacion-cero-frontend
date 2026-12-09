import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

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
          Nadie sabe dónde apareció el paciente cero. Desde ahí, la enfermedad puede avanzar por
          carreteras, trenes, vuelos y puertos de toda Francia.
        </p>
        <p>
          Tú controlas el brote. Elige el patógeno, hazlo mutar con los puntos que ganas por cada
          muerte y acaba con Francia antes de que encuentre la cura.
        </p>
        <h2>Cómo se juega</h2>
        <ul>
          <li>Cada turno es un día: la enfermedad se contagia dentro de cada ciudad y viaja por las rutas.</li>
          <li>Las muertes y los contagios dan puntos. Con ellos compras mutaciones de infección, resistencia o letalidad, pero no alcanzan para todas.</li>
          <li>Francia reacciona sola: sube la alerta, restringe rutas, toma medidas e investiga la cura.</li>
          <li>Ganas cuando muere el 80 % de la población. Pierdes si la cura llega al 100 %.</li>
        </ul>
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
    h2 { font-size: 1rem; margin-top: 22px; }
    p, li { color: #c9d4de; }
    ul { padding-left: 18px; margin: 8px 0 0; }
    li { margin-bottom: 4px; }
    .acciones { display: flex; gap: 10px; justify-content: flex-end; margin-top: 24px; }
  `,
})
export class Historia {}
