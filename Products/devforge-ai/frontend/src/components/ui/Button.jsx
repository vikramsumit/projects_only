export const Button = ({
  children,
  className = "",
  variant = "primary",
  type = "button",
  ...props
}) => {
  const styles = {
    primary: "bg-brand-600 text-white hover:bg-brand-700",
    secondary:
      "surface text-ink-900 hover:bg-ink-50 dark:text-white dark:hover:bg-white/10",
    ghost:
      "text-ink-600 hover:bg-ink-100 dark:text-ink-100 dark:hover:bg-white/10",
  };

  return (
    <button
      type={type}
      className={`inline-flex min-h-10 items-center justify-center rounded-lg px-4 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-500 disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
