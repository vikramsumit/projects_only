# 2-D Digital Twin for Smart Traffic and Emergency Evacuation

This repository currently implements **Phase 1: Smart Traffic Management**. Emergency and evacuation routes are intentionally represented only as future-compatible state and `501 Not Implemented` APIs.

> Map note: the provided authoritative resources live in `MAP/`: the Salt Lake / Sector V SUMO network (`saltlake.net.xml`), source OSM extract, synthetic routes, and validated SUMO configuration. The application reads those files directly and never downloads, regenerates, or overwrites them. The small `simulation/sumo/network/demo.net.xml` is retained only as an unused fallback artifact from initial scaffolding.

## What is included

- SUMO + TraCI lifecycle manager (headless by default; `gui: true` is supported on start)
- deterministic synthetic demand and five selectable demand levels
- continuous edge, intersection, vehicle, and network metrics
- configurable weighted congestion score and GREEN/YELLOW/ORANGE/RED states
- fixed-signal and deterministic max-pressure-inspired adaptive control modes
- FastAPI REST endpoints and a WebSocket at `/api/ws/traffic`
- a React/Leaflet dashboard with road and signal selection, controls, metrics, and lightweight history charts
- append-only JSONL local metric storage at `data/output/simulation_metrics.jsonl`

## Run

The computer needs SUMO installed, and the backend automatically uses `/usr/share/sumo` if `SUMO_HOME` is not set.

```bash
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
PYTHONPATH=. .venv/bin/uvicorn app.main:app --reload --port 8000
```

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL (normally `http://localhost:5173`), choose a scenario, and press **Start**. Use **Adaptive** to change from fixed plans to pressure-based selection. SUMO-GUI can be requested through `POST /api/simulation/start` with `{ "gui": true }`.

## API highlights

- `GET /api/health`, `GET /api/simulation/status`
- `POST /api/simulation/{start,stop,pause,resume,reset}`
- `POST /api/simulation/mode` or `/api/traffic/control-mode`
- `GET /api/traffic/{summary,edges,intersections,vehicles,metrics}`
- `GET /api/digital-twin/state`, `GET /api/incidents`
- `GET /api/evacuation/state`, `POST /api/evacuation/route`, and `POST /api/incidents` return 501 until Phase 2.

## Tests

```bash
cd backend
PYTHONPATH=. .venv/bin/pytest -q
```

The tests cover congestion scoring/classification, controller pressure/selection, protected state snapshots, and core API behavior. SUMO is the integration runtime: start the backend, start the simulation, then check the WebSocket or `/api/digital-twin/state`.

## Signal-control note

The supplied Salt Lake network has **0 signalized (`tlLogic`) intersections** (this is also documented in `MAP/README.md`). The API and adaptive max-pressure controller are fully implemented and automatically activate for any signalized junctions in the authoritative network; on the present network, switching to Adaptive safely has no controllable signals to alter. Adding a reviewed, signalized SUMO network or a reviewed signal plan is the necessary next map-data step before an adaptive-versus-fixed comparison can produce signal-control results.
