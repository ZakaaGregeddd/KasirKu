// Product types

export type ProductCategory = 'makanan' | 'minuman' | 'snack' | 'lainnya';

export interface Product {
  id: string;
  name: string;
  price: number;
  category: ProductCategory;
  barcode?: string;
  sku?: string;
  stock: number;
  imageUri?: string;
  description?: string;
  isAvailable: boolean;
  soldThisMonth?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductFormData {
  name: string;
  price: number;
  category: ProductCategory;
  barcode?: string;
  stock: number;
  imageUri?: string;
  description?: string;
}

export const PRODUCT_CATEGORIES: { value: ProductCategory; label: string }[] = [
  { value: 'makanan', label: 'Makanan' },
  { value: 'minuman', label: 'Minuman' },
  { value: 'snack', label: 'Snack' },
  { value: 'lainnya', label: 'Lainnya' },
];
