import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { UserModule } from '../user/user.module.js';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [
    UserModule,
    JwtModule.registerAsync(
      {
        inject: [ConfigService],
        useFactory: (config: ConfigService) => ({
          secret: config.get("JWT_SECRET"),
          signOptions: { expiresIn: '1h' }
        }),
        global: true
      }
    )
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: []
})
export class AuthModule { }
