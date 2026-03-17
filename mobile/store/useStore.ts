import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, AnalysisResult, ChatMessage, DailyTask, SubscriptionTier } from '../types';

interface AppState {
  // Auth
  user: User | null;
  token: string | null;
  isLoading: boolean;

  // Onboarding
  testAnswers: number[];
  photoUri: string | null;
  onboardingComplete: boolean;

  // Analysis
  analysisResult: AnalysisResult | null;

  // Chat
  chatMessages: ChatMessage[];

  // Tasks
  dailyTasks: DailyTask[];
  lastTaskReset: string | null;

  // UI
  locale: string;

  // Actions
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setLoading: (loading: boolean) => void;
  setTestAnswer: (index: number, score: number) => void;
  setPhotoUri: (uri: string | null) => void;
  setOnboardingComplete: (complete: boolean) => void;
  setAnalysisResult: (result: AnalysisResult | null) => void;
  addChatMessage: (message: ChatMessage) => void;
  clearChat: () => void;
  setDailyTasks: (tasks: DailyTask[]) => void;
  completeTask: (taskId: string) => void;
  setLocale: (locale: string) => void;
  updateUserTier: (tier: SubscriptionTier) => void;
  addPoints: (points: number) => void;
  incrementStreak: () => void;
  resetStore: () => void;
  loadPersistedState: () => Promise<void>;
}

const STORAGE_KEY = 'iqmaxx_state';

export const useStore = create<AppState>((set, get) => ({
  user: null,
  token: null,
  isLoading: false,
  testAnswers: new Array(12).fill(-1),
  photoUri: null,
  onboardingComplete: false,
  analysisResult: null,
  chatMessages: [],
  dailyTasks: [],
  lastTaskReset: null,
  locale: 'en',

  setUser: (user) => {
    set({ user });
    persistState(get());
  },

  setToken: (token) => {
    set({ token });
    persistState(get());
  },

  setLoading: (isLoading) => set({ isLoading }),

  setTestAnswer: (index, score) => {
    const answers = [...get().testAnswers];
    answers[index] = score;
    set({ testAnswers: answers });
  },

  setPhotoUri: (photoUri) => set({ photoUri }),

  setOnboardingComplete: (onboardingComplete) => {
    set({ onboardingComplete });
    persistState(get());
  },

  setAnalysisResult: (analysisResult) => {
    set({ analysisResult });
    persistState(get());
  },

  addChatMessage: (message) => {
    const messages = [...get().chatMessages, message];
    set({ chatMessages: messages });
    persistState(get());
  },

  clearChat: () => set({ chatMessages: [] }),

  setDailyTasks: (dailyTasks) => {
    set({ dailyTasks, lastTaskReset: new Date().toDateString() });
    persistState(get());
  },

  completeTask: (taskId) => {
    const tasks = get().dailyTasks.map((t) =>
      t.id === taskId ? { ...t, completed: true } : t
    );
    const task = tasks.find((t) => t.id === taskId);
    set({ dailyTasks: tasks });
    if (task) {
      get().addPoints(task.points);
    }
    persistState(get());
  },

  setLocale: (locale) => {
    set({ locale });
    persistState(get());
  },

  updateUserTier: (tier) => {
    const user = get().user;
    if (user) {
      const updated = { ...user, tier };
      set({ user: updated });
      persistState(get());
    }
  },

  addPoints: (points) => {
    const user = get().user;
    if (user) {
      const updated = { ...user, points: user.points + points };
      set({ user: updated });
      persistState(get());
    }
  },

  incrementStreak: () => {
    const user = get().user;
    if (user) {
      const updated = {
        ...user,
        streak: user.streak + 1,
        lastActive: new Date().toISOString(),
      };
      set({ user: updated });
      persistState(get());
    }
  },

  resetStore: () => {
    set({
      user: null,
      token: null,
      testAnswers: new Array(12).fill(-1),
      photoUri: null,
      onboardingComplete: false,
      analysisResult: null,
      chatMessages: [],
    });
    AsyncStorage.removeItem(STORAGE_KEY);
  },

  loadPersistedState: async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        set({
          user: parsed.user || null,
          token: parsed.token || null,
          onboardingComplete: parsed.onboardingComplete || false,
          analysisResult: parsed.analysisResult || null,
          chatMessages: parsed.chatMessages || [],
          locale: parsed.locale || 'en',
          dailyTasks: checkTaskReset(parsed.dailyTasks, parsed.lastTaskReset),
          lastTaskReset: parsed.lastTaskReset || null,
        });
      }
    } catch (e) {
      console.error('Failed to load state:', e);
    }
  },
}));

function checkTaskReset(tasks: DailyTask[], lastReset: string | null): DailyTask[] {
  if (!tasks) return [];
  const today = new Date().toDateString();
  if (lastReset !== today) {
    return tasks.map((t) => ({ ...t, completed: false }));
  }
  return tasks;
}

async function persistState(state: AppState) {
  try {
    const toSave = {
      user: state.user,
      token: state.token,
      onboardingComplete: state.onboardingComplete,
      analysisResult: state.analysisResult,
      chatMessages: state.chatMessages.slice(-50), // keep last 50 messages
      locale: state.locale,
      dailyTasks: state.dailyTasks,
      lastTaskReset: state.lastTaskReset,
    };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch (e) {
    console.error('Failed to persist state:', e);
  }
}
