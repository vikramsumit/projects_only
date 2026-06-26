import { useEffect, useState } from 'react';
import { Monitor, Users, DollarSign, ShieldAlert, Clock, Calendar, ArrowRight, Sparkles } from 'lucide-react';
import { api, formatCurrency } from '../api/client';
import { StatCard, StatusBadge, PageHeader } from '../components/UI';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  async function load() {
    try {
      setData(await api.dashboard());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="page-shell">
        <PageHeader title="Dashboard" subtitle="Loading your live operations view…" />
        <div className="panel hero-card">
          <div>
            <div className="skeleton-line short" />
            <div className="skeleton-line" />
            <div className="skeleton-line" />
          </div>
          <div className="skeleton-line" />
        </div>
        <div className="stats-grid">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="stat-card">
              <div className="skeleton-line short" />
              <div className="skeleton-line" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!data) return <div className="page-shell"><div className="empty-state">Failed to load dashboard.</div></div>;

  const { stats, revenueWeek, stationUsage, recentIncidents } = data;
  const maxRevenue = Math.max(...revenueWeek.map((item) => item.revenue), 1);

  return (
    <div className="page-shell">
      <PageHeader
        title="Dashboard"
        subtitle="Real-time overview of your cyber cafe operations"
        action={<button className="btn btn-primary">Export report</button>}
      />

      <div className="panel hero-card">
        <div>
          <div className="hero-badge">
            <Sparkles size={14} /> Operations pulse
          </div>
          <h3 className="hero-title">Your cafe is performing smoothly today.</h3>
          <p className="hero-copy">
            Track active sessions, member activity, and station health from one refined workspace.
          </p>
          <div className="hero-metrics">
            <span className="hero-metric-pill">{stats.active_sessions} live sessions</span>
            <span className="hero-metric-pill">{stats.available_stations} PCs ready</span>
            <span className="hero-metric-pill">{stats.pending_bookings} upcoming bookings</span>
          </div>
        </div>
        <div className="list-stack">
          <div className="list-item">
            <div>
              <strong>Today's revenue</strong>
              <span>Kept pace with your best week</span>
            </div>
            <span className="font-semibold text-indigo-500">{formatCurrency(stats.today_revenue)}</span>
          </div>
          <div className="list-item">
            <div>
              <strong>Open incidents</strong>
              <span>Security and hardware issues</span>
            </div>
            <span className="font-semibold text-amber-500">{stats.open_incidents}</span>
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard icon={Clock} label="Active Sessions" value={stats.active_sessions} color="text-cyan-500" />
        <StatCard icon={Monitor} label="Available PCs" value={`${stats.available_stations}/${stats.total_stations}`} color="text-emerald-500" />
        <StatCard icon={Users} label="Active Members" value={stats.total_members} color="text-violet-500" />
        <StatCard icon={DollarSign} label="Today's Revenue" value={formatCurrency(stats.today_revenue)} color="text-emerald-500" />
        <StatCard icon={ShieldAlert} label="Open Incidents" value={stats.open_incidents} color="text-red-500" />
        <StatCard icon={Calendar} label="Pending Bookings" value={stats.pending_bookings} color="text-amber-500" />
      </div>

      <div className="dashboard-grid">
        <div className="panel">
          <div className="section-head">
            <div>
              <h3 className="section-title">Revenue trend</h3>
              <p className="section-caption">Last 7 days</p>
            </div>
            <span className="hero-badge">Live</span>
          </div>
          {revenueWeek.length === 0 ? (
            <div className="empty-state">No revenue data yet.</div>
          ) : (
            <div className="chart-list">
              {revenueWeek.map((entry) => (
                <div key={entry.day} className="flex-1 flex flex-col items-center gap-2">
                  <div className="chart-bar" style={{ height: `${(entry.revenue / maxRevenue) * 100}%`, minHeight: 12 }}>
                    <span className="chart-value">{formatCurrency(entry.revenue)}</span>
                    <span className="chart-label">{entry.day.slice(5)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="section-head">
            <div>
              <h3 className="section-title">Quick actions</h3>
              <p className="section-caption">Fast ways to keep the floor moving</p>
            </div>
          </div>
          <div className="list-stack">
            <button className="list-item text-left" type="button">
              <div>
                <strong>Open station overview</strong>
                <span>Review availability and session health</span>
              </div>
              <ArrowRight size={16} className="text-indigo-500" />
            </button>
            <button className="list-item text-left" type="button">
              <div>
                <strong>Review member balances</strong>
                <span>Spot top-up and package opportunities</span>
              </div>
              <ArrowRight size={16} className="text-indigo-500" />
            </button>
            <button className="list-item text-left" type="button">
              <div>
                <strong>Inspect security queue</strong>
                <span>Clear incidents before they grow</span>
              </div>
              <ArrowRight size={16} className="text-indigo-500" />
            </button>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="panel">
          <div className="section-head">
            <div>
              <h3 className="section-title">Recent security incidents</h3>
              <p className="section-caption">Recent events that need attention</p>
            </div>
          </div>
          {recentIncidents.length === 0 ? (
            <div className="empty-state">No incidents reported.</div>
          ) : (
            <div className="list-stack">
              {recentIncidents.map((incident) => (
                <div key={incident.id} className="list-item">
                  <div>
                    <strong>{incident.title}</strong>
                    <span>{incident.station_number || 'N/A'} · {incident.incident_type.replace(/_/g, ' ')}</span>
                  </div>
                  <StatusBadge status={incident.severity} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="section-head">
            <div>
              <h3 className="section-title">Station status</h3>
              <p className="section-caption">Live readiness across your fleet</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {stationUsage.map((station) => (
              <div
                key={station.station_number}
                className={`rounded-2xl border p-3 text-center ${
                  station.status === 'in_use'
                    ? 'border-cyan-500/40 bg-cyan-500/10'
                    : station.status === 'available'
                      ? 'border-emerald-500/30 bg-emerald-500/10'
                      : 'border-slate-300/40 bg-slate-500/5'
                }`}
              >
                <p className="font-mono font-semibold">{station.station_number}</p>
                <p className="text-xs text-slate-500 truncate">{station.name}</p>
                <div className="mt-2 flex flex-col items-center gap-1">
                  <StatusBadge status={station.status} />
                  <StatusBadge status={station.scan_status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
