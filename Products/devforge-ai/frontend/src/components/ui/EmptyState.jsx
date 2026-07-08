import { Inbox } from "lucide-react";

export const EmptyState = ({ title, description }) => (
  <div className="surface flex flex-col items-center justify-center rounded-lg px-6 py-12 text-center">
    <Inbox className="mb-3 text-ink-300" size={36} />
    <h3 className="text-base font-semibold">{title}</h3>
    <p className="muted-text mt-1 max-w-md text-sm">{description}</p>
  </div>
);
