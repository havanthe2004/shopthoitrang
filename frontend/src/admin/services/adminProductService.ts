import adminApi from "./adminApi";

export const productService = {
  getProducts: (page: number, limit: number, search: string, categoryId?: string,isActive: boolean = true) => {
    return adminApi.get('/admin/products', {
      params: { page, limit, search, categoryId,isActive }
    });
  },

  getDetail: (id: string | number) => {
    return adminApi.get(`/admin/products/${id}`);
  },

  createProduct: (formData: FormData) => {
    return adminApi.post('/admin/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },

  updateFullProduct: (id: string | number, formData: FormData) => {
    return adminApi.put(`/admin/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },

  toggleProduct: (productId: number) => {
    return adminApi.patch(`/admin/products/toggle/${productId}`);
  },

  toggleVariant: (variantId: number) => {
    return adminApi.patch(`/admin/products/toggle-variant/${variantId}`);
  },

  restoreVariant: (variantId: number) => {
    return adminApi.patch(`/admin/products/restore-variant/${variantId}`);
  }
};