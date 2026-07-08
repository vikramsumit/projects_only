import { Bar } from "react-chartjs-2";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  Tooltip,
} from "chart.js";
import { EmptyState } from "../components/ui/EmptyState";
import { useAuth } from "../context/AuthContext";
import { roleLabels } from "../lib/constants";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

const metrics = [
  {
    label: "Active workspaces",
    value: "0",
    hint: "Workspace Management comes next",
  },
  { label: "Open tasks", value: "0", hint: "Kanban module pending" },
  { label: "Team members", value: "1", hint: "You are the first member" },
  { label: "AI runs", value: "0", hint: "Assistant module pending" },
];

export const DashboardHome = () => {
  const { user } = useAuth();

  const data = {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    datasets: [
      {
        label: "Engineering activity",
        data: [2, 4, 3, 5, 4],
        backgroundColor: "#2563eb",
        borderRadius: 6,
      },
    ],
  };

  return (
    <div className="space-y-6">
      <section className="rounded-lg bg-ink-900 p-6 text-white shadow-soft dark:bg-black">
        <p className="text-sm text-white/60">Milestone 1</p>
        <div className="mt-2 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-2xl font-semibold sm:text-3xl">
              Welcome, {user?.name}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-white/65">
              Authentication and RBAC are active. Your current role is{" "}
              {roleLabels[user?.role] || user?.role}.
            </p>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm">
            Ctrl+K command palette ready
          </div>
        </div>
      </section>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric.label} className="surface rounded-lg p-5">
            <p className="muted-text text-sm">{metric.label}</p>
            <p className="mt-2 text-3xl font-semibold">{metric.value}</p>
            <p className="muted-text mt-2 text-xs">{metric.hint}</p>
          </div>
        ))}
      </section>
      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="surface rounded-lg p-5">
          <h2 className="text-base font-semibold">Activity baseline</h2>
          <div className="mt-4 h-72">
            <Bar
              data={data}
              options={{
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
              }}
            />
          </div>
        </div>
        <EmptyState
          title="No workspace yet"
          description="The next milestone will add workspace creation, membership rules, and project-level navigation."
        />
      </section>
    </div>
  );
};
