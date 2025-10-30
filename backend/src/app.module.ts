import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { MongoDBModule } from './database/mongodb.module';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { AdminModule } from './admin/admin.module';
import { OrganizerModule } from './organizer/organizer.module';
import { SpeakerModule } from './speaker/speaker.module';
import { FileUploadModule } from './file-upload/file-upload.module';
import { CustomRegModule } from './customreg/customreg.module';
import { RegistrationModule } from './event-registration/registration.module';
import { FeedModule } from './feed/feed.module';
import { PublicModule } from './public/public.module';
import { CongressModule } from './congress/congress.module';
import { RoomingModule } from './congress/rooming/rooming.module';
import { UserEventManagementModule } from './congress/modules/user-event-management.module';
import { NotificationsModule } from './notifications/notifications.module';
import { UserProfileModule } from './user-profile-module/user-profile.module';
import { UserNotificationsModule } from './user-notifications/user-notifications.module';
import { ChatModule } from './chat/chat.module';

// ========================================
// HIGH-TRAFFIC OPTIMIZATION MODULES
// ========================================
// TEMPORARILY DISABLED - Redis not running
// import { CacheModule } from './cache/cache.module';
// import { QueueModule } from './queue/queue.module';
// import { MonitoringModule } from './monitoring/monitoring.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'),
      serveRoot: '/uploads',
    }),
    
    // ========================================
    // CORE INFRASTRUCTURE (Order matters!)
    // ========================================
    MongoDBModule,           // Database connection with optimized pool
    // TEMPORARILY DISABLED - Redis not running
    // CacheModule,             // Redis caching layer (must be early for global access)
    // QueueModule,             // Bull queue system for async operations
    // MonitoringModule,        // Health checks and metrics
    
    // ========================================
    // APPLICATION MODULES
    // ========================================
    AuthModule,
    UserProfileModule,       // Must be BEFORE UserModule to avoid route conflicts
    UserNotificationsModule,
    UserModule,
    AdminModule,
    OrganizerModule,
    SpeakerModule,
    FileUploadModule,
    CustomRegModule,
    RegistrationModule,
    FeedModule,
    PublicModule,
    CongressModule,
    RoomingModule,
    UserEventManagementModule,
    NotificationsModule,
    ChatModule,
  ],
})
export class AppModule {}
