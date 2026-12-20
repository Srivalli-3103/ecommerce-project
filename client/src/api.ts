import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

// Attach the JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(
  (res)=> res,
  (error)=> {
    const url: string = error.config?.url || '';
    const isAuthCall = url.includes('/auth/login') || url.includes('/auth/register');
    const hadToken = !!localStorage.getItem('token');
    if(error.response?.status === 401 && !isAuthCall && hadToken){
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if(window.location.pathname !== "/login"){
        window.location.href= "/login";
      };
    }
    return Promise.reject(error);
  }
)
export const errMsg = (e: unknown): string =>
  (axios.isAxiosError(e) ? e.response?.data?.message : undefined) || 'Something went wrong';

export default api;
