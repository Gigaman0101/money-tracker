import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { hash, compare } from 'bcrypt'
import { User } from '../user/entity/user.entity.js';
import { QueryFailedError, Repository } from 'typeorm';
import { RegisterDto } from './dto/register-dto.js';
import { LoginDto } from './dto/login-dto.js';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRespository: Repository<User>,

    private jwtService: JwtService
  ) { }

  async register(body: RegisterDto): Promise<User> {
    try {
      const hashPassword = await hash(body.password, 10)
      const createBodyUser = this.userRespository.create({
        name: body.name,
        email: body.email,
        passwordHash: hashPassword,
      })
      return await this.userRespository.save(createBodyUser);
    } catch (err: any) {
      if (err instanceof QueryFailedError && (err as any).code === '23505') {
        throw new ConflictException("มี email นี้แล้ว")
      }
      throw err;
    }
  }

  async login(body: LoginDto) {
    const checkUser = await this.userRespository.findOne({ where: { email: body.email } });
    if (!checkUser || !checkUser.passwordHash) {
      throw new UnauthorizedException('email หรือรหัสผ่านไม่ถูกต้อง')
    }
    const comparePassword = await compare(body.password, checkUser?.passwordHash)
    if (!comparePassword) {
      throw new UnauthorizedException('email หรือรหัสผ่านไม่ถูกต้อง')
    }

    const payload = {
      sub: checkUser.id,
      email: checkUser.email
    }

    const token = await this.jwtService.signAsync(payload)

    return { access_token: token }
  }
}
