import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';

@Injectable()
export class DatabaseInitService implements OnModuleInit {
  constructor(@InjectConnection() private connection: Connection) {}

  async onModuleInit() {
    await this.fixEventCollectionIndexes();
  }

  private async fixEventCollectionIndexes() {
    try {
      const collection = this.connection.collection('events');
      const indexes = await collection.indexes();
      
      // Check if there's a problematic id index
      const idIndex = indexes.find(index => 
        index.key && index.key.id === 1 && index.unique === true
      );
      
      if (idIndex) {
        console.log('Found problematic id index, dropping it...');
        await collection.dropIndex('id_1');
        console.log('Successfully dropped problematic id index');
      } else {
        console.log('No problematic id index found');
      }
    } catch (error) {
      console.log('Error checking/dropping indexes:', error.message);
    }
  }
}
