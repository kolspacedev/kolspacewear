import { useState, useEffect, useCallback } from 'react';
import { Product, ProductFormData, ApiResponse } from '@/types/product';

export const useProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch all products
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/admin/products');
      const result: ApiResponse<Product[]> = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch products');
      }
      
      setProducts(result.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, []);

  // Create product
  const createProduct = async (productData: ProductFormData): Promise<Product | null> => {
    try {
      const response = await fetch('/api/admin/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
      });

      const result: ApiResponse<Product> = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to create product');
      }

      if (result.data) {
        setProducts(prev => [result.data!, ...prev]);
        return result.data;
      }
      
      return null;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      return null;
    }
  };

  // Update product
  const updateProduct = async (id: number, productData: ProductFormData): Promise<Product | null> => {
    try {
      const response = await fetch(`/api/admin/products/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
      });

      const result: ApiResponse<Product> = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to update product');
      }

      if (result.data) {
        setProducts(prev => 
          prev.map(product => 
            product.id === id ? result.data! : product
          )
        );
        return result.data;
      }
      
      return null;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      return null;
    }
  };

  // Delete product
  const deleteProduct = async (id: number): Promise<boolean> => {
    try {
      const response = await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE',
      });

      const result: ApiResponse<Product> = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to delete product');
      }

      setProducts(prev => prev.filter(product => product.id !== id));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      return false;
    }
  };

  // Get single product
  const getProduct = async (id: number): Promise<Product | null> => {
    try {
      const response = await fetch(`/api/admin/products/${id}`);
      const result: ApiResponse<Product> = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch product');
      }
      
      return result.data || null;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      return null;
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return {
    products,
    loading,
    error,
    fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    getProduct,
  };
};