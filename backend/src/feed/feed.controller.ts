import { Controller, Get, Query } from '@nestjs/common';
import { FeedService } from './feed.service';

@Controller('feed')
export class FeedController {
  constructor(private readonly feedService: FeedService) {}

  @Get('events')
  getFeedEvents(@Query() filters: any) { 
    const { page = 1, limit = 10, category, type, search, sortBy } = filters;
    return this.feedService.getEvents(parseInt(page), parseInt(limit), category, type, search, sortBy); 
  }
  @Get('filters')
  getFilters() { return this.feedService.getCategoriesAndTypes(); }
}
