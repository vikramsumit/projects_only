export const AuthCard = ({ title, subtitle, children }) => (
  <div className="grid min-h-screen bg-ink-50 dark:bg-ink-900 lg:grid-cols-[1.05fr_0.95fr]">
    <section className="hidden bg-ink-900 px-10 py-12 text-white dark:bg-black lg:flex lg:flex-col lg:justify-between">
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-lg bg-white text-ink-900">
          D
        </div>
        <div>
          <p className="font-semibold">DevForge AI</p>
          <p className="text-sm text-white/60">
            Built for serious project work
          </p>
        </div>
      </div>
      <div className="max-w-xl">
        <p className="text-sm uppercase tracking-[0.2em] text-white/50">
          Developer Collaboration
        </p>
        <h1 className="mt-4 text-4xl font-semibold leading-tight">
          Ship organized software with teams, AI workflows, and engineering
          clarity.
        </h1>
        <div className="mt-8 grid grid-cols-3 gap-3">
          {["RBAC", "Realtime", "AI-ready"].map((item) => (
            <div
              key={item}
              className="rounded-lg border border-white/10 bg-white/5 p-4 text-sm"
            >
              {item}
            </div>
          ))}
        </div>
      </div>
      <p className="text-sm text-white/50">
        Premium dashboard foundation inspired by GitHub, Linear, Stripe, and
        Vercel.
      </p>
    </section>
    <section className="flex items-center justify-center px-4 py-10">
      <div className="surface w-full max-w-md rounded-lg p-6 sm:p-8">
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="muted-text mt-2 text-sm">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </div>
    </section>
  </div>
);
