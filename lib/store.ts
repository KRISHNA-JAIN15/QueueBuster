import { create } from 'zustand';
import { Token, QueueState } from '@/types';

interface QueueStore extends QueueState {
  // Actions
  addToken: (token: Token) => void;
  removeToken: (tokenId: string) => void;
  updateToken: (tokenId: string, updates: Partial<Token>) => void;
  setCurrentServing: (tokenNumber: number | null) => void;
  nextCustomer: () => Token | null;
  markNoShow: (tokenId: string) => void;
  completeCurrentCustomer: () => void;
  setQueueOpen: (isOpen: boolean) => void;
  updateServiceTime: (time: number) => void;
  resetQueue: () => void;
  setTokens: (tokens: Token[]) => void;
  calculateEstimatedWaitTime: (position: number) => number;
}

const initialState: QueueState = {
  currentServing: null,
  tokens: [],
  isQueueOpen: true,
  averageServiceTime: 5, // Default 5 minutes
  lastServiceTimes: [],
};

export const useQueueStore = create<QueueStore>((set, get) => ({
  ...initialState,

  addToken: (token: Token) => {
    set((state) => ({
      tokens: [...state.tokens, token],
    }));
  },

  removeToken: (tokenId: string) => {
    set((state) => ({
      tokens: state.tokens.filter((t) => t.id !== tokenId),
    }));
  },

  updateToken: (tokenId: string, updates: Partial<Token>) => {
    set((state) => ({
      tokens: state.tokens.map((t) =>
        t.id === tokenId ? { ...t, ...updates } : t
      ),
    }));
  },

  setCurrentServing: (tokenNumber: number | null) => {
    set({ currentServing: tokenNumber });
  },

  nextCustomer: () => {
    const state = get();
    const waitingTokens = state.tokens.filter((t) => t.status === 'waiting');
    
    if (waitingTokens.length === 0) {
      return null;
    }

    // Sort by token number and get the first one
    const nextToken = waitingTokens.sort((a, b) => a.number - b.number)[0];
    
    // If there's a currently serving customer, complete them first
    if (state.currentServing !== null) {
      const currentToken = state.tokens.find(t => t.number === state.currentServing);
      if (currentToken && currentToken.status === 'serving') {
        const servedAt = currentToken.servedAt ? new Date(currentToken.servedAt) : new Date();
        const serviceTime = (Date.now() - servedAt.getTime()) / 60000; // Convert to minutes
        get().updateServiceTime(serviceTime);
        get().updateToken(currentToken.id, { 
          status: 'completed', 
          completedAt: new Date() 
        });
      }
    }

    // Update the next token to serving
    set((state) => ({
      currentServing: nextToken.number,
      tokens: state.tokens.map((t) =>
        t.id === nextToken.id
          ? { ...t, status: 'serving' as const, servedAt: new Date() }
          : t
      ),
    }));

    return nextToken;
  },

  markNoShow: (tokenId: string) => {
    const state = get();
    const token = state.tokens.find(t => t.id === tokenId);
    
    if (token) {
      set((state) => ({
        tokens: state.tokens.map((t) =>
          t.id === tokenId ? { ...t, status: 'no-show' as const } : t
        ),
        currentServing: token.number === state.currentServing ? null : state.currentServing,
      }));
    }
  },

  completeCurrentCustomer: () => {
    const state = get();
    if (state.currentServing === null) return;

    const currentToken = state.tokens.find(t => t.number === state.currentServing);
    if (currentToken && currentToken.status === 'serving') {
      const servedAt = currentToken.servedAt ? new Date(currentToken.servedAt) : new Date();
      const serviceTime = (Date.now() - servedAt.getTime()) / 60000;
      get().updateServiceTime(serviceTime);
      
      set((state) => ({
        tokens: state.tokens.map((t) =>
          t.number === state.currentServing
            ? { ...t, status: 'completed' as const, completedAt: new Date() }
            : t
        ),
        currentServing: null,
      }));
    }
  },

  setQueueOpen: (isOpen: boolean) => {
    set({ isQueueOpen: isOpen });
  },

  updateServiceTime: (time: number) => {
    set((state) => {
      const newTimes = [...state.lastServiceTimes, time].slice(-3); // Keep only last 3
      const average = newTimes.reduce((a, b) => a + b, 0) / newTimes.length;
      return {
        lastServiceTimes: newTimes,
        averageServiceTime: Math.round(average * 10) / 10, // Round to 1 decimal
      };
    });
  },

  resetQueue: () => {
    set({
      ...initialState,
      tokens: [],
      currentServing: null,
    });
  },

  setTokens: (tokens: Token[]) => {
    set({ tokens });
  },

  calculateEstimatedWaitTime: (position: number) => {
    const state = get();
    return Math.round(position * state.averageServiceTime);
  },
}));
