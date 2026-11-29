import adminApi from './adminApi';

export const adminDashboardService = {
    getDashboardData: async (filters: any) => {
        const response = await adminApi.get('/admin/dashboard', { params: filters });
        return response.data;
    }
};