/**
 * Database Index Optimization Script
 * Run this to add critical indexes for high-traffic scenarios
 * 
 * Usage: node scripts/optimize-indexes.js
 */

const { MongoClient } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://louay:louaylouay@cla.0nfkwsb.mongodb.net/?retryWrites=true&w=majority&appName=cla';

async function optimizeIndexes() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    console.log('✅ Connected to MongoDB');
    
    const db = client.db();
    
    // ========================================
    // REGISTRATION INDEXES (Critical for high traffic)
    // ========================================
    console.log('\n📊 Creating Registration indexes...');
    const registrations = db.collection('registrations');
    
    // Compound index for event registrations lookup
    await registrations.createIndex(
      { eventId: 1, status: 1 },
      { name: 'idx_event_status', background: true }
    );
    
    // User registrations lookup
    await registrations.createIndex(
      { userId: 1, status: 1 },
      { name: 'idx_user_status', background: true }
    );
    
    // QR code lookup (for check-in)
    await registrations.createIndex(
      { qrCheckinCode: 1 },
      { name: 'idx_qr_code', sparse: true, background: true }
    );
    
    // Check-in status
    await registrations.createIndex(
      { eventId: 1, checkedIn: 1 },
      { name: 'idx_event_checkin', background: true }
    );
    
    console.log('✅ Registration indexes created');
    
    // ========================================
    // WORKSHOP ENROLLMENT INDEXES
    // ========================================
    console.log('\n📊 Creating Workshop Enrollment indexes...');
    const workshopEnrollments = db.collection('workshopenrollments');
    
    // Workshop capacity tracking
    await workshopEnrollments.createIndex(
      { workshopId: 1, status: 1 },
      { name: 'idx_workshop_status', background: true }
    );
    
    // User enrollments
    await workshopEnrollments.createIndex(
      { userId: 1, congressId: 1 },
      { name: 'idx_user_congress', background: true }
    );
    
    // Prevent duplicate enrollments
    await workshopEnrollments.createIndex(
      { workshopId: 1, userId: 1 },
      { name: 'idx_unique_enrollment', unique: true, background: true }
    );
    
    console.log('✅ Workshop Enrollment indexes created');
    
    // ========================================
    // EVENT INDEXES
    // ========================================
    console.log('\n📊 Creating Event indexes...');
    const events = db.collection('events');
    
    // Feed queries (most common)
    await events.createIndex(
      { status: 1, date: -1 },
      { name: 'idx_status_date', background: true }
    );
    
    // Category filtering
    await events.createIndex(
      { category: 1, status: 1, date: -1 },
      { name: 'idx_category_status_date', background: true }
    );
    
    // Type filtering
    await events.createIndex(
      { type: 1, status: 1, date: -1 },
      { name: 'idx_type_status_date', background: true }
    );
    
    // Organizer events
    await events.createIndex(
      { organizerIds: 1, status: 1 },
      { name: 'idx_organizer_status', background: true }
    );
    
    console.log('✅ Event indexes created');
    
    // ========================================
    // USER INDEXES
    // ========================================
    console.log('\n📊 Creating User indexes...');
    const users = db.collection('users');
    
    // Role-based queries
    await users.createIndex(
      { role: 1, isActive: 1 },
      { name: 'idx_role_active', background: true }
    );
    
    // Email verification
    await users.createIndex(
      { isEmailVerified: 1 },
      { name: 'idx_email_verified', background: true }
    );
    
    console.log('✅ User indexes created');
    
    // ========================================
    // FEEDBACK INDEXES
    // ========================================
    console.log('\n📊 Creating Feedback indexes...');
    const feedback = db.collection('feedbacks');
    
    // Event feedback lookup
    await feedback.createIndex(
      { eventId: 1, createdAt: -1 },
      { name: 'idx_event_created', background: true }
    );
    
    // User feedback
    await feedback.createIndex(
      { userId: 1, eventId: 1 },
      { name: 'idx_user_event', background: true }
    );
    
    console.log('✅ Feedback indexes created');
    
    // ========================================
    // ROOM ASSIGNMENT INDEXES
    // ========================================
    console.log('\n📊 Creating Room Assignment indexes...');
    const roomAssignments = db.collection('roomassignments');
    
    // Congress room lookups
    await roomAssignments.createIndex(
      { congressId: 1, roomId: 1 },
      { name: 'idx_congress_room', background: true }
    );
    
    // User room lookup
    await roomAssignments.createIndex(
      { userId: 1, congressId: 1 },
      { name: 'idx_user_congress_room', background: true }
    );
    
    console.log('✅ Room Assignment indexes created');
    
    // ========================================
    // ATTENDANCE INDEXES
    // ========================================
    console.log('\n📊 Creating Attendance indexes...');
    const attendance = db.collection('attendancerecords');
    
    // Event attendance tracking
    await attendance.createIndex(
      { eventId: 1, checkInTime: -1 },
      { name: 'idx_event_checkin_time', background: true }
    );
    
    // User attendance history
    await attendance.createIndex(
      { userId: 1, checkInTime: -1 },
      { name: 'idx_user_checkin_time', background: true }
    );
    
    console.log('✅ Attendance indexes created');
    
    // ========================================
    // ANALYZE INDEXES
    // ========================================
    console.log('\n📈 Analyzing index usage...');
    
    const collections = [
      'registrations',
      'workshopenrollments', 
      'events',
      'users',
      'feedbacks',
      'roomassignments',
      'attendancerecords'
    ];
    
    for (const collName of collections) {
      const coll = db.collection(collName);
      const indexes = await coll.indexes();
      console.log(`\n${collName}: ${indexes.length} indexes`);
      indexes.forEach(idx => {
        console.log(`  - ${idx.name}: ${JSON.stringify(idx.key)}`);
      });
    }
    
    console.log('\n✅ All indexes optimized successfully!');
    console.log('\n💡 Recommendations:');
    console.log('  1. Monitor index usage with db.collection.stats()');
    console.log('  2. Run explain() on slow queries');
    console.log('  3. Consider MongoDB Atlas auto-scaling for peak traffic');
    console.log('  4. Enable MongoDB profiling to identify slow queries');
    
  } catch (error) {
    console.error('❌ Error optimizing indexes:', error);
    process.exit(1);
  } finally {
    await client.close();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

// Run the optimization
optimizeIndexes();
