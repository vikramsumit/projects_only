from __future__ import annotations

from enum import Enum
from typing import Any
from pydantic import BaseModel, Field


class ControlMode(str, Enum):
    FIXED_SIGNAL = "FIXED_SIGNAL"
    ADAPTIVE_SIGNAL = "ADAPTIVE_SIGNAL"


class Scenario(str, Enum):
    LOW = "LOW"
    NORMAL = "NORMAL"
    PEAK = "PEAK"
    HEAVY = "HEAVY"
    UNEVEN = "UNEVEN"


class ModeRequest(BaseModel):
    mode: ControlMode


class StartRequest(BaseModel):
    scenario: Scenario = Scenario.NORMAL
    gui: bool = False
    speed_multiplier: float = Field(default=1.0, ge=0.5, le=5.0)


class FutureNotImplemented(BaseModel):
    detail: str = "Not implemented in Phase 1: evacuation management is reserved for a later module."


JsonDict = dict[str, Any]
