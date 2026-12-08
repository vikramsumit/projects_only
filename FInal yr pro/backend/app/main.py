from __future__ import annotations

import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import build_router
from app.simulation import SimulationManager
from app.state import DigitalTwinState

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
twin = DigitalTwinState()
simulation = SimulationManager(twin)

app = FastAPI(title="2-D Digital Twin — Smart Traffic", version="0.1.0")
# Vite selects the next free port when 5173 is occupied.  The dashboard may
# therefore be served from 5174/5175/etc.; permit local development origins
# without opening the API to arbitrary remote sites.
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(build_router(twin, simulation))


@app.on_event("shutdown")
def shutdown() -> None:
    simulation.stop()
