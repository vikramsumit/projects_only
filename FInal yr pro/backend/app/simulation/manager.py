from __future__ import annotations

import asyncio
import logging
import sys
import threading
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from app.config.settings import Settings, settings
from app.controllers.adaptive import AdaptiveSignalController
from app.metrics.congestion import EdgeInputs, congestion_score, traffic_state
from app.models.types import ControlMode, Scenario
from app.state.digital_twin import DigitalTwinState
from app.storage.jsonl import LocalMetricsStore

LOGGER = logging.getLogger(__name__)
SCENARIO_SCALE = {Scenario.LOW: 0.35, Scenario.NORMAL: 1.0, Scenario.PEAK: 1.7, Scenario.HEAVY: 2.5, Scenario.UNEVEN: 1.4}


class SimulationManager:
    def __init__(self, twin: DigitalTwinState, app_settings: Settings = settings) -> None:
        self.twin, self.settings = twin, app_settings
        self.store = LocalMetricsStore(app_settings.output_file)
        self.controller = AdaptiveSignalController(app_settings.signal)
        self.mode = ControlMode.FIXED_SIGNAL
        self.scenario = Scenario.NORMAL
        self.speed_multiplier = 1.0
        self._thread: threading.Thread | None = None
        self._stop = threading.Event()
        self._paused = threading.Event()
        self._traci: Any = None
        self._network: Any = None
        self._lock = threading.RLock()
        self._pending_green: dict[str, tuple[int, int]] = {}
        self._completed: dict[str, tuple[float, float]] = {}
        self._history: list[dict[str, float]] = []
        self._static_network: dict[str, Any] | None = None

    @property
    def running(self) -> bool:
        return self._thread is not None and self._thread.is_alive()

    def _load_sumo_modules(self) -> None:
        tools = str(self.settings.sumo_home / "tools")
        if tools not in sys.path:
            sys.path.insert(0, tools)
        import traci  # type: ignore
        import sumolib  # type: ignore
        self._traci = traci
        self._network = sumolib.net.readNet(str(self.settings.network_file), withInternal=False)

    def network_geometry(self) -> dict[str, Any]:
        """Return static map geometry once; live WebSocket messages contain only changing edges."""
        if self._static_network is not None:
            return self._static_network
        self._load_sumo_modules()
        roads: list[dict[str, Any]] = []
        xs: list[float] = []; ys: list[float] = []
        for edge in self._network.getEdges():
            shape = [[round(x, 1), round(y, 1)] for x, y in edge.getShape()]
            if len(shape) < 2:
                continue
            xs.extend(point[0] for point in shape); ys.extend(point[1] for point in shape)
            roads.append({"id": edge.getID(), "name": edge.getID(), "shape": shape, "state": "GREEN", "max_speed": round(edge.getSpeed(), 2)})
        self._static_network = {"roads": roads, "bounds": [[min(ys), min(xs)], [max(ys), max(xs)]] if xs else [[0, 0], [1, 1]]}
        return self._static_network

    def start(self, scenario: Scenario = Scenario.NORMAL, gui: bool = False, speed_multiplier: float = 1.0) -> dict[str, Any]:
        with self._lock:
            if self.running:
                return self.twin.snapshot()
            if not self.settings.network_file.exists() or not self.settings.route_file.exists():
                raise FileNotFoundError("SUMO network or route file is missing. Add the annotated network under simulation/sumo/network.")
            self._load_sumo_modules()
            self.scenario, self.speed_multiplier = scenario, speed_multiplier
            self._stop.clear(); self._paused.clear(); self._history.clear(); self._completed.clear(); self._pending_green.clear()
            binary = "sumo-gui" if gui else "sumo"
            command = [binary, "-c", str(self.settings.sumo_config), "--seed", "42", "--start", "--quit-on-end"]
            self._traci.start(command, label="digital_twin")
            self._traci.switch("digital_twin")
            self._traci.simulation.setScale(SCENARIO_SCALE[scenario])
            self.twin.update(simulation_status="RUNNING", scenario=scenario.value, control_mode=self.mode.value)
            self._thread = threading.Thread(target=self._run, name="sumo-simulation", daemon=True)
            self._thread.start()
            return self.twin.snapshot()

    def pause(self) -> None:
        if self.running:
            self._paused.set(); self.twin.update(simulation_status="PAUSED")

    def resume(self) -> None:
        if self.running:
            self._paused.clear(); self.twin.update(simulation_status="RUNNING")

    def stop(self) -> None:
        self._stop.set(); self._paused.clear()
        if self._thread and self._thread is not threading.current_thread():
            self._thread.join(timeout=4)
        self.twin.update(simulation_status="STOPPED")

    def reset(self) -> None:
        was_running = self.running
        previous = (self.scenario, self.speed_multiplier)
        self.stop(); self.twin.reset(); self._history.clear(); self._completed.clear()
        if was_running:
            self.start(previous[0], False, previous[1])

    def set_mode(self, mode: ControlMode) -> None:
        self.mode = mode
        self.twin.update(control_mode=mode.value)

    def _run(self) -> None:
        try:
            while not self._stop.is_set():
                if self._paused.is_set():
                    time.sleep(0.08); continue
                self._traci.simulationStep()
                step = int(self._traci.simulation.getTime())
                if self.mode == ControlMode.ADAPTIVE_SIGNAL:
                    self._apply_adaptive_control(step)
                self._collect(step)
                time.sleep(max(0.005, 0.04 / self.speed_multiplier))
                if self._traci.simulation.getMinExpectedNumber() <= 0:
                    break
        except Exception:
            LOGGER.exception("SUMO simulation failed")
            self.twin.update(simulation_status="ERROR")
        finally:
            try:
                self._traci.close(False)
            except Exception:
                pass
            if self.twin.snapshot()["simulation_status"] != "ERROR":
                self.twin.update(simulation_status="STOPPED")

    def _apply_adaptive_control(self, step: int) -> None:
        if step % self.settings.signal.decision_interval:
            return
        for tls_id in self._traci.trafficlight.getIDList():
            if tls_id in self._pending_green:
                phase, due = self._pending_green[tls_id]
                if step >= due:
                    self._traci.trafficlight.setPhase(tls_id, phase)
                    self.controller.record_switch(tls_id, phase, step)
                    del self._pending_green[tls_id]
                continue
            logic = self._traci.trafficlight.getAllProgramLogics(tls_id)[0]
            states = [phase.state for phase in logic.phases]
            lanes = list(dict.fromkeys(self._traci.trafficlight.getControlledLanes(tls_id)))
            queues = {lane: self._traci.lane.getLastStepHaltingNumber(lane) for lane in lanes}
            desired, pressures = self.controller.choose_phase(tls_id, states, lanes, queues, step)
            current = self._traci.trafficlight.getPhase(tls_id)
            if desired != current and desired < len(states):
                yellow = "".join("y" if char in "gG" else "r" for char in self._traci.trafficlight.getRedYellowGreenState(tls_id))
                self._traci.trafficlight.setRedYellowGreenState(tls_id, yellow)
                self._pending_green[tls_id] = (desired, step + self.settings.signal.yellow_time)

    def _collect(self, step: int) -> None:
        roads: dict[str, Any] = {}
        total_count = total_queue = stopped = 0
        speed_values: list[float] = []; waits: list[float] = []
        # Query only edges carrying vehicles: this preserves laptop performance on
        # the 11k-edge authoritative Salt Lake network. Static geometry is served once.
        active_edges = {self._traci.vehicle.getRoadID(vehicle_id) for vehicle_id in self._traci.vehicle.getIDList()}
        for edge_id in active_edges:
            if not edge_id or edge_id.startswith(":"):
                continue
            try:
                edge = self._network.getEdge(edge_id)
            except Exception:
                continue
            lane_ids = self._traci.edge.getLaneNumber(edge_id)
            count = self._traci.edge.getLastStepVehicleNumber(edge_id)
            queue = self._traci.edge.getLastStepHaltingNumber(edge_id)
            mean_speed = self._traci.edge.getLastStepMeanSpeed(edge_id)
            allowed = edge.getSpeed()
            vehicle_ids = self._traci.edge.getLastStepVehicleIDs(edge_id)
            edge_waits = [self._traci.vehicle.getAccumulatedWaitingTime(v) for v in vehicle_ids]
            average_wait = sum(edge_waits) / len(edge_waits) if edge_waits else 0.0
            inputs = EdgeInputs(mean_speed, allowed, count, lane_ids, edge.getLength(), queue, average_wait)
            score = congestion_score(inputs, self.settings.congestion)
            roads[edge_id] = {
                "id": edge_id, "name": edge_id, "from": edge.getFromNode().getID(), "to": edge.getToNode().getID(),
                "shape": [[x, y] for x, y in edge.getShape()], "length_m": round(edge.getLength(), 1), "max_speed": round(allowed, 2),
                "mean_speed": round(mean_speed, 2), "vehicle_count": count, "queue_length": queue,
                "waiting_time": round(average_wait, 2), "occupancy": round(sum(self._traci.lane.getLastStepOccupancy(f"{edge_id}_{i}") for i in range(lane_ids)) / max(lane_ids, 1), 2),
                "congestion_score": score, "state": traffic_state(score, self.settings.congestion),
            }
            total_count += count; total_queue += queue; stopped += queue
            if count: speed_values.append(mean_speed)
            waits.extend(edge_waits)
        arrived = self._traci.simulation.getArrivedIDList()
        for vehicle_id in arrived:
            # SUMO retains this information through arrival in the current step.
            self._completed[vehicle_id] = (float(step), 0.0)
        intersections = self._intersection_state(step)
        average_speed = sum(speed_values) / len(speed_values) if speed_values else 0.0
        avg_wait = sum(waits) / len(waits) if waits else 0.0
        score = sum(r["congestion_score"] for r in roads.values()) / max(len(roads), 1)
        metrics = {"total_vehicles": total_count, "active_vehicles": len(self._traci.vehicle.getIDList()), "average_speed": round(average_speed, 2), "average_waiting_time": round(avg_wait, 2), "average_travel_time": 0.0, "total_queue": total_queue, "maximum_queue": max((r["queue_length"] for r in roads.values()), default=0), "stopped_vehicles": stopped, "throughput": len(arrived), "completed_vehicles": len(self._completed), "network_congestion": round(score, 4), "network_state": traffic_state(score, self.settings.congestion)}
        history_point = {"step": step, "average_speed": metrics["average_speed"], "average_waiting_time": metrics["average_waiting_time"], "vehicle_count": total_count, "queue_length": total_queue, "throughput": len(arrived)}
        self._history = (self._history + [history_point])[-240:]
        vehicles = self._vehicle_snapshot()
        state = {"timestamp": datetime.now(timezone.utc).isoformat(), "simulation_step": step, "roads": roads, "intersections": intersections, "vehicles": vehicles, "traffic_metrics": metrics, "history": self._history}
        self.twin.update(**state)
        if step % self.settings.dashboard_interval_steps == 0:
            self.store.append({"timestamp": state["timestamp"], "simulation_step": step, **metrics})

    def _intersection_state(self, step: int) -> dict[str, Any]:
        result: dict[str, Any] = {}
        for tls_id in self._traci.trafficlight.getIDList():
            lanes = list(dict.fromkeys(self._traci.trafficlight.getControlledLanes(tls_id)))
            queues = {lane: self._traci.lane.getLastStepHaltingNumber(lane) for lane in lanes}
            result[tls_id] = {"id": tls_id, "position": list(self._network.getNode(tls_id).getCoord()), "current_phase": self._traci.trafficlight.getPhase(tls_id), "phase_state": self._traci.trafficlight.getRedYellowGreenState(tls_id), "incoming_traffic": sum(self._traci.lane.getLastStepVehicleNumber(l) for l in lanes), "queue_lengths": queues, "current_pressure": sum(queues.values()), "next_selected_phase": self._pending_green.get(tls_id, (self._traci.trafficlight.getPhase(tls_id), 0))[0], "phase_duration": self._traci.trafficlight.getNextSwitch(tls_id) - step}
        return result

    def _vehicle_snapshot(self) -> dict[str, Any]:
        result: dict[str, Any] = {}
        for vehicle_id in list(self._traci.vehicle.getIDList())[: self.settings.vehicle_snapshot_limit]:
            result[vehicle_id] = {"id": vehicle_id, "type": self._traci.vehicle.getTypeID(vehicle_id), "current_edge": self._traci.vehicle.getRoadID(vehicle_id), "current_lane": self._traci.vehicle.getLaneID(vehicle_id), "speed": round(self._traci.vehicle.getSpeed(vehicle_id), 2), "position": list(self._traci.vehicle.getPosition(vehicle_id)), "waiting_time": round(self._traci.vehicle.getAccumulatedWaitingTime(vehicle_id), 2)}
        return result

    async def websocket_stream(self, websocket: Any) -> None:
        await websocket.accept()
        try:
            while True:
                await websocket.send_json(self.twin.snapshot())
                await asyncio.sleep(0.5)
        except Exception:
            return
