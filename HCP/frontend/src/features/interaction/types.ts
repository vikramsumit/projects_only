export type InteractionType = 'Meeting' | 'Call' | 'Email' | 'Conference' | 'Other';
export type Sentiment = 'positive' | 'neutral' | 'negative';

export interface Hcp {
  id: number;
  name: string;
  specialty?: string;
  affiliation?: string;
  last_interaction_at?: string;
}

export interface MaterialSelection {
  id?: number;
  title: string;
  type: string;
  product?: string;
}

export interface SampleSelection {
  id?: number;
  name: string;
  product?: string;
  quantity: string;
}

export interface InteractionDraft {
  id?: number;
  hcp_id?: number | null;
  hcp_name: string;
  interaction_type: InteractionType;
  date: string;
  time: string;
  attendees: string[];
  topics_discussed: string;
  materials_shared: MaterialSelection[];
  samples_distributed: SampleSelection[];
  sentiment: Sentiment;
  outcomes: string;
  follow_up_actions: string;
  ai_suggested_followups: string[];
}

export interface InteractionRecord extends InteractionDraft {
  id: number;
  created_via: 'form' | 'chat';
  created_at: string;
  updated_at: string;
}

export interface PatchOperation {
  field: keyof InteractionDraft | string;
  value: unknown;
}

export interface CatalogItem {
  id: number;
  title: string;
  name?: string;
  type: string;
  product?: string;
  description?: string;
  kind: 'material' | 'sample';
}
