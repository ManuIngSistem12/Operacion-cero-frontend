# Operación Cero — Frontend (Angular)

Interfaz del juego: menú principal, historia, nueva partida, historial de partidas y pantalla de juego
(mapa Leaflet, indicadores, panel de mutaciones, noticias, pausa y fin de partida).

## Cómo correrlo

1. Levantar el backend (repo `Operacion-cero-backend`, ver `docs/API.md`). Debe responder en
   `http://localhost:8080/api/agentes`.
2. En esta carpeta:

```bash
npm install
npm start        # http://localhost:4200
```

## Estructura

```
src/app/
  config.ts                 URL del backend y velocidad del botón "Auto"
  modelos/api.ts            Tipos del JSON que devuelve el backend
  servicios/                PartidaService: todas las llamadas HTTP
  paginas/                  inicio, historia, nueva-partida, historial, juego
  componentes/              mapa, indicadores, panel-mutaciones, noticias, modal-fin
```

## Qué endpoint usa cada parte

| Parte | Endpoint |
|---|---|
| Nueva partida | `GET /agentes`, `GET /ciudades`, `POST /partidas` |
| Historial y ranking | `GET /partidas` (con `resultado` y `muertos`) |
| Indicadores | `GET /partidas/{id}` |
| Mapa | `GET /partidas/{id}/mapa`, `GET /partidas/{id}/rutas` (abierta / restringida / casi cerrada y flujo) |
| Botón Contagios | `GET /partidas/{id}/contagios` (cadena de contagio, Neo4j) |
| Mutaciones | `GET /partidas/{id}/mutaciones`, `POST /partidas/{id}/mutaciones/{mutacionId}` |
| Noticias | `GET /partidas/{id}/eventos` |
| Avanzar día / Auto | `POST /partidas/{id}/dia` (su respuesta se muestra como resumen del día) |
| Fin de partida | `GET /partidas/{id}/evolucion` (mutaciones en orden, Neo4j) y `GET /partidas/{id}/historial` (gráfica) |

## Interfaz viva

Después de cada día o compra, la pantalla de juego vuelve a pedir partida, mapa, rutas, mutaciones y
eventos, y Angular repinta todo con *signals*, sin recargar. El botón **Auto** avanza un día cada 2 s y
**Pausa** lo detiene.
