import adminApi from './adminApi';

export const adminCategoryService = {
    getAllCategories: async (params: { page: number; limit: number; search: string; isTrash: boolean }) => {
        const response = await adminApi.get('/admin/categories', { params });
        return response.data; 
    },

    getLevel1Categories: async () => {
        const response = await adminApi.get('/admin/categories/level1');
        return response.data;
    },
    getLevel2Categories: async () => {
        const response = await adminApi.get('/admin/categories/level2');
        return response.data; 
    },

    createCategory: async (data: any) => {
        const response = await adminApi.post('/admin/categories', data);
        return response.data;
    },

    updateCategory: async (id: number, data: any) => {
        const response = await adminApi.put(`/admin/categories/${id}`, data);
        return response.data;
    },

    softDeleteCategory: async (id: number) => {
        const response = await adminApi.patch(`/admin/categories/${id}/soft-delete`);
        return response.data;
    },

    restoreCategory: async (id: number) => {
        const response = await adminApi.patch(`/admin/categories/${id}/restore`);
        return response.data;
    }
};