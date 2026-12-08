from __future__ import annotations

from copy import deepcopy
from threading import RLock
from typing import Any

from app.models.types import ControlMode


class DigitalTwinState:
    """Thread-safe state shared by TraCI collection, REST, and WebSocket clients."""

    def __init__(self) -> None:
        self._lock = RLock()
        self._state: dict[str, Any] = {}
        self.reset()

    def reset(self) -> None:
        with self._lock:
            self._state = {
                "timestamp": None,
                "simulation_step": 0,
                "simulation_status": "STOPPED",
                "control_mode": ControlMode.FIXED_SIGNAL.value,
                "scenario": "NORMAL",
                "roads": {}, "intersections": {}, "vehicles": {},
                "traffic_metrics": {}, "history": [],
                "active_incidents": [], "emergency_state": None, "evacuation_state": None,
            }

    def update(self, **values: Any) -> None:
        with self._lock:
            self._state.update(values)

    def snapshot(self) -> dict[str, Any]:
        with self._lock:
            return deepcopy(self._state)
