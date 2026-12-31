import { Body, Controller, Get, Post, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { RegisterUserDto } from './dto/register-user-dto';
import { LoginDto } from './dto/login-user-dto';
import { TrimPipe } from 'src/common/pipes/trim.pipe';
import { EmailDto } from './dto/email-dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Controller('auth')
export class AuthController {

    constructor(private authService : AuthService) {}


    @Post('register')
    async registerUser(@Body(TrimPipe) user : RegisterUserDto){
        return this.authService.registerUser(user)
    }

@Post('login')
async loginUser(
  @Body() loginUser: LoginDto,
  @Res({ passthrough: true }) response: Response,
) {
  const result = await this.authService.loginUser(loginUser);

  response.cookie('accessToken', result.accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 1000,
    path: '/',
  });

  return {
    message: 'Login successful',
    user: result.user,
  };
}

@Get('verify-email')
async verifyEmail(@Query('token') token: string) {
  return this.authService.verifyEmail(token);
}

@Post('resend-verification')
async resendVerificationEmail(
  @Body() dto: EmailDto,
) {
  return this.authService.resendVerificationEmail(dto.email);
}

@Post('forgot-password')
async passwordReset(
  @Body() dto: EmailDto,
) {
  return this.authService.forgotPassword(dto.email);
}

@Post('reset-password')
async resetPassword(@Body() dto: ResetPasswordDto) {
  return this.authService.resetPassword(
    dto.token,
    dto.newPassword,
  );
}
}



