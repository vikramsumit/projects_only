from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path
import os


ROOT = Path(__file__).resolve().parents[3]
SUMO_HOME = Path(os.environ.get("SUMO_HOME", "/usr/share/sumo"))


@dataclass(frozen=True)
class CongestionConfig:
    speed_weight: float = 0.40
    density_weight: float = 0.25
    queue_weight: float = 0.20
    waiting_weight: float = 0.15
    density_reference: float = 12.0  # vehicles per lane-km
    queue_reference: float = 8.0    # stopped vehicles/lane
    waiting_reference: float = 60.0 # seconds/vehicle
    low_threshold: float = 0.30
    high_threshold: float = 0.60
    severe_threshold: float = 0.80


@dataclass(frozen=True)
class SignalConfig:
    min_green: int = 12
    max_green: int = 45
    yellow_time: int = 3
    decision_interval: int = 5
    saturation_threshold: float = 0.70
    starvation_seconds: int = 75


@dataclass(frozen=True)
class Settings:
    root: Path = ROOT
    sumo_home: Path = SUMO_HOME
    # Authoritative project inputs supplied in MAP/. They are read-only resources.
    network_file: Path = ROOT / "MAP/saltlake.net.xml"
    route_file: Path = ROOT / "MAP/traffic_sorted.rou.xml"
    sumo_config: Path = ROOT / "MAP/traffic.sumocfg"
    output_file: Path = ROOT / "data/output/simulation_metrics.jsonl"
    dashboard_interval_steps: int = 2
    simulation_step_seconds: float = 1.0
    vehicle_snapshot_limit: int = 150
    congestion: CongestionConfig = field(default_factory=CongestionConfig)
    signal: SignalConfig = field(default_factory=SignalConfig)


settings = Settings()
