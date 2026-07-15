import { z } from 'zod';

export const interactionSchema = z.object({
  hcp_name: z.string().min(1, 'HCP name is required'),
  interaction_type: z.enum(['Meeting', 'Call', 'Email', 'Conference', 'Other']),
  date: z.string().min(1, 'Date is required'),
  time: z.string().min(1, 'Time is required'),
  attendees: z.array(z.string()),
  topics_discussed: z.string().min(1, 'Topics discussed are required'),
  sentiment: z.enum(['positive', 'neutral', 'negative']),
  outcomes: z.string().optional(),
  follow_up_actions: z.string().optional(),
});
