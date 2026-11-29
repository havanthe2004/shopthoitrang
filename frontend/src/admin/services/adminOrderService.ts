import adminApi from "./adminApi";

export const adminOrderService = {
    getAll: (params: { page: number, limit: number, status?: string, search?: string }) => {
        return adminApi.get("/admin/orders", { params });
    },

    getPendingCount: () => {
        return adminApi.get("/admin/orders/pending-count");
    },
    

    updateStatus: (id: number, newStatus: string, cancelReason?: string) => {
        return adminApi.patch(`/admin/orders/status/${id}`, { newStatus, cancelReason });
    },

    updatePayment: (id: number, newPaymentStatus: string) => {
        return adminApi.patch(`/admin/orders/payment/${id}`, { newPaymentStatus });
    }
};