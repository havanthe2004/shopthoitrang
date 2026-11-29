import adminApi from './adminApi';

export const adminAuthService = {
    adminLoginAPI: async (credentials: any) => {
        const response = await adminApi.post('/admin/auth/login', credentials);
        return response.data;
    },
    
    adminLogoutAPI: async (refreshToken: string) => {
        const response = await adminApi.post('/admin/auth/logout', { refreshToken });
        return response.data;
    }
};