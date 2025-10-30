import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { CacheModule } from '../cache/cache.module';
import { QueueModule } from '../queue/queue.module';

@Module({
  imports: [CacheModule, QueueModule],
  controllers: [HealthController],
})
export class MonitoringModule {}
