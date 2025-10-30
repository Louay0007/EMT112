import api from '@/services/api';

/**
 * Get full image URL from relative path or external URL
 */
export const getImageUrl = (path: string | undefined): string => {
  if (!path) return '/placeholder.svg';
  
  // If it's already a full URL, return it
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  
  // If it's a relative path, prepend the API base URL
  const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${baseURL}${cleanPath}`;
};

/**
 * Upload image file to server
 */
export const uploadImage = async (
  file: File,
  type: 'event-banner' | 'event-logo' | 'event-program' | 'user-profile' | 'user-cover' | 
        'organizer-logo' | 'organizer-banner' | 'speaker-photo' | 'sponsor-logo' | 'post-image'
): Promise<string> => {
  const formData = new FormData();
  formData.append('file', file);
  
  const endpoint = `/file-upload/${type}`;
  const response = await api.post(endpoint, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  
  return response.data.url;
};

/**
 * Delete image from server
 */
export const deleteImage = async (url: string): Promise<void> => {
  if (!url || url.startsWith('http')) return; // Don't delete external URLs
  
  const filename = url.split('/').pop();
  if (!filename) return;
  
  await api.delete(`/file-upload/${filename}`);
};

/**
 * Validate image file
 */
export const validateImageFile = (file: File): { valid: boolean; error?: string } => {
  // Check file type
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/svg+xml'];
  if (!validTypes.includes(file.type)) {
    return { valid: false, error: 'Invalid file type. Please upload JPG, PNG, WebP, or SVG.' };
  }
  
  // Check file size (10MB max)
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSize) {
    return { valid: false, error: 'File size too large. Maximum size is 10MB.' };
  }
  
  return { valid: true };
};

/**
 * Create image preview URL
 */
export const createPreviewUrl = (file: File): string => {
  return URL.createObjectURL(file);
};

/**
 * Revoke image preview URL to free memory
 */
export const revokePreviewUrl = (url: string): void => {
  if (url.startsWith('blob:')) {
    URL.revokeObjectURL(url);
  }
};
