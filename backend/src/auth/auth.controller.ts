import { Controller, Post, Body, HttpCode, HttpStatus, Get, Param } from '@nestjs/common';
import { AuthService } from './auth.service';
import { 
  RegisterDto, 
  RegisterWithRoleDto,
  LoginDto, 
  ForgotPasswordDto, 
  ResetPasswordDto
} from './dto/auth.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() registerDto: RegisterDto) {
    // Returns accessToken, user, and verificationToken (internal flow)
    return this.authService.register(registerDto);
  }

  @Post('register-with-role')
  @HttpCode(HttpStatus.CREATED)
  async registerWithRole(@Body() registerDto: RegisterWithRoleDto) {
    // Special endpoint for creating users with specific roles
    return this.authService.register(registerDto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  async forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
    // Returns { resetToken } (may be undefined if user not found)
    return this.authService.forgotPassword(forgotPasswordDto.email);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authService.resetPassword(resetPasswordDto.token, resetPasswordDto.newPassword);
  }

  // Debug endpoint to check for users with missing passwords
  @Get('debug/check-missing-passwords')
  @HttpCode(HttpStatus.OK)
  async checkMissingPasswords() {
    return this.authService.checkAndFixUsersWithMissingPasswords();
  }

  // Debug endpoint to get user data
  @Get('debug/user/:email')
  @HttpCode(HttpStatus.OK)
  async getUserData(@Param('email') email: string) {
    return this.authService.getUserData(email);
  }

  // Email verification disabled (internal verification system)
}
