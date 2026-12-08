from __future__ import annotations

from fastapi import APIRouter, HTTPException, WebSocket

from app.models.types import ControlMode, ModeRequest, Scenario, StartRequest
from app.simulation.manager import SimulationManager
from app.state.digital_twin import DigitalTwinState


def build_router(twin: DigitalTwinState, simulation: SimulationManager) -> APIRouter:
    router = APIRouter(prefix="/api")

    @router.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok", "module": "smart-traffic-management", "phase": "1"}

    @router.get("/simulation/status")
    def simulation_status() -> dict:
        return twin.snapshot()

    @router.post("/simulation/start")
    def start(request: StartRequest) -> dict:
        try:
            return simulation.start(request.scenario, request.gui, request.speed_multiplier)
        except Exception as exc:
            raise HTTPException(status_code=500, detail=f"Unable to start SUMO: {exc}") from exc

    @router.post("/simulation/stop")
    def stop() -> dict:
        simulation.stop(); return twin.snapshot()

    @router.post("/simulation/pause")
    def pause() -> dict:
        simulation.pause(); return twin.snapshot()

    @router.post("/simulation/resume")
    def resume() -> dict:
        simulation.resume(); return twin.snapshot()

    @router.post("/simulation/reset")
    def reset() -> dict:
        simulation.reset(); return twin.snapshot()

    @router.post("/simulation/mode")
    @router.post("/traffic/control-mode")
    def control_mode(request: ModeRequest) -> dict:
        simulation.set_mode(request.mode); return twin.snapshot()

    @router.get("/traffic/summary")
    @router.get("/traffic/metrics")
    def metrics() -> dict:
        return twin.snapshot()["traffic_metrics"]

    @router.get("/traffic/edges")
    def edges() -> list[dict]:
        return list(twin.snapshot()["roads"].values())

    @router.get("/traffic/network")
    def network() -> dict:
        return simulation.network_geometry()

    @router.get("/traffic/intersections")
    def intersections() -> list[dict]:
        return list(twin.snapshot()["intersections"].values())

    @router.get("/traffic/vehicles")
    def vehicles() -> list[dict]:
        return list(twin.snapshot()["vehicles"].values())

    @router.get("/digital-twin/state")
    def digital_twin_state() -> dict:
        return twin.snapshot()

    @router.get("/incidents")
    def incidents() -> list[dict]:
        return twin.snapshot()["active_incidents"]

    @router.post("/incidents", status_code=501)
    @router.get("/evacuation/state", status_code=501)
    @router.post("/evacuation/route", status_code=501)
    def future_only() -> dict[str, str]:
        return {"detail": "Not implemented in Phase 1: evacuation management is reserved for a later module."}

    @router.websocket("/ws/traffic")
    async def traffic_socket(websocket: WebSocket) -> None:
        await simulation.websocket_stream(websocket)

    return router
