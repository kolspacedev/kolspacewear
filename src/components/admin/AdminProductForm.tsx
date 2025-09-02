import React, { useState, useEffect } from 'react';
import { Product, ProductFormData } from '@/types/product';
import { Input } from "@/components/ui/input";
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/Modal';
import { ImageUpload } from './ImageUpload';

interface ProductFormProps {
  product?: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: ProductFormData) => Promise<void>;
  loading?: boolean;
}

const sizeOptions = ["XS", "S", "M", "L", "XL", "XXL", "28", "30", "32", "34", "36", "38"];

export const ProductForm: React.FC<ProductFormProps> = ({
  product,
  isOpen,
  onClose,
  onSave,
  loading = false
}) => {
  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    price: '',
    image: '',
    gallery: [],
    description: '',
    category: '',
    fit: '',
    sizes: [],
    isActive: true,
    material: '',
    weight: '',
    stock: '',
    preOrderClose: '',
    isPreOrder: false,
    isFeatured: 1
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || '',
        price: product.price || '',
        image: product.image || '',
        gallery: product.gallery || [],
        description: product.description || '',
        category: product.category || '',
        fit: product.fit || '',
        sizes: product.sizes || [],
        isActive: product.isActive,
        material: product.material || '',
        weight: product.weight || '',
        stock: product.stock || '',
        preOrderClose: product.preOrderClose || '',
        isPreOrder: product.isPreOrder,
        isFeatured: product.isFeatured
      });
    } else {
      setFormData({
        name: '',
        price: '',
        image: '',
        gallery: [],
        description: '',
        category: '',
        fit: '',
        sizes: [],
        isActive: true,
        material: '',
        weight: '',
        stock: '',
        preOrderClose: '',
        isPreOrder: false,
        isFeatured: 1
      });
    }
    setErrors({});
  }, [product, isOpen]);

  const handleChange = (field: keyof ProductFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleSizeToggle = (size: string) => {
    setFormData(prev => ({
      ...prev,
      sizes: prev.sizes.includes(size) 
        ? prev.sizes.filter(s => s !== size)
        : [...prev.sizes, size]
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.price.trim()) newErrors.price = 'Price is required';
    if (!formData.image.trim()) newErrors.image = 'Image is required';
    if (formData.gallery.length === 0) newErrors.gallery = 'Gallery is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (validateForm()) {
      await onSave(formData);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={product ? 'Edit Product' : 'Add New Product'}
      maxWidth="4xl"
    >
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <Input
              label="Product Name"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              error={errors.name as string}
              required
              placeholder="Enter product name"
            />

            <Input
              label="Price"
              type="number"
              step="0.01"
              value={formData.price}
              onChange={(e) => handleChange('price', e.target.value)}
              error={errors.price as string}
              required
              placeholder="0.00"
            />

            <Input
              label="Category"
              value={formData.category}
              onChange={(e) => handleChange('category', e.target.value)}
              placeholder="Enter category"
            />

            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">
                Fit
              </label>
              <select
                value={formData.fit}
                onChange={(e) => handleChange('fit', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select fit</option>
                <option value="Slim">Slim</option>
                <option value="Regular">Regular</option>
                <option value="Loose">Loose</option>
                <option value="Oversized">Oversized</option>
              </select>
            </div>

            <Input
              label="Material"
              value={formData.material}
              onChange={(e) => handleChange('material', e.target.value)}
              placeholder="Enter material"
            />

            <Input
              label="Weight (grams)"
              type="number"
              value={formData.weight}
              onChange={(e) => handleChange('weight', e.target.value)}
              placeholder="Enter weight"
            />
          </div>

          {/* Images and Additional Info */}
          <div className="space-y-4">
            <ImageUpload
              images={formData.image ? [formData.image] : []}
              onImagesChange={(images) => handleChange('image', images[0] || '')}
              label="Main Image"
              error={errors.image as string}
            />

            <ImageUpload
              images={formData.gallery}
              onImagesChange={(images) => handleChange('gallery', images)}
              multiple
              label="Gallery Images"
              error={errors.gallery}
            />

            <Input
              label="Stock Quantity"
              type="number"
              value={formData.stock}
              onChange={(e) => handleChange('stock', e.target.value)}
              placeholder="Enter stock quantity"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent h-24"
            placeholder="Enter product description"
          />
        </div>

        {/* Sizes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Available Sizes
          </label>
          <div className="grid grid-cols-6 gap-2">
            {sizeOptions.map(size => (
              <label key={size} className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.sizes.includes(size)}
                  onChange={() => handleSizeToggle(size)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm">{size}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Pre-order Settings */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isPreOrder}
                onChange={(e) => handleChange('isPreOrder', e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">Pre-order Item</span>
            </label>
          </div>

          {formData.isPreOrder && (
            <div>
              <Input
                label="Pre-order Close Date"
                type="datetime-local"
                value={
                  formData.preOrderClose
                    ? new Date(formData.preOrderClose).toISOString().slice(0, 16) // keep yyyy-MM-ddTHH:mm
                    : ""
                }
                onChange={(e) => handleChange('preOrderClose', e.target.value)}
              />
            </div>
          )}
        </div>

        {/* Status Settings */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => handleChange('isActive', e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">Active Product</span>
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Featured Status
            </label>
            <select
              value={formData.isFeatured}
              onChange={(e) => handleChange('isFeatured', parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value={0}>Not Featured</option>
              <option value={1}>Featured</option>
            </select>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-4 pt-6 border-t">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            loading={loading}
            disabled={loading}
          >
            {product ? 'Update Product' : 'Add Product'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};