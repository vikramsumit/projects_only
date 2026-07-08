export const PlaceholderPage = ({ title }) => (
  <div className="surface rounded-lg p-8">
    <p className="text-sm font-medium text-brand-600">Coming module</p>
    <h1 className="mt-2 text-2xl font-semibold">{title}</h1>
    <p className="muted-text mt-2 max-w-2xl text-sm">
      This route is reserved so navigation and access patterns are stable while
      modules are implemented one milestone at a time.
    </p>
  </div>
);
