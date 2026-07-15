import { MessageSquare, Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../app/hooks';
import { resetDraft } from '../features/interaction/interactionDraftSlice';
import { useListInteractionsQuery } from '../services/crmApi';

export function HistoryPage() {
  const { data = [], isFetching } = useListInteractionsQuery();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  return (
    <main className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">Interaction History</h1>
          <p className="text-sm text-muted">Open a past interaction to edit it through the form or chat.</p>
        </div>
        <Link
          className="primary-button"
          to="/"
          onClick={() => {
            dispatch(resetDraft());
          }}
        >
          <Plus size={16} aria-hidden />
          New
        </Link>
      </div>
      <section className="overflow-hidden rounded-md border border-border bg-panel shadow-ledger">
        <div className="grid grid-cols-5 gap-3 border-b border-border bg-panel2 px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">
          <span>HCP</span>
          <span>Date</span>
          <span>Type</span>
          <span>Sentiment</span>
          <span>Updated</span>
        </div>
        {isFetching && <div className="p-4 text-sm text-muted">Loading history...</div>}
        {!isFetching && data.length === 0 && <div className="p-4 text-sm text-muted">No interactions logged yet.</div>}
        {data.map((item) => (
          <button
            key={item.id}
            type="button"
            className="grid w-full grid-cols-5 gap-3 border-b border-border px-4 py-3 text-left text-sm hover:bg-panel2"
            onClick={() => navigate(`/?interactionId=${item.id}`)}
          >
            <span className="font-semibold text-text">{item.hcp_name}</span>
            <span>{item.date}</span>
            <span>{item.interaction_type}</span>
            <span>
              <span className={`rounded-full border px-2 py-1 text-xs ${sentimentClass(item.sentiment)}`}>{item.sentiment}</span>
            </span>
            <span className="flex items-center gap-2">
              {new Date(item.updated_at).toLocaleString()}
              <MessageSquare size={14} aria-label="Reopen via chat" />
            </span>
          </button>
        ))}
      </section>
    </main>
  );
}

function sentimentClass(sentiment: string) {
  if (sentiment === 'positive') return 'border-positive text-positive';
  if (sentiment === 'negative') return 'border-negative text-negative';
  return 'border-neutral text-neutral';
}
