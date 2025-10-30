import { Injectable, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

/**
 * Cache Service for High-Traffic Optimization
 * 
 * Cache Strategy:
 * - Event Feed: 5 minutes (frequent updates)
 * - Event Details: 10 minutes (moderate updates)
 * - Workshop List: 3 minutes (high traffic during selection)
 * - User Profile: 15 minutes (infrequent updates)
 * - Registration Stats: 2 minutes (real-time feel)
 */
@Injectable()
export class CacheService {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

  /**
   * Get cached value
   */
  async get<T>(key: string): Promise<T | undefined> {
    return await this.cacheManager.get<T>(key);
  }

  /**
   * Set cached value with TTL
   */
  async set(key: string, value: any, ttl?: number): Promise<void> {
    await this.cacheManager.set(key, value, ttl);
  }

  /**
   * Delete cached value
   */
  async del(key: string): Promise<void> {
    await this.cacheManager.del(key);
  }

  /**
   * Delete multiple keys by pattern
   */
  async delPattern(pattern: string): Promise<void> {
    // Note: Requires Redis store with scan support
    const keys = await this.cacheManager.store.keys(pattern);
    if (keys && keys.length > 0) {
      await Promise.all(keys.map(key => this.cacheManager.del(key)));
    }
  }

  /**
   * Clear all cache
   */
  async reset(): Promise<void> {
    await this.cacheManager.reset();
  }

  // ========================================
  // CACHE KEY GENERATORS
  // ========================================

  /**
   * Event feed cache key
   */
  getEventFeedKey(filters?: any): string {
    const filterStr = filters ? JSON.stringify(filters) : 'all';
    return `event:feed:${filterStr}`;
  }

  /**
   * Event details cache key
   */
  getEventKey(eventId: string): string {
    return `event:${eventId}`;
  }

  /**
   * Workshop list cache key
   */
  getWorkshopListKey(congressId: string): string {
    return `workshop:list:${congressId}`;
  }

  /**
   * Workshop details cache key
   */
  getWorkshopKey(workshopId: string): string {
    return `workshop:${workshopId}`;
  }

  /**
   * User profile cache key
   */
  getUserProfileKey(userId: string): string {
    return `user:profile:${userId}`;
  }

  /**
   * Registration stats cache key
   */
  getRegistrationStatsKey(eventId: string): string {
    return `registration:stats:${eventId}`;
  }

  /**
   * Workshop capacity cache key
   */
  getWorkshopCapacityKey(workshopId: string): string {
    return `workshop:capacity:${workshopId}`;
  }

  /**
   * Event registrations count cache key
   */
  getEventRegistrationsCountKey(eventId: string): string {
    return `event:registrations:count:${eventId}`;
  }

  // ========================================
  // CACHE INVALIDATION HELPERS
  // ========================================

  /**
   * Invalidate all event-related caches
   */
  async invalidateEventCaches(eventId: string): Promise<void> {
    await Promise.all([
      this.del(this.getEventKey(eventId)),
      this.del(this.getRegistrationStatsKey(eventId)),
      this.del(this.getEventRegistrationsCountKey(eventId)),
      this.delPattern('event:feed:*'), // Invalidate all feed caches
    ]);
  }

  /**
   * Invalidate workshop-related caches
   */
  async invalidateWorkshopCaches(workshopId: string, congressId?: string): Promise<void> {
    const promises = [
      this.del(this.getWorkshopKey(workshopId)),
      this.del(this.getWorkshopCapacityKey(workshopId)),
    ];

    if (congressId) {
      promises.push(this.del(this.getWorkshopListKey(congressId)));
    }

    await Promise.all(promises);
  }

  /**
   * Invalidate user-related caches
   */
  async invalidateUserCaches(userId: string): Promise<void> {
    await this.del(this.getUserProfileKey(userId));
  }

  // ========================================
  // CACHE WARMING (Pre-populate cache)
  // ========================================

  /**
   * Warm up event feed cache
   */
  async warmEventFeed(events: any[]): Promise<void> {
    await this.set(this.getEventFeedKey(), events, 300); // 5 minutes
  }

  /**
   * Warm up workshop list cache
   */
  async warmWorkshopList(congressId: string, workshops: any[]): Promise<void> {
    await this.set(this.getWorkshopListKey(congressId), workshops, 180); // 3 minutes
  }
}
