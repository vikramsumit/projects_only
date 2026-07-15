import { useEffect, useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mic, Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { addFollowupAction, setDraft, updateDraftField } from '../features/interaction/interactionDraftSlice';
import { CatalogItem, InteractionDraft, MaterialSelection, SampleSelection } from '../features/interaction/types';
import { interactionSchema } from '../lib/schema';
import { useCreateInteractionMutation, useSuggestFollowupsMutation, useUpdateInteractionMutation } from '../services/crmApi';
import { CatalogModal } from './CatalogModal';
import { HcpSelect } from './HcpSelect';
import { VoiceNoteDialog } from './VoiceNoteDialog';

interface InteractionFormProps {
  onToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
}

export function InteractionForm({ onToast }: InteractionFormProps) {
  const draft = useAppSelector((state) => state.interactionDraft);
  const dispatch = useAppDispatch();
  const [attendee, setAttendee] = useState('');
  const [catalogType, setCatalogType] = useState<'material' | 'sample' | null>(null);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [createInteraction, createState] = useCreateInteractionMutation();
  const [updateInteraction, updateState] = useUpdateInteractionMutation();
  const [suggestFollowups, suggestState] = useSuggestFollowupsMutation();

  const {
    handleSubmit,
    formState: { errors },
  } = useForm<InteractionDraft>({
    values: draft,
    resolver: zodResolver(interactionSchema),
  });

  const suggestionKey = useMemo(
    () => [draft.id, draft.hcp_id, draft.topics_discussed, draft.sentiment, draft.outcomes].join('|'),
    [draft.id, draft.hcp_id, draft.topics_discussed, draft.sentiment, draft.outcomes],
  );

  useEffect(() => {
    if (!draft.topics_discussed.trim() || !draft.outcomes.trim()) return;
    const timer = window.setTimeout(async () => {
      try {
        const result = await suggestFollowups({ interactionId: draft.id, draft }).unwrap();
        dispatch(updateDraftField({ field: 'ai_suggested_followups', value: result.suggestions }));
      } catch {
        onToast('Could not refresh AI follow-up suggestions.', 'error');
      }
    }, 650);
    return () => window.clearTimeout(timer);
  }, [suggestionKey]);

  async function submit() {
    try {
      const saved = draft.id
        ? await updateInteraction({ id: draft.id, draft }).unwrap()
        : await createInteraction(draft).unwrap();
      dispatch(setDraft(saved));
      onToast(draft.id ? 'Interaction updated.' : 'Interaction saved.', 'success');
    } catch {
      onToast('Could not save interaction. Check the backend connection.', 'error');
    }
  }

  function setField<K extends keyof InteractionDraft>(field: K, value: InteractionDraft[K]) {
    dispatch(updateDraftField({ field, value }));
  }

  function addCatalogItem(item: CatalogItem) {
    if (catalogType === 'material') {
      const next: MaterialSelection[] = [
        ...draft.materials_shared,
        { id: item.id, title: item.title, type: item.type, product: item.product },
      ];
      setField('materials_shared', next);
    } else {
      const next: SampleSelection[] = [
        ...draft.samples_distributed,
        { id: item.id, name: item.title, product: item.product, quantity: '1' },
      ];
      setField('samples_distributed', next);
    }
    setCatalogType(null);
  }

  return (
    <section className="rounded-md border border-border bg-panel p-4 shadow-ledger">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-text">Interaction Details</h1>
          <p className="text-sm text-muted">{draft.id ? `Editing interaction #${draft.id}` : 'New HCP interaction'}</p>
        </div>
        <button className="secondary-button sm:hidden" type="button" onClick={() => setCatalogType('material')}>
          <Search size={16} aria-hidden />
          Materials
        </button>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit(submit)}>
        <HcpSelect />
        {errors.hcp_name && <p className="text-xs text-negative">{errors.hcp_name.message}</p>}

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="field-label" htmlFor="interaction-type">
              Interaction Type
            </label>
            <select
              id="interaction-type"
              className="field-input"
              value={draft.interaction_type}
              onChange={(event) => setField('interaction_type', event.target.value as InteractionDraft['interaction_type'])}
            >
              {['Meeting', 'Call', 'Email', 'Conference', 'Other'].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="interaction-date">
              Date
            </label>
            <input id="interaction-date" className="field-input" type="date" value={draft.date} onChange={(event) => setField('date', event.target.value)} />
          </div>
          <div>
            <label className="field-label" htmlFor="interaction-time">
              Time
            </label>
            <input id="interaction-time" className="field-input" type="time" value={draft.time} onChange={(event) => setField('time', event.target.value)} />
          </div>
        </div>

        <div>
          <label className="field-label" htmlFor="attendees">
            Attendees
          </label>
          <div className="flex gap-2">
            <input
              id="attendees"
              className="field-input"
              value={attendee}
              placeholder="Add attendee or contact..."
              onChange={(event) => setAttendee(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  if (attendee.trim()) {
                    setField('attendees', [...draft.attendees, attendee.trim()]);
                    setAttendee('');
                  }
                }
              }}
            />
            <button
              className="icon-button shrink-0"
              type="button"
              aria-label="Add attendee"
              onClick={() => {
                if (attendee.trim()) {
                  setField('attendees', [...draft.attendees, attendee.trim()]);
                  setAttendee('');
                }
              }}
            >
              <Plus size={16} aria-hidden />
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {draft.attendees.map((item) => (
              <button
                key={item}
                type="button"
                className="rounded-full border border-border bg-panel2 px-3 py-1 text-xs text-text"
                onClick={() => setField('attendees', draft.attendees.filter((entry) => entry !== item))}
              >
                {item} x
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="field-label mb-0" htmlFor="topics">
              Topics Discussed
            </label>
            <button className="text-muted hover:text-accent" type="button" onClick={() => setVoiceOpen(true)} aria-label="Open voice note summary">
              <Mic size={17} aria-hidden />
            </button>
          </div>
          <textarea
            id="topics"
            className="field-input min-h-32"
            value={draft.topics_discussed}
            placeholder="Enter key discussion points..."
            onChange={(event) => setField('topics_discussed', event.target.value)}
          />
          {errors.topics_discussed && <p className="mt-1 text-xs text-negative">{errors.topics_discussed.message}</p>}
          <button className="mt-3 rounded-full border border-accent bg-panel2 px-4 py-2 text-sm font-semibold text-primary" type="button" onClick={() => setVoiceOpen(true)}>
            🎤 Summarize from Voice Note (Requires Consent)
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <CatalogBlock
            title="Materials Shared"
            empty="No materials added."
            buttonLabel="Search/Add"
            items={draft.materials_shared.map((item) => item.title)}
            onAdd={() => setCatalogType('material')}
            onRemove={(index) => setField('materials_shared', draft.materials_shared.filter((_, itemIndex) => itemIndex !== index))}
          />
          <CatalogBlock
            title="Samples Distributed"
            empty="No samples added."
            buttonLabel="Add Sample"
            items={draft.samples_distributed.map((item) => `${item.name} (${item.quantity})`)}
            onAdd={() => setCatalogType('sample')}
            onRemove={(index) => setField('samples_distributed', draft.samples_distributed.filter((_, itemIndex) => itemIndex !== index))}
          />
        </div>

        <fieldset>
          <legend className="field-label">Observed/Inferred HCP Sentiment</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {[
              ['positive', '😊 Positive'],
              ['neutral', '😐 Neutral'],
              ['negative', '🙁 Negative'],
            ].map(([value, label]) => (
              <label
                key={value}
                className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm ${
                  draft.sentiment === value ? 'border-accent bg-panel2 text-primary' : 'border-border bg-panel text-text'
                }`}
              >
                <input
                  className="accent-[var(--color-accent)]"
                  type="radio"
                  name="sentiment"
                  value={value}
                  checked={draft.sentiment === value}
                  onChange={() => setField('sentiment', value as InteractionDraft['sentiment'])}
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="outcomes">
              Outcomes
            </label>
            <textarea
              id="outcomes"
              className="field-input min-h-28"
              value={draft.outcomes}
              placeholder="Key outcomes or agreements..."
              onChange={(event) => setField('outcomes', event.target.value)}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="followups">
              Follow-up Actions
            </label>
            <textarea
              id="followups"
              className="field-input min-h-28"
              value={draft.follow_up_actions}
              placeholder="Enter next steps or tasks..."
              onChange={(event) => setField('follow_up_actions', event.target.value)}
            />
          </div>
        </div>

        <div className="rounded-md border border-border bg-panel2 p-3">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-bold text-text">✨ AI Suggested follow-ups</h2>
            <button
              className="icon-button"
              type="button"
              aria-label="Refresh follow-up suggestions"
              onClick={async () => {
                try {
                  const result = await suggestFollowups({ interactionId: draft.id, draft }).unwrap();
                  setField('ai_suggested_followups', result.suggestions);
                } catch {
                  onToast('Could not refresh AI follow-up suggestions.', 'error');
                }
              }}
            >
              <RefreshCw size={15} aria-hidden />
            </button>
          </div>
          {suggestState.isLoading && <div className="h-14 animate-pulse rounded-md bg-border/40" />}
          {!suggestState.isLoading && draft.ai_suggested_followups.length === 0 && (
            <p className="text-sm text-muted">Suggestions appear after topics, sentiment, and outcomes are filled.</p>
          )}
          <ul className="space-y-2">
            {draft.ai_suggested_followups.map((item) => (
              <li key={item} className="flex items-start justify-between gap-3 rounded-md border border-border bg-panel px-3 py-2 text-sm">
                <span>{item}</span>
                <button className="text-xs font-semibold text-accent" type="button" onClick={() => dispatch(addFollowupAction(item))}>
                  + Add
                </button>
              </li>
            ))}
          </ul>
        </div>

        <button className="primary-button w-full" type="submit" disabled={createState.isLoading || updateState.isLoading}>
          {createState.isLoading || updateState.isLoading ? 'Saving...' : draft.id ? 'Update Interaction' : 'Save Interaction'}
        </button>
      </form>

      {catalogType && <CatalogModal type={catalogType} onClose={() => setCatalogType(null)} onSelect={addCatalogItem} />}
      {voiceOpen && (
        <VoiceNoteDialog
          onClose={() => setVoiceOpen(false)}
          onError={onToast}
          onSummary={(summary) => {
            setField('topics_discussed', [draft.topics_discussed, summary].filter(Boolean).join('\n'));
            onToast('Voice note summary appended.', 'success');
          }}
        />
      )}
    </section>
  );
}

function CatalogBlock({
  title,
  empty,
  buttonLabel,
  items,
  onAdd,
  onRemove,
}: {
  title: string;
  empty: string;
  buttonLabel: string;
  items: string[];
  onAdd: () => void;
  onRemove: (index: number) => void;
}) {
  return (
    <div className="rounded-md border border-border bg-panel2 p-3">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-bold text-text">{title}</h2>
        <button className="secondary-button py-1.5" type="button" onClick={onAdd}>
          <Search size={15} aria-hidden />
          {buttonLabel}
        </button>
      </div>
      {items.length === 0 && <p className="text-sm text-muted">{empty}</p>}
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={`${item}-${index}`} className="flex items-center justify-between gap-2 rounded-md border border-border bg-panel px-3 py-2 text-sm">
            <span>{item}</span>
            <button type="button" className="text-muted hover:text-negative" onClick={() => onRemove(index)} aria-label={`Remove ${item}`}>
              <Trash2 size={15} aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
