import { Component, HostListener, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SonidoService } from './servicios/sonido.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class App {
  private sonido = inject(SonidoService);

  // clic en cualquier botón del juego
  @HostListener('document:click', ['$event'])
  alHacerClic(e: MouseEvent) {
    const boton = (e.target as HTMLElement).closest('.btn, button');
    if (boton && !boton.hasAttribute('disabled') && !boton.hasAttribute('data-sin-clic')) this.sonido.clic();
  }
}
