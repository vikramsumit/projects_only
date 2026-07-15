import { useMemo, useState } from 'react';
import { Bot, SendHorizontal } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { applyDraftPatch } from '../features/interaction/interactionDraftSlice';
import { PatchOperation } from '../features/interaction/types';
import { useSendAgentMessageMutation } from '../services/crmApi';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  diff?: string;
}

interface ChatPanelProps {
  onToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
}

export function ChatPanel({ onToast }: ChatPanelProps) {
  const draft = useAppSelector((state) => state.interactionDraft);
  const dispatch = useAppDispatch();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [sendAgentMessage, agentState] = useSendAgentMessageMutation();
  const sessionId = useMemo(() => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())), []);

  async function send() {
    const text = message.trim();
    if (!text) return;
    setMessage('');
    const userMessage: Message = { id: crypto.randomUUID(), role: 'user', content: text };
    setMessages((current) => [...current, userMessage]);
    try {
      const result = await sendAgentMessage({
        session_id: sessionId,
        message: text,
        draft,
        interaction_id: draft.id,
      }).unwrap();
      dispatch(applyDraftPatch(result.updated_draft_patch));
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: result.reply,
          diff: diffLabel(result.updated_draft_patch),
        },
      ]);
    } catch {
      onToast('AI Assistant could not process that message.', 'error');
      setMessages((current) => [...current, { id: crypto.randomUUID(), role: 'assistant', content: 'I had trouble reaching the agent. Try again in a moment.' }]);
    }
  }

  return (
    <aside className="flex h-[calc(100vh-6rem)] min-h-[620px] flex-col rounded-md border border-border bg-panel shadow-ledger lg:sticky lg:top-20">
      <header className="border-b border-border p-4">
        <h2 className="flex items-center gap-2 text-lg font-bold text-text">
          <Bot size={19} aria-hidden />
          AI Assistant
        </h2>
        <p className="text-sm text-muted">Log interaction via chat</p>
      </header>
      <div className="flex-1 space-y-3 overflow-auto p-4">
        {messages.length === 0 && (
          <div className="rounded-md border border-border bg-panel2 p-3 text-sm text-muted">
            Log interaction details here (e.g., "Met Dr. Smith, discussed Product X efficacy, positive sentiment, shared brochure") or ask for help.
          </div>
        )}
        {messages.map((item) => (
          <div key={item.id} className={`flex ${item.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[86%] rounded-md border px-3 py-2 text-sm ${
                item.role === 'user' ? 'border-primary bg-primary text-white dark:text-bg' : 'border-border bg-panel2 text-text'
              }`}
            >
              <p>{item.content}</p>
              {item.diff && <span className="mt-2 inline-flex rounded-full border border-accent px-2 py-1 text-xs text-accent">{item.diff}</span>}
            </div>
          </div>
        ))}
        {agentState.isLoading && (
          <div className="inline-flex rounded-md border border-border bg-panel2 px-3 py-2 text-sm text-muted">Assistant is thinking...</div>
        )}
      </div>
      <div className="border-t border-border p-3">
        <div className="flex gap-2">
          <input
            className="field-input"
            value={message}
            placeholder="Describe interaction..."
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') send();
            }}
          />
          <button className="primary-button shrink-0" type="button" onClick={send} disabled={agentState.isLoading}>
            <SendHorizontal size={16} aria-hidden />
            Log
          </button>
        </div>
      </div>
    </aside>
  );
}

function diffLabel(patch: PatchOperation[]) {
  if (!patch.length) return '';
  const labels = patch.slice(0, 3).map((item) => {
    if (Array.isArray(item.value)) return `${item.field} (${item.value.length})`;
    return String(item.field);
  });
  return `Updated: ${labels.join(', ')}`;
}
