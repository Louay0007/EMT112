import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    
    if (!token) {
      throw new UnauthorizedException('No token provided');
    }
    
    try {
      const payload: any = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_SECRET,
      });

      // Normalize payload: ensure userId and roles exist for downstream code
      // Support multiple claim shapes: userId, sub, id, _id, or nested user object
      const normalizedUserId = payload?.userId || payload?.sub || payload?.id || payload?._id || payload?.user?.id || payload?.user?._id;
      if (normalizedUserId) {
        payload.userId = normalizedUserId;
      }

      if (!payload.roles && payload.role) {
        payload.roles = Array.isArray(payload.role) ? payload.role : [payload.role];
      }

      // Also ensure request.user exists in a predictable shape
      request.user = payload;
      return true;
    } catch (err) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
