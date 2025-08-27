"use client";

import { useState } from "react";
import toast from "react-hot-toast";

export interface ProductFormState {
  id?: number;
  name: string;
  price: number;
  image: string;
  gallery: string[];
  description?: string;
  category?: string;
  fit?: string;
  sizes: string[];
  isActive: boolean;
  material?: string;
  weight?: number | null;
  stock?: number | null;
  isPreOrder: boolean;
  preOrderClose?: string | null;
}

interface Props {
  product?: ProductFormState; // for editing
  onSuccess: () => void;
}

const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "XXL"];

export default function AdminProductForm({ product, onSuccess }: Props) {
  const [form, setForm] = useState<ProductFormState>(
    product || {
      name: "",
      price: 0,
      image: "",
      gallery: [],
      description: "",
      category: "",
      fit: "",
      sizes: [],
      isActive: true,
      material: "",
      weight: null,
      stock: null,
      isPreOrder: false,
      preOrderClose: null,
    }
  );
  const [loading, setLoading] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    let fieldValue: any = value;
    if (type === "number") fieldValue = Number(value);
    if (type === "checkbox" && name !== "sizes")
      fieldValue = (e.target as HTMLInputElement).checked;

    setForm((prev) => ({
      ...prev,
      [name]: fieldValue,
    }));
  };

  // ✅ handle size checkbox
  const handleSizeChange = (size: string) => {
    setForm((prev) => {
      const updatedSizes = prev.sizes.includes(size)
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size];
      return { ...prev, sizes: updatedSizes };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`/api/admin/products${form.id ? `/${form.id}` : ""}`, {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form), // ✅ sizes will be array ["S","M"]
      });

      if (!res.ok) throw new Error("Failed to save product");

      toast.success(`Product ${form.id ? "updated" : "created"} successfully`);
      onSuccess();
    } catch (err: any) {
      console.error("❌ Error saving product:", err);
      toast.error(err.message || "Error saving product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-6 rounded-xl shadow-md space-y-4"
    >
      <h2 className="text-xl font-semibold">
        {form.id ? "Edit Product" : "Add Product"}
      </h2>

      <input
        name="name"
        value={form.name}
        onChange={handleChange}
        placeholder="Product Name"
        className="w-full border p-2 rounded"
        required
      />

      <input
        type="number"
        step="0.01"
        name="price"
        value={form.price}
        onChange={handleChange}
        placeholder="Price"
        className="w-full border p-2 rounded"
        required
      />

      <input
        name="image"
        value={form.image}
        onChange={handleChange}
        placeholder="Main Image URL"
        className="w-full border p-2 rounded"
        required
      />

      <textarea
        name="description"
        value={form.description}
        onChange={handleChange}
        placeholder="Description"
        className="w-full border p-2 rounded"
      />

      <input
        name="category"
        value={form.category}
        onChange={handleChange}
        placeholder="Category"
        className="w-full border p-2 rounded"
      />

      <input
        name="fit"
        value={form.fit}
        onChange={handleChange}
        placeholder="Fit (e.g. Regular, Loose)"
        className="w-full border p-2 rounded"
      />

      {/* ✅ Size checkboxes */}
      <div>
        <label className="block font-medium mb-2">Available Sizes</label>
        <div className="flex flex-wrap gap-3">
          {SIZE_OPTIONS.map((size) => (
            <label key={size} className="flex items-center space-x-2">
              <input
                type="checkbox"
                name="sizes"
                checked={form.sizes.includes(size)}
                onChange={() => handleSizeChange(size)}
              />
              <span>{size}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Pre-order */}
      <label className="flex items-center space-x-2 ">Is This Preorder ? <br />
        <input
          type="checkbox"
          name="isPreOrder"
          checked={form.isPreOrder}
          onChange={handleChange}
        />
        <span>Pre-Order</span>
      </label>

      {form.isPreOrder && (
        <input
          type="date"
          name="preOrderClose"
          value={form.preOrderClose || ""}
          onChange={handleChange}
          className="w-full border p-2 rounded"
        />
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
      >
        {loading ? "Saving..." : form.id ? "Update Product" : "Add Product"}
      </button>
    </form>
  );
}
