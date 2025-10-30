import api from './api';

export interface UploadResponse {
  url: string;
}

export type UploadType = 
  | 'event-banner'
  | 'event-logo'
  | 'event-program'
  | 'user-profile'
  | 'user-cover'
  | 'organizer-logo'
  | 'organizer-banner'
  | 'speaker-photo'
  | 'sponsor-logo'
  | 'post-image';

/**
 * Upload Service for handling file uploads
 */
class UploadService {
  /**
   * Upload a file to the server
   */
  async uploadFile(file: File, type: UploadType): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post<UploadResponse>(
      `/file-upload/${type}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    return response.data.url;
  }

  /**
   * Upload multiple files
   */
  async uploadMultiple(files: File[], type: UploadType): Promise<string[]> {
    const uploadPromises = files.map(file => this.uploadFile(file, type));
    return Promise.all(uploadPromises);
  }

  /**
   * Delete a file from the server
   */
  async deleteFile(filename: string): Promise<void> {
    await api.delete(`/file-upload/${filename}`);
  }

  /**
   * Delete a file by its full URL
   */
  async deleteByUrl(url: string): Promise<void> {
    if (!url || url.startsWith('http')) return; // Don't delete external URLs
    
    const filename = url.split('/').pop();
    if (filename) {
      await this.deleteFile(filename);
    }
  }

  /**
   * Validate file before upload
   */
  validateFile(file: File, maxSizeMB: number = 10): { valid: boolean; error?: string } {
    // Check file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      return { 
        valid: false, 
        error: 'Invalid file type. Accepted: JPG, PNG, WebP, SVG' 
      };
    }

    // Check file size
    const maxSize = maxSizeMB * 1024 * 1024;
    if (file.size > maxSize) {
      return { 
        valid: false, 
        error: `File too large. Maximum size: ${maxSizeMB}MB` 
      };
    }

    return { valid: true };
  }

  /**
   * Get file size limits by upload type
   */
  getMaxFileSize(type: UploadType): number {
    const limits: Record<UploadType, number> = {
      'event-banner': 10,
      'event-logo': 5,
      'event-program': 10,
      'user-profile': 5,
      'user-cover': 8,
      'organizer-logo': 5,
      'organizer-banner': 10,
      'speaker-photo': 5,
      'sponsor-logo': 3,
      'post-image': 5,
    };

    return limits[type];
  }

  /**
   * Get recommended aspect ratio by upload type
   */
  getRecommendedAspectRatio(type: UploadType): string | null {
    const ratios: Partial<Record<UploadType, string>> = {
      'event-banner': '16/9',
      'event-logo': '1/1',
      'event-program': '4/3',
      'user-profile': '1/1',
      'user-cover': '16/9',
      'organizer-logo': '1/1',
      'organizer-banner': '16/9',
      'speaker-photo': '1/1',
      'sponsor-logo': '1/1',
      'post-image': '4/3',
    };

    return ratios[type] || null;
  }

  /**
   * Convert File to base64 (for preview)
   */
  fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  /**
   * Compress image file (client-side)
   */
  async compressImage(file: File, maxWidth: number = 1920): Promise<File> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Calculate new dimensions
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);

          canvas.toBlob(
            (blob) => {
              if (blob) {
                const compressedFile = new File([blob], file.name, {
                  type: file.type,
                  lastModified: Date.now(),
                });
                resolve(compressedFile);
              } else {
                reject(new Error('Compression failed'));
              }
            },
            file.type,
            0.85 // Quality
          );
        };
        img.src = e.target?.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
}

export const uploadService = new UploadService();
export default uploadService;
