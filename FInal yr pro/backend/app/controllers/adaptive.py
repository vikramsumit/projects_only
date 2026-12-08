from __future__ import annotations

from dataclasses import dataclass, field

from app.config.settings import SignalConfig


@dataclass
class SignalMemory:
    current_phase: int = 0
    green_started_at: int = 0
    last_served: dict[int, int] = field(default_factory=dict)


def phase_pressure(phase_state: str, controlled_lanes: list[str], lane_queues: dict[str, int], downstream_load: float = 0.0) -> float:
    """Pressure is queued demand that has a green movement minus downstream load."""
    demand = sum(lane_queues.get(lane, 0) for index, lane in enumerate(controlled_lanes) if index < len(phase_state) and phase_state[index] in "gG")
    return max(0.0, demand - downstream_load)


class AdaptiveSignalController:
    """Small, deterministic max-pressure controller designed for explanation and tuning."""

    def __init__(self, config: SignalConfig):
        self.config = config
        self.memory: dict[str, SignalMemory] = {}

    def choose_phase(self, signal_id: str, phase_states: list[str], controlled_lanes: list[str], lane_queues: dict[str, int], step: int) -> tuple[int, dict[int, float]]:
        memory = self.memory.setdefault(signal_id, SignalMemory(green_started_at=step))
        pressures = {i: phase_pressure(state, controlled_lanes, lane_queues) for i, state in enumerate(phase_states) if any(color in "gG" for color in state)}
        if not pressures:
            return memory.current_phase, {}
        elapsed = step - memory.green_started_at
        # Hold a green interval unless its maximum has elapsed.
        if elapsed < self.config.min_green:
            return memory.current_phase, pressures
        candidates = sorted(pressures, key=lambda phase: (pressures[phase], step - memory.last_served.get(phase, 0)), reverse=True)
        selected = candidates[0]
        starved = [phase for phase in candidates if step - memory.last_served.get(phase, 0) >= self.config.starvation_seconds and pressures[phase] > 0]
        if starved:
            selected = max(starved, key=lambda phase: step - memory.last_served.get(phase, 0))
        if selected == memory.current_phase and elapsed < self.config.max_green:
            return selected, pressures
        return selected, pressures

    def record_switch(self, signal_id: str, phase: int, step: int) -> None:
        memory = self.memory.setdefault(signal_id, SignalMemory())
        memory.current_phase = phase
        memory.green_started_at = step
        memory.last_served[phase] = step
