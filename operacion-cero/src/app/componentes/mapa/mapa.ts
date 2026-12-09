import { Component, ElementRef, OnDestroy, afterNextRender, effect, input, viewChild } from '@angular/core';
import * as L from 'leaflet';
import { CiudadEstado, Contagio, Ruta, TipoRuta } from '../../modelos/api';

const COLOR_RUTA: Record<TipoRuta, string> = {
  AUTOROUTE: '#94a3b8',
  TGV: '#fb923c',
  VUELO: '#38bdf8',
  MARITIMO: '#2dd4bf',
};
const NOMBRE_RUTA: Record<TipoRuta, string> = {
  AUTOROUTE: 'Autopista',
  TGV: 'TGV',
  VUELO: 'Vuelo',
  MARITIMO: 'Marítimo',
};

/** Cómo se ve una ruta según cuánto la restringió el país. */
const ESTILO_ESTADO = {
  abierta: { texto: 'abierta', opacity: 0.35, dash: undefined, color: null },
  restringida: { texto: 'restringida', opacity: 0.8, dash: '6 4', color: '#f59e0b' },
  casi_cerrada: { texto: 'casi cerrada', opacity: 0.9, dash: '2 6', color: '#ef4444' },
} as const;

const fmt = (n: number) => n.toLocaleString('es-CO');

/**
 * Mapa de Francia con Leaflet.
 * - Cada ciudad es un círculo: tamaño = población, color = nivelContagio.
 * - Las rutas se dibujan por tipo; naranja si están restringidas y rojo si casi cerradas.
 * - Al final de la partida se dibuja la cadena de contagio (de qué ciudad a cuál saltó).
 * - Clic en una ciudad: popup con población, sanos, infectados y muertos.
 */
@Component({
  selector: 'app-mapa',
  template: `<div #contenedor class="mapa"></div>`,
  styles: `
    :host { display: block; height: 100%; }
    .mapa { height: 100%; width: 100%; border-radius: var(--radio); }
  `,
})
export class Mapa implements OnDestroy {
  ciudades = input<CiudadEstado[]>([]);
  rutas = input<Ruta[]>([]);
  contagios = input<Contagio[]>([]);

  private contenedor = viewChild.required<ElementRef<HTMLDivElement>>('contenedor');
  private mapa?: L.Map;
  private capaRutas = L.layerGroup();
  private capaContagios = L.layerGroup();
  private marcadores = new Map<number, L.CircleMarker>();
  /** Avisa a Leaflet cuando cambia el tamaño del contenedor (p. ej. al abrir o cerrar el panel lateral). */
  private observadorTamano?: ResizeObserver;

  constructor() {
    afterNextRender(() => this.crearMapa());

    // Cada vez que llegan datos nuevos se repinta el mapa (sin recargar la página).
    effect(() => {
      const ciudades = this.ciudades();
      const rutas = this.rutas();
      if (this.mapa) this.pintar(ciudades, rutas);
    });
    effect(() => {
      const contagios = this.contagios();
      if (this.mapa) this.pintarContagios(contagios);
    });
  }

  private crearMapa() {
    this.mapa = L.map(this.contenedor().nativeElement, { minZoom: 5, maxZoom: 10 }).fitBounds([
      [42.3, -4.8],
      [51.1, 8.3],
    ]);
    // Mapa base oscuro gratuito (no necesita API key)
    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
      { attribution: 'Tiles &copy; Esri' },
    ).addTo(this.mapa);
    this.capaRutas.addTo(this.mapa);
    this.capaContagios.addTo(this.mapa);
    this.agregarLeyenda();
    this.pintar(this.ciudades(), this.rutas());
    this.pintarContagios(this.contagios());

    // Leaflet calcula su tamaño solo al crearse: si el contenedor crece o se achica después,
    // hay que pedirle que se recalcule, o quedan zonas grises sin mapa.
    this.observadorTamano = new ResizeObserver(() => this.mapa?.invalidateSize());
    this.observadorTamano.observe(this.contenedor().nativeElement);
  }

  private pintar(ciudades: CiudadEstado[], rutas: Ruta[]) {
    // 1. Rutas
    this.capaRutas.clearLayers();
    const posicion = new Map(ciudades.map((c) => [c.ciudadId, L.latLng(c.latitud, c.longitud)]));
    for (const r of rutas) {
      const a = posicion.get(r.origenId);
      const b = posicion.get(r.destinoId);
      if (!a || !b) continue;
      const estilo = ESTILO_ESTADO[r.estado] ?? ESTILO_ESTADO.abierta;
      L.polyline([a, b], {
        color: estilo.color ?? COLOR_RUTA[r.tipoRuta],
        weight: r.estado === 'abierta' ? 1.5 : 2,
        opacity: estilo.opacity,
        dashArray: estilo.dash,
      })
        .bindTooltip(`${NOMBRE_RUTA[r.tipoRuta]} · ${estilo.texto} · flujo ${r.flujo}%`, { sticky: true })
        .addTo(this.capaRutas);
    }

    // 2. Ciudades (se crean una vez y luego solo se les cambia el color y el popup)
    for (const c of ciudades) {
      let marcador = this.marcadores.get(c.ciudadId);
      if (!marcador) {
        const radio = 5 + Math.sqrt(c.poblacion) / 90;
        marcador = L.circleMarker([c.latitud, c.longitud], { radius: radio, weight: 2, fillOpacity: 0.85 })
          .bindPopup('')
          .bindTooltip(c.ciudadNombre, {
            permanent: c.poblacion >= 300000,
            direction: 'right',
            offset: [radio, 0],
            className: 'etiqueta-ciudad',
          })
          .addTo(this.mapa!);
        this.marcadores.set(c.ciudadId, marcador);
      }
      const color = this.color(c);
      marcador.setStyle({
        fillColor: color,
        color: c.cerrada ? '#ffffff' : color,
        dashArray: c.cerrada ? '3 3' : undefined,
      });
      marcador.setPopupContent(this.popup(c));
    }
  }

  /** Cadena de contagio: una línea morada por cada salto, con el día en el tooltip. */
  private pintarContagios(contagios: Contagio[]) {
    this.capaContagios.clearLayers();
    const posicion = new Map(this.ciudades().map((c) => [c.ciudadId, L.latLng(c.latitud, c.longitud)]));
    for (const c of contagios) {
      const a = posicion.get(c.origenId);
      const b = posicion.get(c.destinoId);
      if (!a || !b) continue;
      L.polyline([a, b], { color: '#c084fc', weight: 3, opacity: 0.9 })
        .bindTooltip(`Día ${c.dia}: ${c.origenNombre} → ${c.destinoNombre} (${NOMBRE_RUTA[c.tipoRuta]})`, { sticky: true })
        .addTo(this.capaContagios);
      // punta de flecha: un circulito en la ciudad a la que llegó
      L.circleMarker(b, { radius: 3, color: '#c084fc', fillOpacity: 1, weight: 0 }).addTo(this.capaContagios);
    }
  }

  /** Verde = sana, amarillo → rojo = infectada, negro = más de la mitad murió. */
  private color(c: CiudadEstado) {
    if (c.infectados === 0 && c.muertos === 0) return '#22c55e';
    if (c.muertos > c.poblacion / 2) return '#18181b';
    const hue = 50 - Math.min(50, c.nivelContagio); // 50 = amarillo, 0 = rojo
    return `hsl(${hue}, 90%, 50%)`;
  }

  private popup(c: CiudadEstado) {
    return `
      <div class="popup-ciudad">
        <strong>${c.ciudadNombre}</strong>${c.cerrada ? ' <em>(en cuarentena)</em>' : ''}
        <table>
          <tr><td>Población</td><td>${fmt(c.poblacion)}</td></tr>
          <tr><td style="color:#22c55e">Sanos</td><td>${fmt(c.sanos)}</td></tr>
          <tr><td style="color:#ef4444">Infectados</td><td>${fmt(c.infectados)}</td></tr>
          <tr><td style="color:#a1a1aa">Muertos</td><td>${fmt(c.muertos)}</td></tr>
          <tr><td style="color:#38bdf8">Recuperados</td><td>${fmt(c.recuperados)}</td></tr>
        </table>
      </div>`;
  }

  private agregarLeyenda() {
    const leyenda = new L.Control({ position: 'bottomleft' });
    leyenda.onAdd = () => {
      const div = L.DomUtil.create('div', 'leyenda-mapa');
      div.innerHTML = `
        <div><i style="background:#22c55e"></i>Sana</div>
        <div><i style="background:#facc15"></i>Pocos casos</div>
        <div><i style="background:#ef4444"></i>Muy infectada</div>
        <div><i style="background:#18181b;border:1px solid #fff"></i>Mayoría muerta</div>
        <hr>
        ${(Object.keys(COLOR_RUTA) as TipoRuta[])
          .map((t) => `<div><b style="background:${COLOR_RUTA[t]}"></b>${NOMBRE_RUTA[t]}</div>`)
          .join('')}
        <div><b style="background:#f59e0b"></b>Restringida (30 %)</div>
        <div><b style="background:#ef4444"></b>Casi cerrada (10 %)</div>
        <div><b style="background:#c084fc"></b>Cadena de contagio</div>`;
      return div;
    };
    leyenda.addTo(this.mapa!);
  }

  ngOnDestroy() {
    this.observadorTamano?.disconnect();
    this.mapa?.remove();
  }
}
