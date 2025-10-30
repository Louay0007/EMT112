import { Module, Global } from '@nestjs/common';
import { CacheModule as NestCacheModule } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-redis-yet';
import { CacheService } from './cache.service';

@Global()
@Module({
  imports: [
    NestCacheModule.registerAsync({
      useFactory: async () => {
        // Redis configuration for high-traffic scenarios
        const store = await redisStore({
          socket: {
            host: process.env.REDIS_HOST || 'localhost',
            port: parseInt(process.env.REDIS_PORT || '6379'),
            reconnectStrategy: (retries) => {
              if (retries > 3) {
                return new Error('Max retries reached');
              }
              return Math.min(retries * 100, 3000);
            },
          },
          password: process.env.REDIS_PASSWORD,
          database: parseInt(process.env.REDIS_DB || '0'),
        });

        return {
          store,
          ttl: 300000, // Default TTL: 5 minutes (in milliseconds)
          max: 1000, // Maximum number of items in cache
        };
      },
      isGlobal: true,
    }),
  ],
  providers: [CacheService],
  exports: [CacheService, NestCacheModule],
})
export class CacheModule {}
