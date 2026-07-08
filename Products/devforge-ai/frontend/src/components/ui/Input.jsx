export const Input = ({ label, error, className = "", ...props }) => (
  <label className="block">
    <span className="mb-2 block text-sm font-medium text-ink-700 dark:text-ink-100">
      {label}
    </span>
    <input
      className={`w-full rounded-lg border border-ink-100 bg-white px-3 py-2.5 text-sm text-ink-900 transition placeholder:text-ink-300 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:ring-brand-500/20 ${className}`}
      {...props}
    />
    {error ? (
      <span className="mt-1 block text-sm text-red-500">{error}</span>
    ) : null}
  </label>
);
