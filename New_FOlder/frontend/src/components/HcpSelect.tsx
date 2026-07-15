import { useState } from 'react';
import { Search } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { updateDraftField } from '../features/interaction/interactionDraftSlice';
import { useSearchHcpsQuery } from '../services/crmApi';

export function HcpSelect() {
  const dispatch = useAppDispatch();
  const draft = useAppSelector((state) => state.interactionDraft);
  const [query, setQuery] = useState(draft.hcp_name);
  const [open, setOpen] = useState(false);
  const { data = [], isFetching } = useSearchHcpsQuery(query, { skip: !open });

  return (
    <div className="relative">
      <label className="field-label" htmlFor="hcp-name">
        HCP Name
      </label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-2.5 text-muted" size={16} aria-hidden />
        <input
          id="hcp-name"
          className="field-input pl-9"
          value={query}
          placeholder="Search or select HCP..."
          aria-autocomplete="list"
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            dispatch(updateDraftField({ field: 'hcp_name', value: event.target.value }));
            dispatch(updateDraftField({ field: 'hcp_id', value: null }));
            setOpen(true);
          }}
        />
      </div>
      {open && (
        <div className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-md border border-border bg-panel shadow-ledger">
          {isFetching && <div className="p-3 text-sm text-muted">Searching HCPs...</div>}
          {!isFetching && data.length === 0 && <div className="p-3 text-sm text-muted">No HCPs found.</div>}
          {data.map((hcp) => (
            <button
              type="button"
              key={hcp.id}
              className="block w-full border-b border-border px-3 py-2 text-left text-sm hover:bg-panel2"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                dispatch(updateDraftField({ field: 'hcp_id', value: hcp.id }));
                dispatch(updateDraftField({ field: 'hcp_name', value: hcp.name }));
                setQuery(hcp.name);
                setOpen(false);
              }}
            >
              <span className="font-semibold text-text">{hcp.name}</span>
              <span className="block text-xs text-muted">
                {hcp.specialty || 'Specialty unknown'} {hcp.affiliation ? `- ${hcp.affiliation}` : ''}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
