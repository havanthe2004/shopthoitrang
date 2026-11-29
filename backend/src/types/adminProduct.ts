export interface CreateProductDTO {
  name: string;
  slug: string;
  description: string;
  categoryId: number;
  colors: {
    colorName: string;
    hexCode?: string;
    variants: {
      size: string;
      price: number;
      stock: number;
    }[];
    images: {
      url: string;
    }[];
  }[];
}

export interface AdminUpdateProductDTO {
  name: string;
  slug: string;
  description: string;
  categoryId: number;
  isActive: boolean;
  colors: {
    productColorId?: number; 
    colorName: string;
    hexCode?: string;
    variants: {
      productVariantId?: number;
      size: string;
      price: number;
      stock: number;
    }[];
    images: {
      productImageId?: number;
      url: string;
    }[];
  }[];
}

export interface ProductQueryDTO {
  page?: string;
  limit?: string;
  search?: string;
  categoryId?: string;
  isActive?: string; 
}