import axios, { AxiosInstance } from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Config } from '../constants/Config';
import { AnalysisResult, ChatMessage, Guide, DailyTask, HeightPrediction, User } from '../types';

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: Config.API_URL,
      timeout: 30000,
      headers: { 'Content-Type': 'application/json' },
    });

    this.client.interceptors.request.use(async (config) => {
      const token = await SecureStore.getItemAsync('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    this.client.interceptors.response.use(
      (res) => res,
      async (err) => {
        if (err.response?.status === 401) {
          await SecureStore.deleteItemAsync('auth_token');
        }
        return Promise.reject(err);
      }
    );
  }

  // Auth
  async register(email: string, password: string, name: string): Promise<{ user: User; token: string }> {
    const res = await this.client.post('/auth/register', { email, password, name });
    await SecureStore.setItemAsync('auth_token', res.data.token);
    return res.data;
  }

  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    const res = await this.client.post('/auth/login', { email, password });
    await SecureStore.setItemAsync('auth_token', res.data.token);
    return res.data;
  }

  async logout() {
    await SecureStore.deleteItemAsync('auth_token');
    await this.client.post('/auth/logout');
  }

  async getMe(): Promise<User> {
    const res = await this.client.get('/auth/me');
    return res.data;
  }

  // Analysis
  async analyzeAppearance(photoBase64: string, testAnswers: number[]): Promise<AnalysisResult> {
    const res = await this.client.post('/analysis/analyze', {
      photo: photoBase64,
      answers: testAnswers,
    });
    return res.data;
  }

  async getAnalysisResult(): Promise<AnalysisResult | null> {
    const res = await this.client.get('/analysis/result');
    return res.data;
  }

  // Height prediction
  async predictHeight(answers: number[]): Promise<HeightPrediction> {
    const res = await this.client.post('/analysis/height', { answers });
    return res.data;
  }

  // AI Coach
  async sendChatMessage(
    message: string,
    history: ChatMessage[]
  ): Promise<{ message: ChatMessage }> {
    const res = await this.client.post('/coach/chat', { message, history });
    return res.data;
  }

  async getDailyTip(): Promise<string> {
    const res = await this.client.get('/coach/daily-tip');
    return res.data.tip;
  }

  // Guides
  async getGuides(category?: string): Promise<Guide[]> {
    const params = category ? { category } : {};
    const res = await this.client.get('/guides', { params });
    return res.data;
  }

  async getGuide(id: string): Promise<Guide> {
    const res = await this.client.get(`/guides/${id}`);
    return res.data;
  }

  // Daily Tasks
  async getDailyTasks(): Promise<DailyTask[]> {
    const res = await this.client.get('/tasks/daily');
    return res.data;
  }

  async completeTask(taskId: string): Promise<void> {
    await this.client.post(`/tasks/${taskId}/complete`);
  }

  // Invites
  async getInviteCode(): Promise<string> {
    const res = await this.client.get('/invites/code');
    return res.data.code;
  }

  async verifyInvite(code: string): Promise<{ success: boolean }> {
    const res = await this.client.post('/invites/verify', { code });
    return res.data;
  }

  // Subscriptions
  async verifySubscription(
    platform: 'ios' | 'android',
    receipt: string
  ): Promise<{ tier: 'pro'; expiresAt: string }> {
    const res = await this.client.post('/subscriptions/verify', { platform, receipt });
    return res.data;
  }

  async applyPromoCode(code: string): Promise<{ discount: number; type: string }> {
    const res = await this.client.post('/subscriptions/promo', { code });
    return res.data;
  }

  // Notifications
  async registerPushToken(token: string, platform: string): Promise<void> {
    await this.client.post('/notifications/register', { token, platform });
  }

  // Photo upload
  async uploadPhoto(photoBase64: string): Promise<{ url: string }> {
    const res = await this.client.post('/users/photo', { photo: photoBase64 });
    return res.data;
  }

  // User update
  async updateProfile(data: Partial<User>): Promise<User> {
    const res = await this.client.patch('/users/profile', data);
    return res.data;
  }
}

export const api = new ApiService();
