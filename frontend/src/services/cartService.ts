import api from './api';

export const cartService = {
    addToCart: async (productVariantId: number, quantity: number) => {
        const response = await api.post('/cart/add', { productVariantId, quantity });
        return response.data;
    },

    getCart: async (page = 1, limit = 10) => {
        const response = await api.get(`/cart?page=${page}&limit=${limit}`);
        return response.data;
    },
    updateQuantity: async (productVariantId: number, quantity: number) => {
        const response = await api.put(`/cart/update/${productVariantId}`, { quantity });
        return response.data;
    },

    removeFromCart: async (productVariantId: number) => {
        const response = await api.delete(`/cart/delete/${productVariantId}`);
        return response.data;
    }
};