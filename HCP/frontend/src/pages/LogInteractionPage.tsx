import { useEffect, useState } from 'react';
import { MessageSquare, PanelRightClose } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useAppDispatch } from '../app/hooks';
import { ChatPanel } from '../components/ChatPanel';
import { InteractionForm } from '../components/InteractionForm';
import { setDraft } from '../features/interaction/interactionDraftSlice';
import { useGetInteractionQuery } from '../services/crmApi';

interface LogInteractionPageProps {
  onToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
}

export function LogInteractionPage({ onToast }: LogInteractionPageProps) {
  const [params] = useSearchParams();
  const id = params.get('interactionId');
  const interactionId = id ? Number(id) : undefined;
  const dispatch = useAppDispatch();
  const [chatOpen, setChatOpen] = useState(false);
  const { data, isFetching } = useGetInteractionQuery(interactionId!, { skip: !interactionId });

  useEffect(() => {
    if (data) dispatch(setDraft(data));
  }, [data, dispatch]);

  return (
    <main className="mx-auto grid max-w-7xl gap-5 px-4 py-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(360px,0.8fr)]">
      <div>
        {isFetching && <div className="mb-3 rounded-md border border-border bg-panel p-3 text-sm text-muted">Loading interaction...</div>}
        <InteractionForm onToast={onToast} />
      </div>
      <div className={`${chatOpen ? 'block' : 'hidden'} lg:block`}>
        <ChatPanel onToast={onToast} />
      </div>
      <button
        className="primary-button fixed bottom-4 left-4 z-30 lg:hidden"
        type="button"
        onClick={() => setChatOpen((value) => !value)}
      >
        {chatOpen ? <PanelRightClose size={16} aria-hidden /> : <MessageSquare size={16} aria-hidden />}
        {chatOpen ? 'Hide Assistant' : 'AI Assistant'}
      </button>
    </main>
  );
}
