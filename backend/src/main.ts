import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, Logger } from '@nestjs/common';
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';
import * as cookieParser from 'cookie-parser';
import * as os from 'os';
import helmet from 'helmet';
import * as compression from 'compression';

/**
 * Bootstrap function for IEEE Tunisia Section Event Toolbox
 * Optimized for high-traffic scenarios (7,500+ members)
 */
async function bootstrap() {
  const logger = new Logger('Bootstrap');
  
  // Create NestJS application with optimized settings
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
    cors: false, // We'll configure CORS manually for better control
  });

  const PORT = process.env.PORT || 3000;
  const NODE_ENV = process.env.NODE_ENV || 'development';

  // ========================================
  // CORS Configuration (Multi-Origin Support)
  // ========================================
  const FRONTEND_URLS = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(',').map(url => url.trim())
    : [
        'http://localhost:8080', 
        'http://localhost:5173',
        'http://127.0.0.1:8080',
        'http://127.0.0.1:5173'
      ];

  app.enableCors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or Postman)
      if (!origin) return callback(null, true);
      
      if (FRONTEND_URLS.includes(origin)) {
        callback(null, true);
      } else {
        logger.warn(`CORS blocked request from origin: ${origin}`);
        callback(null, false);
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With'],
    exposedHeaders: ['X-Total-Count', 'X-Page-Count'],
    maxAge: 3600, // Cache preflight requests for 1 hour
  });

  // ========================================
  // Security Headers (Helmet)
  // ========================================
  app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:', 'http:', 'blob:'],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        connectSrc: ["'self'", ...FRONTEND_URLS],
      },
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
  }));

  // ========================================
  // Compression (Gzip/Deflate)
  // ========================================
  app.use(compression({
    filter: (req, res) => {
      if (req.headers['x-no-compression']) {
        return false;
      }
      return compression.filter(req, res);
    },
    level: 6, // Compression level (0-9, 6 is balanced)
    threshold: 1024, // Only compress responses > 1KB
  }));

  // ========================================
  // Cookie Parser
  // ========================================
  app.use(cookieParser());

  // ========================================
  // Global Validation Pipe
  // ========================================
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: false,
    transform: true,
    transformOptions: {
      enableImplicitConversion: true,
    },
    disableErrorMessages: NODE_ENV === 'production',
    validationError: {
      target: false,
      value: false,
    },
  }));

  // ========================================
  // Static File Serving (Uploads)
  // ========================================
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads/',
    maxAge: NODE_ENV === 'production' ? '7d' : 0, // Cache for 7 days in production
    setHeaders: (res) => {
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Cache-Control', NODE_ENV === 'production' ? 'public, max-age=604800' : 'no-cache');
    },
  });

  // ========================================
  // Graceful Shutdown Handlers
  // ========================================
  app.enableShutdownHooks();

  process.on('SIGTERM', async () => {
    logger.log('SIGTERM signal received: closing HTTP server');
    await app.close();
    logger.log('HTTP server closed');
    process.exit(0);
  });

  process.on('SIGINT', async () => {
    logger.log('SIGINT signal received: closing HTTP server');
    await app.close();
    logger.log('HTTP server closed');
    process.exit(0);
  });

  // ========================================
  // Start Server
  // ========================================
  await app.listen(PORT, '0.0.0.0');

  // ========================================
  // Startup Logs
  // ========================================
  const localIp = getLocalExternalIp();
  
  logger.log('='.repeat(60));
  logger.log('🚀 IEEE Tunisia Section - Event Toolbox Backend');
  logger.log('='.repeat(60));
  logger.log(`📍 Environment: ${NODE_ENV}`);
  logger.log(`🌐 Server running on:`);
  logger.log(`   - Local:   http://localhost:${PORT}`);
  logger.log(`   - Network: http://${localIp}:${PORT}`);
  logger.log(`📊 Health Check: http://localhost:${PORT}/health/status`);
  logger.log(`🔧 API Docs: http://localhost:${PORT}/api (if enabled)`);
  logger.log('='.repeat(60));
  logger.log('✅ High-Traffic Optimizations:');
  logger.log('   - MongoDB Connection Pool: 50 connections');
  logger.log('   - Compression: Enabled (Gzip)');
  logger.log('   - CORS: Multi-origin support');
  logger.log('   - Security: Helmet enabled');
  logger.log('   - Validation: Global pipes active');
  logger.log('='.repeat(60));
  
  if (NODE_ENV === 'development') {
    logger.warn('⚠️  Running in DEVELOPMENT mode');
    logger.warn('   Set NODE_ENV=production for production deployment');
  }

  // Get local network IP address
  function getLocalExternalIp(): string {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
      for (const iface of interfaces[name] || []) {
        if (iface.family === 'IPv4' && !iface.internal) {
          return iface.address;
        }
      }
    }
    return 'localhost';
  }
}

// ========================================
// Error Handling for Bootstrap
// ========================================
bootstrap().catch((error) => {
  const logger = new Logger('Bootstrap');
  logger.error('❌ Failed to start application', error.stack);
  process.exit(1);
});
