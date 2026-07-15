import { useState } from 'react';
import { Mic, X } from 'lucide-react';
import { useSummarizeVoiceMutation } from '../services/crmApi';

interface VoiceNoteDialogProps {
  onClose: () => void;
  onSummary: (summary: string) => void;
  onError: (message: string) => void;
}

export function VoiceNoteDialog({ onClose, onSummary, onError }: VoiceNoteDialogProps) {
  const [transcript, setTranscript] = useState('');
  const [consent, setConsent] = useState(false);
  const [summarize, { isLoading }] = useSummarizeVoiceMutation();

  async function submit() {
    try {
      const result = await summarize({ transcript, consent }).unwrap();
      onSummary(result.summary);
      onClose();
    } catch {
      onError('Consent is required before summarizing a voice note.');
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/35 px-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-xl rounded-md border border-border bg-panel p-4 shadow-ledger">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-text">
            <Mic size={18} aria-hidden />
            Voice Note Summary
          </h2>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close voice note dialog">
            <X size={16} aria-hidden />
          </button>
        </div>
        <label className="field-label" htmlFor="voice-transcript">
          Simulated transcript
        </label>
        <textarea
          id="voice-transcript"
          className="field-input min-h-36"
          value={transcript}
          onChange={(event) => setTranscript(event.target.value)}
          placeholder="Paste or type the transcript after receiving HCP consent..."
        />
        <label className="mt-3 flex items-start gap-2 text-sm text-text">
          <input
            className="mt-1 accent-[var(--color-accent)]"
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
          />
          I confirm explicit consent was received before summarizing this voice note.
        </label>
        <div className="mt-4 flex justify-end gap-2">
          <button className="secondary-button" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="primary-button" type="button" onClick={submit} disabled={isLoading || !transcript.trim()}>
            {isLoading ? 'Summarizing...' : 'Summarize'}
          </button>
        </div>
      </div>
    </div>
  );
}
