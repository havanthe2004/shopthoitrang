import adminApi from "./adminApi";

export const adminUserService = {
    getAll: (params: { page: number, limit: number, status?: string, search?: string }) => {
        return adminApi.get("/admin/users", { params });
    },
    getDetail: (id: number) => {
        return adminApi.get(`/admin/users/${id}`);
    },
    toggleStatus: (id: number, isActive: boolean) => {
        return adminApi.patch(`/admin/users/toggle-status/${id}`, { isActive });
    }
};