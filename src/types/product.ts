export interface Product {
  id: number;
  name: string;
  price: string;
  image: string;
  gallery: string[];
  description?: string;
  category?: string;
  fit?: string;
  sizes?: string[];
  isActive: boolean;
  createdAt: string;
  material?: string;
  weight?: string;
  stock?: string;
  preOrderClose?: string;
  isPreOrder: boolean;
  isFeatured: number;
}

export interface ProductFormData {
  name: string;
  price: string;
  image: string;
  gallery: string[];
  description: string;
  category: string;
  fit: string;
  sizes: string[];
  isActive: boolean;
  material: string;
  weight: string;
  stock: string;
  preOrderClose: string;
  isPreOrder: boolean;
  isFeatured: number;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}