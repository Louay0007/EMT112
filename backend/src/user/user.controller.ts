import { 
  Controller, 
  Get, 
  Param, 
  UseGuards
} from '@nestjs/common';
import { UserService } from './user.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('users') // Changed from 'user' to 'users' to avoid conflict with 'user/profile'
@UseGuards(JwtAuthGuard)
export class UserController {
  constructor(private userService: UserService) {}

  @Get('organizers')
  async getOrganizers() {
    return this.userService.findOrganizers();
  }

  @Get(':id')
  async getUserProfile(@Param('id') id: string) {
    return this.userService.getUserById(id);
  }

  @Get(':id/events')
  async getUserEvents(@Param('id') id: string) {
    return this.userService.getUserEvents(id);
  }
}
