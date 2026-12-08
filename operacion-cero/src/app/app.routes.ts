import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./paginas/inicio/inicio').then((m) => m.Inicio) },
  { path: 'historia', loadComponent: () => import('./paginas/historia/historia').then((m) => m.Historia) },
  {
    path: 'nueva-partida',
    loadComponent: () => import('./paginas/nueva-partida/nueva-partida').then((m) => m.NuevaPartida),
  },
  { path: 'historial', loadComponent: () => import('./paginas/historial/historial').then((m) => m.Historial) },
  { path: 'juego/:id', loadComponent: () => import('./paginas/juego/juego').then((m) => m.Juego) },
  { path: '**', redirectTo: '' },
];
