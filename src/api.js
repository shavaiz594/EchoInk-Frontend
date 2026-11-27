
import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const jwt = localStorage.getItem('jwt');

    if (jwt) {
      config.headers.Authorization = `Bearer ${jwt}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
// Handle API response errors globally
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const status = error.response?.status;

    if (status === 403) {
      window.dispatchEvent(new Event('session:expired'));
    }

    return Promise.reject(error);
  }
);

// Authentication endpoints
export const authEndpoints = {
  signup: (payload) => api.post('/signup', payload),
  login: (payload) => api.post('/login', payload),
};

// Other backend endpoints
export const endpoints = {
  journals: {
    list: () => api.get('REPLACE_WITH_JOURNALS_LIST_ENDPOINT'),

    create: (payload) =>
      api.post('REPLACE_WITH_JOURNALS_CREATE_ENDPOINT', payload),

    update: (id, payload) =>
      api.put(`REPLACE_WITH_JOURNAL_UPDATE_ENDPOINT/${id}`, payload),

    remove: (id) =>
      api.delete(`REPLACE_WITH_JOURNAL_DELETE_ENDPOINT/${id}`),
  },

  moodAnalytics: () =>
    api.get('REPLACE_WITH_MOOD_ANALYTICS_ENDPOINT'),

  keeperChat: (payload) =>
    api.post('REPLACE_WITH_KEEPER_CHAT_ENDPOINT', payload),
};
