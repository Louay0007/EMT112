import { Injectable, CanActivate, ExecutionContext, HttpException, HttpStatus } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { CacheService } from '../../cache/cache.service';

/**
 * Rate Limiting Guard for High-Traffic Protection
 * 
 * Usage:
 * @UseGuards(RateLimitGuard)
 * @RateLimit({ points: 10, duration: 60 }) // 10 requests per 60 seconds
 */

export interface RateLimitOptions {
  points: number; // Number of requests allowed
  duration: number; // Time window in seconds
  blockDuration?: number; // Block duration in seconds after limit exceeded
}

export const RATE_LIMIT_KEY = 'rate_limit';

export const RateLimit = (options: RateLimitOptions) => {
  return (target: any, propertyKey?: string, descriptor?: PropertyDescriptor) => {
    Reflect.defineMetadata(RATE_LIMIT_KEY, options, descriptor?.value || target);
    return descriptor;
  };
};

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private cacheService: CacheService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const options = this.reflector.get<RateLimitOptions>(
      RATE_LIMIT_KEY,
      context.getHandler(),
    );

    if (!options) {
      return true; // No rate limit configured
    }

    const request = context.switchToHttp().getRequest();
    const identifier = this.getIdentifier(request);
    const key = `rate_limit:${identifier}:${context.getHandler().name}`;

    // Get current request count
    const currentCount = await this.cacheService.get<number>(key) || 0;

    // Check if blocked
    const blockKey = `${key}:blocked`;
    const isBlocked = await this.cacheService.get<boolean>(blockKey);
    
    if (isBlocked) {
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: 'Too many requests. Please try again later.',
          retryAfter: options.blockDuration || options.duration,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // Check if limit exceeded
    if (currentCount >= options.points) {
      // Block the user
      const blockDuration = options.blockDuration || options.duration;
      await this.cacheService.set(blockKey, true, blockDuration);
      
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: `Rate limit exceeded. Maximum ${options.points} requests per ${options.duration} seconds.`,
          retryAfter: blockDuration,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // Increment counter
    await this.cacheService.set(key, currentCount + 1, options.duration);

    return true;
  }

  /**
   * Get unique identifier for rate limiting
   * Priority: User ID > IP Address
   */
  private getIdentifier(request: any): string {
    // Use user ID if authenticated
    if (request.user?.id) {
      return `user:${request.user.id}`;
    }

    // Fallback to IP address
    const ip = request.ip || 
                request.headers['x-forwarded-for'] || 
                request.connection.remoteAddress;
    
    return `ip:${ip}`;
  }
}
