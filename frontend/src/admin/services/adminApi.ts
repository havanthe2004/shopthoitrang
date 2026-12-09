import axios from 'axios';

declare module 'axios' {
  export interface AxiosRequestConfig {
    _retry?: boolean;
  }
}
const API_URL = `${import.meta.env.VITE_API_BASE_URL}/api`;
const adminApi = axios.create({
  baseURL: API_URL,
});

adminApi.interceptors.request.use((config) => {
  const adminAccessToken = localStorage.getItem('adminAccessToken');
  if (adminAccessToken) {
    config.headers.Authorization = `Bearer ${adminAccessToken}`;
  }
  return config;
});

adminApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      originalRequest.url === "/admin/auth/login" ||
      originalRequest.url === "/admin/auth/refresh-token"
    ) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('adminRefreshToken');

        if (!refreshToken) {
          throw new Error("Không tìm thấy Refresh Token");
        }

        const res = await axios.post(`${API_URL}/admin/auth/refresh-token`, {
          refreshToken: refreshToken
        });

        const { accessToken } = res.data;

        localStorage.setItem('adminAccessToken', accessToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return adminApi(originalRequest);

      } catch (refreshError) {
        console.error("Refresh token expired or invalid:", refreshError);

        localStorage.removeItem('adminAccessToken');
        localStorage.removeItem('adminRefreshToken');
        localStorage.removeItem('adminInfo');

        window.location.href = '/admin/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default adminApi;