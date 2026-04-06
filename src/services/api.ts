import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' },
});

// Attach JWT to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('authToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Handle token expiration globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('authToken');
            localStorage.removeItem('userData');
        }
        return Promise.reject(error);
    }
);

// ─── AUTH ────────────────────────────────────────────
export const authAPI = {
    register:       (data: any)                          => api.post('/auth/register', data),
    login:          (data: any)                          => api.post('/auth/login', data),
    forgotPassword: (email: string)                      => api.post('/auth/forgot-password', { email }),
    resetPassword:  (token: string, password: string)    => api.post('/auth/reset-password', { token, password }),
    verifyEmail:    (token: string)                      => api.post('/auth/verify-email', { token }),
    getMe:          ()                                   => api.get('/auth/me'),
};

// ─── USERS ───────────────────────────────────────────
export const userAPI = {
    getProfile:    ()          => api.get('/users/me'),
    updateProfile: (data: any) => api.patch('/users/me', data),
    deleteAccount: ()          => api.delete('/users/me'),
};

// ─── QUESTS ──────────────────────────────────────────
export const questAPI = {
    getQuests:     ()         => api.get('/quests'),
    completeQuest: (id: string) => api.post(`/quests/${id}/complete`),
    getHistory:    ()         => api.get('/quests/history'),
};

// ─── DUNGEONS ────────────────────────────────────────
export const dungeonAPI = {
    getDungeons:   ()                                   => api.get('/dungeons'),
    getDungeon:    (id: string)                         => api.get(`/dungeons/${id}`),
    clearDungeon:  (id: string, timeSpentMinutes?: number) =>
        api.post(`/dungeons/${id}/clear`, { timeSpentMinutes }),
    clearCustomDungeon: (data: { name: string, xpReward: number, stats: any[] }) =>
        api.post('/dungeons/custom/clear', data),
};

// ─── PLANS ──────────────────────────────────────────
export const planAPI = {
    getMasterPlan: () => api.get('/plans/master'),
    clonePlan: (planId: string) => api.post(`/plans/${planId}/clone`),
    updateProgress: (planId: string, dayNumber: number) => api.post(`/plans/${planId}/progress`, { dayNumber })
};

export default api;
