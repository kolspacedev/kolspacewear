'use client';

import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useProducts } from '@/hooks/useProducts';
import { ProductList } from '@/components/admin/AdminProductList';
import { ProductForm } from '@/components/admin/AdminProductForm';
import { Button } from '@/components/ui/button';
import { Product, ProductFormData } from '@/types/product';

export default function AdminProductsPage() {
  const {
    products,
    loading,
    error,
    createProduct,
    updateProduct,
    deleteProduct
  } = useProducts();

  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const handleAddProduct = () => {
    setEditingProduct(null);
    setShowModal(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setShowModal(true);
  };

  const handleDeleteProduct = async (id: number) => {
    const success = await deleteProduct(id);
    if (!success) {
      alert('Failed to delete product. Please try again.');
    }
  };

  const handleSaveProduct = async (productData: ProductFormData) => {
    try {
      setFormLoading(true);
      
      let success;
      if (editingProduct) {
        success = await updateProduct(editingProduct.id, productData);
      } else {
        success = await createProduct(productData);
      }
      
      if (success) {
        setShowModal(false);
        setEditingProduct(null);
      } else {
        alert('Failed to save product. Please try again.');
      }
    } catch (err) {
      alert('An error occurred while saving the product.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProduct(null);
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full mx-4">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Error Loading Products</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <Button onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Product Management</h1>
              <p className="text-sm text-gray-600 mt-1">
                Manage your product catalog
              </p>
            </div>
            <Button
              onClick={handleAddProduct}
              className="flex items-center space-x-2"
            >
              <Plus size={20} />
              <span>Add New Product</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ProductList
          products={products}
          onEdit={handleEditProduct}
          onDelete={handleDeleteProduct}
          loading={loading}
        />
      </div>

      {/* Modal */}
      <ProductForm
        product={editingProduct}
        isOpen={showModal}
        onClose={handleCloseModal}
        onSave={handleSaveProduct}
        loading={formLoading}
      />
    </div>
  );
}