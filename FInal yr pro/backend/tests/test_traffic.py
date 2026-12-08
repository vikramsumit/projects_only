from app.config.settings import CongestionConfig, SignalConfig
from app.controllers.adaptive import AdaptiveSignalController, phase_pressure
from app.metrics.congestion import EdgeInputs, congestion_score, traffic_state
from app.state.digital_twin import DigitalTwinState


def test_congestion_increases_for_queues_and_speed_loss() -> None:
    config = CongestionConfig()
    free = EdgeInputs(13.0, 13.89, 1, 1, 200, 0, 0)
    blocked = EdgeInputs(0.1, 13.89, 12, 1, 200, 9, 90)
    assert congestion_score(free, config) < congestion_score(blocked, config)
    assert traffic_state(congestion_score(blocked, config), config) == "RED"


def test_pressure_and_adaptive_decision() -> None:
    assert phase_pressure("Gr", ["north", "east"], {"north": 5, "east": 2}) == 5
    controller = AdaptiveSignalController(SignalConfig(min_green=1, max_green=10, starvation_seconds=20))
    controller.record_switch("tls", 0, 0)
    phase, pressure = controller.choose_phase("tls", ["Gr", "rG"], ["north", "east"], {"north": 1, "east": 8}, 2)
    assert pressure[1] > pressure[0]
    assert phase == 1


def test_digital_twin_update_is_snapshot_safe() -> None:
    state = DigitalTwinState()
    state.update(simulation_status="RUNNING", roads={"e1": {"state": "GREEN"}})
    copy = state.snapshot(); copy["roads"]["e1"]["state"] = "RED"
    assert state.snapshot()["roads"]["e1"]["state"] == "GREEN"
