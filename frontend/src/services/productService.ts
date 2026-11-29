import api from './api';
export interface ProductImage {
    productImageId: number;
    url: string;
}

export interface ProductColor {
    productColorId: number;
    color: string;
    images: ProductImage[];
}

export interface ProductVariant {
    productVariantId: number;
    size: string;
    price: string;
    costPrice?: number | string;
    stock: number;
    color: {
        color: string;
    };
}

export interface Brand {
    brandId: number;
    name: string;
    slug: string;
    description?: string;
    isActive?: boolean;
}

export interface Fit {
    fitId: number;
    name: string;
    slug: string;
    description?: string;
    isActive?: boolean;
}

export interface Product {
    productId: number;
    name: string;
    slug: string;
    brand?: Brand | null;
    fit?: Fit | null;
    material?: string;
    gender?: 'men' | 'women' | 'unisex';
    description: string;

    category?: {
        categoryId: number;
        name: string;
        slug: string;
    };
    variants: ProductVariant[];
    colors: ProductColor[];
}

export interface Pagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface ProductListResponse {
    data: Product[];
    pagination: Pagination;
}

export interface ProductQueryParams {
    category?: string;
    sort?: 'price-asc' | 'price-desc';
    minPrice?: number | string;
    maxPrice?: number | string;
    keyword?: string;
    brand?: string;
    material?: string;
    fit?: string;
    gender?: string;
    page?: number;
    limit?: number;
}
export interface SearchResponse {
    success: boolean;
    data: Product[];
}


export const getProductsAPI = async (
    params: ProductQueryParams = {}
): Promise<ProductListResponse> => {
    const response = await api.get('/products', { params });
    return response.data;
};

export const searchAPI = async (searchKeyword: string): Promise<SearchResponse> => {
    const response = await api.get(`/products/search?keyword=${searchKeyword}&limit=6`);
    return response.data;
};

export const getProductBySlug = async (
    slug: string
): Promise<Product> => {
    const response = await api.get(`/products/${slug}`);
    return response.data;
};

export const getBestSellersAPI = async() =>{
    const response = await api.get(`/products/best-sellers`);
    return response.data;
}

export const getBrandsAPI = async (): Promise<Brand[]> => {
    const response = await api.get('/brands');
    return response.data;
};

export const getFitsAPI = async (): Promise<Fit[]> => {
    const response = await api.get('/fits');
    return response.data;
};
