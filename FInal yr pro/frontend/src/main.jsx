import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { CircleMarker, MapContainer, Polyline, Tooltip } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './styles.css'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
const COLORS = { GREEN: '#36d399', YELLOW: '#facc15', ORANGE: '#fb923c', RED: '#f87171' }
const canvasRenderer = L.canvas({ padding: 0.5 })

function Metric({ label, value, unit = '' }) { return <div className="metric"><span>{label}</span><strong>{value ?? '—'}{unit}</strong></div> }
function Chart({ label, history, field, color }) {
  const values = history.map(p => Number(p[field] || 0)); const max = Math.max(...values, 1)
  const points = values.map((v, i) => `${(i / Math.max(values.length - 1, 1)) * 100},${36 - (v / max) * 32}`).join(' ')
  return <div className="chart"><small>{label}</small><svg viewBox="0 0 100 40" preserveAspectRatio="none"><polyline points={points} fill="none" stroke={color} strokeWidth="1.5" vectorEffect="non-scaling-stroke" /></svg></div>
}

function NetworkMap({ roads, intersections, bounds, onEdge, onIntersection }) {
  const edges = Object.values(roads); const nodes = Object.values(intersections)
  const center = bounds ? [(bounds[0][0] + bounds[1][0]) / 2, (bounds[0][1] + bounds[1][1]) / 2] : [200, 200]
  return <MapContainer className="map" crs={L.CRS.Simple} center={center} zoom={-1} minZoom={-3} maxZoom={2} zoomControl={false} attributionControl={false} renderer={canvasRenderer}>
    {edges.map(edge => <Polyline key={edge.id} positions={edge.shape.map(([x, y]) => [y, x])} pathOptions={{ color: COLORS[edge.state] || '#64748b', weight: 8, opacity: .95 }} eventHandlers={{ click: () => onEdge(edge) }}><Tooltip sticky>{edge.id}: {edge.state}</Tooltip></Polyline>)}
    {nodes.map(node => <CircleMarker key={node.id} center={[node.position[1], node.position[0]]} radius={8} pathOptions={{ color: '#e2e8f0', fillColor: node.phase_state?.includes('G') ? '#36d399' : '#f87171', fillOpacity: 1 }} eventHandlers={{ click: () => onIntersection(node) }}><Tooltip>{node.id} · phase {node.current_phase}</Tooltip></CircleMarker>)}
  </MapContainer>
}

function App() {
  const [state, setState] = useState({ roads: {}, intersections: {}, traffic_metrics: {}, history: [], simulation_status: 'STOPPED', control_mode: 'FIXED_SIGNAL', scenario: 'NORMAL' })
  const [network, setNetwork] = useState({ roads: [], bounds: null })
  const [selected, setSelected] = useState(null)
  const request = async (path, options = {}) => { const r = await fetch(`${API}${path}`, { headers: { 'Content-Type': 'application/json' }, ...options }); if (r.ok) setState(await r.json()) }
  useEffect(() => { let ws; const connect = () => { ws = new WebSocket(API.replace(/^http/, 'ws').replace('/api', '') + '/api/ws/traffic'); ws.onmessage = event => setState(JSON.parse(event.data)); ws.onclose = () => setTimeout(connect, 1200) }; connect(); return () => ws?.close() }, [])
  useEffect(() => { fetch(`${API}/traffic/network`).then(r => r.json()).then(setNetwork).catch(() => { }) }, [])
  const metrics = state.traffic_metrics || {}; const running = state.simulation_status === 'RUNNING'
  return <main>
    <header><div><p className="eyebrow">2-D DIGITAL TWIN</p>
    {/* <h1>Smart Traffic Control Center</h1> */}
    <h1>Traffic Control Dashboard</h1>
    </div><div className="status"><i className={state.simulation_status.toLowerCase()} /> {state.simulation_status} <span>step {state.simulation_step || 0}s</span><b>{state.control_mode?.replace('_SIGNAL', '')}</b></div></header>
    <section className="controls"><button onClick={() => request('/simulation/start', { method: 'POST', body: JSON.stringify({ scenario: state.scenario, speed_multiplier: 1 }) })}>Start</button><button disabled={!running} onClick={() => request('/simulation/pause', { method: 'POST' })}>Pause</button><button onClick={() => request('/simulation/resume', { method: 'POST' })}>Resume</button><button onClick={() => request('/simulation/stop', { method: 'POST' })}>Stop</button><button onClick={() => request('/simulation/reset', { method: 'POST' })}>Reset</button><label>Scenario <select value={state.scenario} onChange={e => setState(s => ({ ...s, scenario: e.target.value }))}>{['LOW', 'NORMAL', 'PEAK', 'HEAVY', 'UNEVEN'].map(v => <option key={v}>{v}</option>)}</select></label><label>Controller <select value={state.control_mode} onChange={e => request('/traffic/control-mode', { method: 'POST', body: JSON.stringify({ mode: e.target.value }) })}><option value="FIXED_SIGNAL">Fixed</option><option value="ADAPTIVE_SIGNAL">Adaptive</option></select></label></section>
    <section className="workspace"><div className="map-card"><div className="legend">{Object.entries(COLORS).map(([name, color]) => <span key={name}><i style={{ background: color }} />{name}</span>)}</div><NetworkMap roads={Object.fromEntries(network.roads.map(edge => [edge.id, { ...edge, ...(state.roads?.[edge.id] || {}) }]))} intersections={state.intersections || {}} bounds={network.bounds} onEdge={setSelected} onIntersection={setSelected} /></div><aside><h2>Network snapshot</h2><div className="metrics"><Metric label="Active vehicles" value={metrics.active_vehicles} /><Metric label="Average speed" value={metrics.average_speed} unit=" m/s" /><Metric label="Average wait" value={metrics.average_waiting_time} unit=" s" /><Metric label="Total queue" value={metrics.total_queue} /><Metric label="Throughput" value={metrics.throughput} /><Metric label="Congestion" value={metrics.network_state} /></div>{selected && <div className="details"><h2>{selected.id}</h2>{selected.congestion_score !== undefined ? <><p><b>{selected.state}</b> congestion score {selected.congestion_score}</p><p>{selected.vehicle_count} vehicles · queue {selected.queue_length}</p><p>{selected.mean_speed} / {selected.max_speed} m/s</p><p>Average waiting: {selected.waiting_time}s</p></> : <><p>Live measurements appear once a vehicle enters this road.</p></>}</div>}</aside></section>
    <section className="charts"><Chart label="Average speed" history={state.history || []} field="average_speed" color="#60a5fa" /><Chart label="Waiting time" history={state.history || []} field="average_waiting_time" color="#fb923c" /><Chart label="Vehicle count" history={state.history || []} field="vehicle_count" color="#a78bfa" /><Chart label="Queue length" history={state.history || []} field="queue_length" color="#f87171" /><Chart label="Throughput" history={state.history || []} field="throughput" color="#36d399" /></section>
  </main>
}
createRoot(document.getElementById('root')).render(<App />)
