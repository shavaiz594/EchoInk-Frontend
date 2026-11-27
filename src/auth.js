
import { api } from './api';

// Attach JWT to protected API requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;


export async function login(username, password) {
  try{const response = await api.post('/public/login', {
    username,
    password,
  });

  const jwt = response.data;

  localStorage.setItem('jwt', jwt);
  console.log('Login successful');
  return jwt;
  
}catch(error){
    console.error('Login failed:', error.response?.data);
    throw error;
}
}
export async function signup(userData) {
  try {
    const response = await api.post('/public/signup', userData);

    console.log('Signup successful');
    return response.data;

  } catch (error) {
    console.error('Signup failed:', error.response?.data);
    throw error;
  }
}


