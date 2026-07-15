import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import { InteractionDraft, PatchOperation } from './types';

const today = new Date();
const dateValue = today.toISOString().slice(0, 10);
const timeValue = today.toTimeString().slice(0, 5);

export const initialDraft: InteractionDraft = {
  hcp_id: null,
  hcp_name: '',
  interaction_type: 'Meeting',
  date: dateValue,
  time: timeValue,
  attendees: [],
  topics_discussed: '',
  materials_shared: [],
  samples_distributed: [],
  sentiment: 'neutral',
  outcomes: '',
  follow_up_actions: '',
  ai_suggested_followups: [],
};

const interactionDraftSlice = createSlice({
  name: 'interactionDraft',
  initialState: initialDraft,
  reducers: {
    resetDraft: () => initialDraft,
    setDraft: (_state, action: PayloadAction<InteractionDraft>) => action.payload,
    updateDraftField: <K extends keyof InteractionDraft>(
      state: InteractionDraft,
      action: PayloadAction<{ field: K; value: InteractionDraft[K] }>,
    ) => {
      state[action.payload.field] = action.payload.value;
    },
    applyDraftPatch: (state, action: PayloadAction<PatchOperation[]>) => {
      action.payload.forEach((operation) => {
        (state as Record<string, unknown>)[operation.field] = operation.value;
      });
    },
    addFollowupAction: (state, action: PayloadAction<string>) => {
      state.follow_up_actions = [state.follow_up_actions, action.payload].filter(Boolean).join('\n');
    },
  },
});

export const { resetDraft, setDraft, updateDraftField, applyDraftPatch, addFollowupAction } =
  interactionDraftSlice.actions;
export default interactionDraftSlice.reducer;
