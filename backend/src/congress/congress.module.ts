import { Module } from '@nestjs/common';
import { WorkshopsModule } from './workshops/workshops.module';

@Module({
  imports: [WorkshopsModule],
})
export class CongressModule {}

















