import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { RegisterDto } from './dto/register-dto.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login-dto.js';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService
  ) { }

  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    return await this.authService.register(registerDto)
  }

  @Post('login')
  @HttpCode(200)
  async login(@Body() payload: LoginDto) {
    return await this.authService.login(payload)
  }
}
