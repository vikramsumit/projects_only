import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { CatalogItem, Hcp, InteractionDraft, InteractionRecord, PatchOperation } from '../features/interaction/types';

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';

export const crmApi = createApi({
  reducerPath: 'crmApi',
  baseQuery: fetchBaseQuery({ baseUrl }),
  tagTypes: ['Interaction'],
  endpoints: (builder) => ({
    searchHcps: builder.query<Hcp[], string>({
      query: (q) => `/api/hcps?q=${encodeURIComponent(q)}`,
    }),
    searchCatalog: builder.query<CatalogItem[], { q: string; type: 'material' | 'sample' }>({
      query: ({ q, type }) => (type === 'sample' ? `/api/samples?q=${encodeURIComponent(q)}` : `/api/materials?q=${encodeURIComponent(q)}&type=material`),
    }),
    listInteractions: builder.query<InteractionRecord[], void>({
      query: () => '/api/interactions',
      providesTags: ['Interaction'],
    }),
    getInteraction: builder.query<InteractionRecord, number>({
      query: (id) => `/api/interactions/${id}`,
      providesTags: ['Interaction'],
    }),
    createInteraction: builder.mutation<InteractionRecord, InteractionDraft>({
      query: (body) => ({ url: '/api/interactions', method: 'POST', body: { ...body, created_via: 'form' } }),
      invalidatesTags: ['Interaction'],
    }),
    updateInteraction: builder.mutation<InteractionRecord, { id: number; draft: InteractionDraft }>({
      query: ({ id, draft }) => ({ url: `/api/interactions/${id}`, method: 'PUT', body: draft }),
      invalidatesTags: ['Interaction'],
    }),
    summarizeVoice: builder.mutation<{ summary: string }, { transcript: string; consent: boolean }>({
      query: (body) => ({ url: '/api/voice-note/summarize', method: 'POST', body }),
    }),
    suggestFollowups: builder.mutation<{ suggestions: string[] }, { interactionId?: number; draft: InteractionDraft }>({
      query: ({ interactionId, draft }) => ({
        url: `/api/interactions/${interactionId ?? 0}/suggest-followups`,
        method: 'POST',
        body: { draft, interaction_id: interactionId ?? null },
      }),
    }),
    sendAgentMessage: builder.mutation<
      { reply: string; updated_draft_patch: PatchOperation[]; tool_calls: string[] },
      { session_id: string; message: string; draft: InteractionDraft; interaction_id?: number }
    >({
      query: (body) => ({ url: '/api/agent/message', method: 'POST', body }),
      invalidatesTags: ['Interaction'],
    }),
  }),
});

export const {
  useSearchHcpsQuery,
  useSearchCatalogQuery,
  useListInteractionsQuery,
  useGetInteractionQuery,
  useCreateInteractionMutation,
  useUpdateInteractionMutation,
  useSummarizeVoiceMutation,
  useSuggestFollowupsMutation,
  useSendAgentMessageMutation,
} = crmApi;
