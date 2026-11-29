import api from './api';

export const orderService = {
    createOrder: async (orderData: any) => {
        const response = await api.post('/orders', orderData);
        return response.data;
    },


    getMyOrders: async (status: string = 'all', page: number = 1,limit:number=10) => {
        const response = await api.get(`/orders/my-orders?status=${status}&page=${page}&limit=${limit}`);
        return response.data; 
    },

    getOrderDetail: async (orderId: number) => {
        const response = await api.get(`/orders/${orderId}`);
        return response.data;
    },

    cancelOrder: async (orderId: number) => {
        const response = await api.patch(`/orders/${orderId}/cancel`);
        return response.data;
    },
    returnOrder: async (orderId: number) => {
        const response = await api.patch(`/orders/${orderId}/return`);
        return response.data;
    }
};
