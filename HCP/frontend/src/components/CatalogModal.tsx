import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { useSearchCatalogQuery } from '../services/crmApi';
import { CatalogItem } from '../features/interaction/types';

interface CatalogModalProps {
  type: 'material' | 'sample';
  onClose: () => void;
  onSelect: (item: CatalogItem) => void;
}

export function CatalogModal({ type, onClose, onSelect }: CatalogModalProps) {
  const [q, setQ] = useState('');
  const { data = [], isFetching } = useSearchCatalogQuery({ q, type });

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/35 px-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-lg rounded-md border border-border bg-panel p-4 shadow-ledger">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-text">{type === 'sample' ? 'Add Sample' : 'Search/Add Materials'}</h2>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close catalog search">
            <X size={16} aria-hidden />
          </button>
        </div>
        <div className="relative mb-3">
          <Search className="pointer-events-none absolute left-3 top-2.5 text-muted" size={16} aria-hidden />
          <input
            className="field-input pl-9"
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder={type === 'sample' ? 'Search samples...' : 'Search materials...'}
          />
        </div>
        <div className="max-h-80 overflow-auto rounded-md border border-border">
          {isFetching && <div className="p-3 text-sm text-muted">Loading results...</div>}
          {!isFetching && data.length === 0 && <div className="p-3 text-sm text-muted">No results found.</div>}
          {data.map((item) => (
            <button
              key={`${item.kind}-${item.id}`}
              type="button"
              className="block w-full border-b border-border px-3 py-3 text-left text-sm hover:bg-panel2"
              onClick={() => onSelect(item)}
            >
              <span className="font-semibold text-text">{item.title}</span>
              <span className="block text-xs text-muted">
                {item.product || 'Portfolio'} - {item.type}
              </span>
              {item.description && <span className="mt-1 block text-xs text-muted">{item.description}</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
