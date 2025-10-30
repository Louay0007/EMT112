import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DatabaseInitService } from './database-init.service';

@Module({
  imports: [
    MongooseModule.forRoot(
      process.env.MONGODB_URI || 'mongodb+srv://louay:louaylouay@cla.0nfkwsb.mongodb.net/?retryWrites=true&w=majority&appName=cla',
      {
        // Connection Pool Configuration for High Traffic
        maxPoolSize: 50, // Maximum connections (default: 100, optimized for 7.5k users)
        minPoolSize: 10, // Minimum connections always available
        maxIdleTimeMS: 30000, // Close idle connections after 30s
        
        // Performance Optimizations
        serverSelectionTimeoutMS: 5000, // Fail fast if DB unavailable
        socketTimeoutMS: 45000, // Socket timeout
        family: 4, // Use IPv4, skip IPv6 DNS lookup
        
        // Retry Configuration
        retryWrites: true,
        retryReads: true,
        
        // Write Concern for High Traffic
        w: 'majority', // Ensure data is written to majority of nodes
        
        // Read Preference
        readPreference: 'primaryPreferred', // Read from primary, fallback to secondary
        
        // Compression (reduces network bandwidth)
        compressors: ['zlib'],
      }
    ),
  ],
  providers: [DatabaseInitService],
})
export class MongoDBModule {}
