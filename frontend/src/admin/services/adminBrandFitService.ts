import adminApi from './adminApi';

export interface BrandItem {
    brandId: number;
    name: string;
    slug: string;
    isActive: boolean;
}

export interface FitItem {
    fitId: number;
    name: string;
    slug: string;
    isActive: boolean;
}

export const adminBrandService = {
    getAll: () => adminApi.get<BrandItem[]>('/admin/brands'),
    create: (data: { name: string; slug: string }) =>
        adminApi.post<BrandItem>('/admin/brands', data),
    update: (id: number, data: { name?: string; slug?: string }) =>
        adminApi.put<BrandItem>(`/admin/brands/${id}`, data),
    toggle: (id: number) =>
        adminApi.patch<{ message: string; brand: BrandItem }>(`/admin/brands/${id}/toggle`),
};

export const adminFitService = {
    getAll: () => adminApi.get<FitItem[]>('/admin/fits'),
    create: (data: { name: string; slug: string }) =>
        adminApi.post<FitItem>('/admin/fits', data),
    update: (id: number, data: { name?: string; slug?: string }) =>
        adminApi.put<FitItem>(`/admin/fits/${id}`, data),
    toggle: (id: number) =>
        adminApi.patch<{ message: string; fit: FitItem }>(`/admin/fits/${id}/toggle`),
};

