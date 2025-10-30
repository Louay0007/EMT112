import { Controller, Get } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { CacheService } from '../cache/cache.service';
import { RegistrationQueueService } from '../queue/registration-queue.service';
import { WorkshopQueueService } from '../queue/workshop-queue.service';

/**
 * Health Check and Monitoring Controller
 * Provides system health status for monitoring and load balancers
 */
@Controller('health')
export class HealthController {
  constructor(
    @InjectConnection() private connection: Connection,
    private cacheService: CacheService,
    private registrationQueueService: RegistrationQueueService,
    private workshopQueueService: WorkshopQueueService,
  ) {}

  /**
   * Basic health check
   * Used by load balancers for health monitoring
   */
  @Get()
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Detailed system status
   * Shows health of all components
   */
  @Get('status')
  async getStatus(): Promise<any> {
    const [dbStatus, cacheStatus, queueStatus] = await Promise.all([
      this.getDatabaseStatus(),
      this.getCacheStatus(),
      this.getQueueStatus(),
    ]);

    const overallStatus = 
      dbStatus.status === 'healthy' && 
      cacheStatus.status === 'healthy' && 
      queueStatus.status === 'healthy'
        ? 'healthy'
        : 'degraded';

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      components: {
        database: dbStatus,
        cache: cacheStatus,
        queues: queueStatus,
      },
      version: process.env.npm_package_version || '1.0.0',
      uptime: process.uptime(),
      memory: this.getMemoryUsage(),
    };
  }

  /**
   * Database health check
   */
  private async getDatabaseStatus(): Promise<any> {
    try {
      const state = this.connection.readyState;
      const stateMap = {
        0: 'disconnected',
        1: 'connected',
        2: 'connecting',
        3: 'disconnecting',
      };

      const isHealthy = state === 1;

      return {
        status: isHealthy ? 'healthy' : 'unhealthy',
        state: stateMap[state],
        host: this.connection.host,
        name: this.connection.name,
        collections: Object.keys(this.connection.collections).length,
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        error: error.message,
      };
    }
  }

  /**
   * Cache (Redis) health check
   */
  private async getCacheStatus(): Promise<any> {
    try {
      // Try to set and get a test value
      const testKey = 'health:check';
      const testValue = Date.now().toString();
      
      await this.cacheService.set(testKey, testValue, 10);
      const retrieved = await this.cacheService.get<string>(testKey);
      
      const isHealthy = retrieved === testValue;

      return {
        status: isHealthy ? 'healthy' : 'unhealthy',
        latency: isHealthy ? 'low' : 'unknown',
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        error: error.message,
      };
    }
  }

  /**
   * Queue system health check
   */
  private async getQueueStatus(): Promise<any> {
    try {
      const [registrationStats, workshopStats] = await Promise.all([
        this.registrationQueueService.getQueueStats(),
        this.workshopQueueService.getQueueStats(),
      ]);

      const totalWaiting = registrationStats.waiting + workshopStats.waiting;
      const totalActive = registrationStats.active + workshopStats.active;
      const totalFailed = registrationStats.failed + workshopStats.failed;

      // Consider unhealthy if too many waiting or failed jobs
      const isHealthy = totalWaiting < 1000 && totalFailed < 100;

      return {
        status: isHealthy ? 'healthy' : 'degraded',
        registration: registrationStats,
        workshop: workshopStats,
        totals: {
          waiting: totalWaiting,
          active: totalActive,
          failed: totalFailed,
        },
        warnings: this.getQueueWarnings(totalWaiting, totalFailed),
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        error: error.message,
      };
    }
  }

  /**
   * Get queue warnings
   */
  private getQueueWarnings(waiting: number, failed: number): string[] {
    const warnings = [];

    if (waiting > 1000) {
      warnings.push('High queue backlog detected. Consider scaling horizontally.');
    }

    if (waiting > 500) {
      warnings.push('Queue backlog growing. Monitor closely.');
    }

    if (failed > 100) {
      warnings.push('High number of failed jobs. Check error logs.');
    }

    if (failed > 50) {
      warnings.push('Failed jobs increasing. Investigate root cause.');
    }

    return warnings;
  }

  /**
   * Get memory usage
   */
  private getMemoryUsage(): any {
    const usage = process.memoryUsage();
    
    return {
      rss: `${Math.round(usage.rss / 1024 / 1024)} MB`,
      heapTotal: `${Math.round(usage.heapTotal / 1024 / 1024)} MB`,
      heapUsed: `${Math.round(usage.heapUsed / 1024 / 1024)} MB`,
      external: `${Math.round(usage.external / 1024 / 1024)} MB`,
    };
  }

  /**
   * Metrics endpoint for Prometheus
   */
  @Get('metrics')
  async getMetrics(): Promise<string> {
    const [dbStatus, queueStatus] = await Promise.all([
      this.getDatabaseStatus(),
      this.getQueueStatus(),
    ]);

    const memory = process.memoryUsage();

    // Prometheus format
    return `
# HELP nodejs_heap_size_total_bytes Total heap size
# TYPE nodejs_heap_size_total_bytes gauge
nodejs_heap_size_total_bytes ${memory.heapTotal}

# HELP nodejs_heap_size_used_bytes Used heap size
# TYPE nodejs_heap_size_used_bytes gauge
nodejs_heap_size_used_bytes ${memory.heapUsed}

# HELP database_status Database connection status (1=connected, 0=disconnected)
# TYPE database_status gauge
database_status ${dbStatus.status === 'healthy' ? 1 : 0}

# HELP queue_jobs_waiting Number of jobs waiting in queue
# TYPE queue_jobs_waiting gauge
queue_jobs_waiting{queue="registration"} ${queueStatus.registration?.waiting || 0}
queue_jobs_waiting{queue="workshop"} ${queueStatus.workshop?.waiting || 0}

# HELP queue_jobs_active Number of active jobs in queue
# TYPE queue_jobs_active gauge
queue_jobs_active{queue="registration"} ${queueStatus.registration?.active || 0}
queue_jobs_active{queue="workshop"} ${queueStatus.workshop?.active || 0}

# HELP queue_jobs_failed Number of failed jobs in queue
# TYPE queue_jobs_failed counter
queue_jobs_failed{queue="registration"} ${queueStatus.registration?.failed || 0}
queue_jobs_failed{queue="workshop"} ${queueStatus.workshop?.failed || 0}

# HELP process_uptime_seconds Process uptime in seconds
# TYPE process_uptime_seconds gauge
process_uptime_seconds ${process.uptime()}
    `.trim();
  }

  /**
   * Readiness check (for Kubernetes)
   * Returns 200 only if system is ready to accept traffic
   */
  @Get('ready')
  async readinessCheck(): Promise<any> {
    const [dbStatus, cacheStatus] = await Promise.all([
      this.getDatabaseStatus(),
      this.getCacheStatus(),
    ]);

    const isReady = 
      dbStatus.status === 'healthy' && 
      cacheStatus.status === 'healthy';

    if (!isReady) {
      throw new Error('System not ready');
    }

    return {
      status: 'ready',
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Liveness check (for Kubernetes)
   * Returns 200 if application is alive
   */
  @Get('live')
  async livenessCheck(): Promise<any> {
    return {
      status: 'alive',
      timestamp: new Date().toISOString(),
    };
  }
}
