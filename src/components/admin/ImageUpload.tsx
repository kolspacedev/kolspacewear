import React, { useCallback, useState } from 'react';
import { Upload, X, ImageIcon } from 'lucide-react';

interface ImageUploadProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
  multiple?: boolean;
  label?: string;
  error?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  images,
  onImagesChange,
  multiple = false,
  label,
  error
}) => {
  const [uploading, setUploading] = useState(false);

  const uploadFiles = async (files: File[]) => {
    setUploading(true);
    try {
      const formData = new FormData();
      files.forEach(file => formData.append('files', file));

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Upload failed');
      }

      return result.data;
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload images. Please try again.');
      return [];
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const uploadedUrls = await uploadFiles(files);
    
    if (uploadedUrls.length > 0) {
      if (multiple) {
        onImagesChange([...images, ...uploadedUrls]);
      } else {
        onImagesChange([uploadedUrls[0]]);
      }
    }
    
    // Clear the input
    e.target.value = '';
  }, [images, onImagesChange, multiple]);

  const removeImage = useCallback((index: number) => {
    onImagesChange(images.filter((_, i) => i !== index));
  }, [images, onImagesChange]);

  return (
    <div className="space-y-3">
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      
      <div className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
        uploading ? 'border-blue-400 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
      }`}>
        <input
          type="file"
          multiple={multiple}
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          id={multiple ? "gallery-upload" : "image-upload"}
          disabled={uploading}
        />
        <label 
          htmlFor={multiple ? "gallery-upload" : "image-upload"} 
          className={`cursor-pointer block ${uploading ? 'pointer-events-none' : ''}`}
        >
          <div className="space-y-2">
            {uploading ? (
              <>
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-blue-600">Uploading images...</p>
              </>
            ) : (
              <>
                {multiple ? <ImageIcon size={48} className="mx-auto text-gray-400" /> : <Upload size={48} className="mx-auto text-gray-400" />}
                <p className="text-gray-500">
                  {multiple ? 'Click to upload gallery images' : 'Click to upload image'}
                </p>
              </>
            )}
          </div>
        </label>
      </div>

      {images.length > 0 && (
        <div className={`grid gap-3 ${multiple ? 'grid-cols-3' : 'grid-cols-1'}`}>
          {images.map((image, index) => (
            <div key={index} className="relative">
              <img 
                src={image} 
                alt={`Upload ${index}`} 
                className="w-full h-24 object-cover rounded border"
              />
              <button
                type="button"
                onClick={() => removeImage(index)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                disabled={uploading}
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {error && <p className="text-red-500 text-sm">{error}</p>}
    </div>
  );
};