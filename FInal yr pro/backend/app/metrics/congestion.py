from __future__ import annotations

from dataclasses import dataclass

from app.config.settings import CongestionConfig


@dataclass(frozen=True)
class EdgeInputs:
    mean_speed: float
    allowed_speed: float
    vehicle_count: int
    lane_count: int
    length_m: float
    queue_length: int
    average_waiting_time: float


def clamp(value: float) -> float:
    return max(0.0, min(1.0, value))


def congestion_score(values: EdgeInputs, config: CongestionConfig) -> float:
    """Weighted, normalized score; weights are configured rather than embedded here."""
    speed_penalty = 1.0 if values.allowed_speed <= 0 else clamp(1 - values.mean_speed / values.allowed_speed)
    lane_km = max(values.lane_count * values.length_m / 1000, 0.05)
    density = values.vehicle_count / lane_km
    density_penalty = clamp(density / config.density_reference)
    queue_penalty = clamp(values.queue_length / max(values.lane_count * config.queue_reference, 1))
    waiting_penalty = clamp(values.average_waiting_time / config.waiting_reference)
    return round(
        config.speed_weight * speed_penalty
        + config.density_weight * density_penalty
        + config.queue_weight * queue_penalty
        + config.waiting_weight * waiting_penalty,
        4,
    )


def traffic_state(score: float, config: CongestionConfig) -> str:
    if score < config.low_threshold:
        return "GREEN"
    if score < config.high_threshold:
        return "YELLOW"
    if score < config.severe_threshold:
        return "ORANGE"
    return "RED"
