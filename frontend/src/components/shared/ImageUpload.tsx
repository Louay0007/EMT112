import React, { useState, useRef, useEffect } from 'react';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { uploadImage, validateImageFile, getImageUrl, createPreviewUrl, revokePreviewUrl } from '@/utils/imageUtils';
import { Button } from '@/components/ui/button';

interface ImageUploadProps {
  currentImage?: string;
  onImageChange: (url: string) => void;
  uploadType: 'event-banner' | 'event-logo' | 'event-program' | 'user-profile' | 'user-cover' | 
               'organizer-logo' | 'organizer-banner' | 'speaker-photo' | 'sponsor-logo' | 'post-image';
  label?: string;
  aspectRatio?: string; // e.g., "16/9", "1/1", "4/3"
  maxSizeMB?: number;
  height?: string; // e.g., "200px", "h-48"
  accept?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  currentImage,
  onImageChange,
  uploadType,
  label,
  aspectRatio,
  maxSizeMB = 10,
  height = 'h-48',
  accept = 'image/jpeg,image/jpg,image/png,image/webp,image/svg+xml',
}) => {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Set initial preview if currentImage exists
    if (currentImage) {
      setPreview(getImageUrl(currentImage));
    }
  }, [currentImage]);

  useEffect(() => {
    // Cleanup preview URL on unmount
    return () => {
      if (preview && preview.startsWith('blob:')) {
        revokePreviewUrl(preview);
      }
    };
  }, [preview]);

  const handleFileSelect = async (file: File) => {
    setError(null);
    
    // Validate file
    const validation = validateImageFile(file);
    if (!validation.valid) {
      setError(validation.error || 'Invalid file');
      return;
    }

    // Create preview
    const previewUrl = createPreviewUrl(file);
    setPreview(previewUrl);

    // Upload file
    setUploading(true);
    try {
      const uploadedUrl = await uploadImage(file, uploadType);
      onImageChange(uploadedUrl);
      
      // Update preview to uploaded URL
      revokePreviewUrl(previewUrl);
      setPreview(getImageUrl(uploadedUrl));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Upload failed. Please try again.');
      setPreview(currentImage ? getImageUrl(currentImage) : null);
    } finally {
      setUploading(false);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    setError(null);
    onImageChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      
      <div
        className={`relative ${height} border-2 border-dashed rounded-lg transition-all ${
          isDragging 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400'
        } ${error ? 'border-red-300' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
        style={aspectRatio ? { aspectRatio } : undefined}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleFileInputChange}
          className="hidden"
          disabled={uploading}
        />

        {preview ? (
          <>
            {/* Image Preview */}
            <img
              src={preview}
              alt="Preview"
              className="w-full h-full object-cover rounded-lg"
              onError={(e) => {
                console.error('Image failed to load:', preview);
                setError('Failed to load image. Please try again.');
                setPreview(null);
              }}
            />
            
            {/* Overlay on hover */}
            <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-40 transition-all rounded-lg flex items-center justify-center opacity-0 hover:opacity-100">
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClick();
                  }}
                  disabled={uploading}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Change
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemove();
                  }}
                  disabled={uploading}
                >
                  <X className="h-4 w-4 mr-2" />
                  Remove
                </Button>
              </div>
            </div>

            {/* Upload Progress Overlay */}
            {uploading && (
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-lg">
                <div className="text-white text-center">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                  <p className="text-sm">Uploading...</p>
                </div>
              </div>
            )}
          </>
        ) : (
          /* Upload Placeholder */
          <div className="flex flex-col items-center justify-center h-full p-4 cursor-pointer">
            <ImageIcon className={`h-12 w-12 text-gray-400 mb-2 ${uploading ? 'animate-pulse' : ''}`} />
            <p className="text-sm text-gray-600 text-center font-medium mb-1">
              {uploading ? 'Uploading...' : 'Click to upload or drag and drop'}
            </p>
            <p className="text-xs text-gray-500 text-center">
              PNG, JPG, WebP or SVG (max {maxSizeMB}MB)
            </p>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <p className="text-sm text-red-600 flex items-center gap-1">
          <X className="h-4 w-4" />
          {error}
        </p>
      )}

      {/* Helper Text */}
      {!error && !uploading && (
        <p className="text-xs text-gray-500">
          Recommended: {aspectRatio ? `Aspect ratio ${aspectRatio}` : 'High quality image'} for best results
        </p>
      )}
    </div>
  );
};
