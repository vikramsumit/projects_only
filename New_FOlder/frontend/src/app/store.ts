import { configureStore } from '@reduxjs/toolkit';
import interactionDraftReducer from '../features/interaction/interactionDraftSlice';
import { crmApi } from '../services/crmApi';

export const store = configureStore({
  reducer: {
    interactionDraft: interactionDraftReducer,
    [crmApi.reducerPath]: crmApi.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(crmApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
