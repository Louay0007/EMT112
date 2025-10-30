import { Injectable, Logger } from '@nestjs/common';
import * as QRCode from 'qrcode';
import * as crypto from 'crypto';

@Injectable()
export class QrCodeService {
  private readonly logger = new Logger(QrCodeService.name);

  /**
   * Generate a unique 8-character checkin code for a user registration
   */
  generateCheckinCode(eventId: string, userId: string): string {
    // Create a unique hash from event, user, and timestamp
    const timestamp = Date.now();
    const input = `${eventId}-${userId}-${timestamp}`;
    const hash = crypto.createHash('sha256').update(input).digest('hex');
    
    // Create 8-character code using alphanumeric characters (easier to type)
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Removed confusing chars: 0,O,1,I
    let checkinCode = '';
    
    // Use hash to generate consistent but random-looking 8-character code
    for (let i = 0; i < 8; i++) {
      const index = parseInt(hash.substr(i * 2, 2), 16) % chars.length;
      checkinCode += chars[index];
    }
    
    this.logger.log(`Generated 8-char checkin code: ${checkinCode} for event ${eventId}, user ${userId}`);
    return checkinCode;
  }

  /**
   * Generate QR code as base64 data URL
   */
  async generateQrCodeDataUrl(checkinCode: string): Promise<string> {
    try {
      const qrCodeDataUrl = await QRCode.toDataURL(checkinCode, {
        width: 300,
        margin: 2,
        color: {
          dark: '#00629B', // IEEE Blue
          light: '#FFFFFF'
        },
        errorCorrectionLevel: 'M'
      });

      this.logger.log('QR code generated successfully');
      return qrCodeDataUrl;
    } catch (error) {
      this.logger.error('Failed to generate QR code', error);
      throw new Error('Failed to generate QR code');
    }
  }

  /**
   * Generate QR code as buffer (for email attachments)
   */
  async generateQrCodeBuffer(checkinCode: string): Promise<Buffer> {
    try {
      const qrCodeBuffer = await QRCode.toBuffer(checkinCode, {
        width: 300,
        margin: 2,
        color: {
          dark: '#00629B', // IEEE Blue
          light: '#FFFFFF'
        },
        errorCorrectionLevel: 'M'
      });

      this.logger.log('QR code buffer generated successfully');
      return qrCodeBuffer;
    } catch (error) {
      this.logger.error('Failed to generate QR code buffer', error);
      throw new Error('Failed to generate QR code buffer');
    }
  }

  /**
   * Validate checkin code format (8-character alphanumeric)
   */
  parseCheckinCode(checkinCode: string): { valid: boolean } | null {
    try {
      // New format: 8-character alphanumeric code
      if (!checkinCode || checkinCode.length !== 8) {
        return null;
      }

      // Check if code contains only valid characters
      const validChars = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/;
      if (!validChars.test(checkinCode)) {
        return null;
      }

      return { valid: true };
    } catch (error) {
      this.logger.error('Failed to parse checkin code', error);
      return null;
    }
  }

  /**
   * Validate checkin code format
   */
  validateCheckinCode(checkinCode: string): boolean {
    const parsed = this.parseCheckinCode(checkinCode);
    if (!parsed || !parsed.valid) {
      return false;
    }

    // 8-character codes are valid if they pass format check
    // Age validation will be handled by database lookup
    return true;
  }
}
