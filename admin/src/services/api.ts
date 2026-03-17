import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const ADMIN_KEY = import.meta.env.VITE_ADMIN_KEY || '';

const client = axios.create({
  baseURL: API_URL,
  headers: { 'x-admin-key': ADMIN_KEY },
});

export const adminApi = {
  getStats: () => client.get('/admin/stats').then((r) => r.data),
  getUsers: (params?: any) => client.get('/admin/users', { params }).then((r) => r.data),
  updateUserTier: (id: string, tier: string) => client.patch(`/admin/users/${id}/tier`, { tier }).then((r) => r.data),

  getGuides: () => client.get('/admin/guides').then((r) => r.data),
  createGuide: (data: any) => client.post('/admin/guides', data).then((r) => r.data),
  updateGuide: (id: string, data: any) => client.patch(`/admin/guides/${id}`, data).then((r) => r.data),
  deleteGuide: (id: string) => client.delete(`/admin/guides/${id}`).then((r) => r.data),

  getTasks: () => client.get('/admin/tasks').then((r) => r.data),
  createTask: (data: any) => client.post('/admin/tasks', data).then((r) => r.data),
  updateTask: (id: string, data: any) => client.patch(`/admin/tasks/${id}`, data).then((r) => r.data),

  getPromos: () => client.get('/admin/promos').then((r) => r.data),
  createPromo: (data: any) => client.post('/admin/promos', data).then((r) => r.data),
  updatePromo: (id: string, data: any) => client.patch(`/admin/promos/${id}`, data).then((r) => r.data),

  getSubscriptions: () => client.get('/admin/subscriptions').then((r) => r.data),
  sendNotification: (data: any) => client.post('/admin/notifications/send', data).then((r) => r.data),
};
