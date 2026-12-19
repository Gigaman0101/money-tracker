import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { hash } from 'bcrypt'
import { User } from '../user/user.entity.js';
import { QueryFailedError, Repository } from 'typeorm';
import { RegisterDto } from './dto/register-dto.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRespository: Repository<User>
  ) { }

  async register(body: RegisterDto): Promise<User> {
    try {
      // const getEmail = await this.userRespository.findOne({ where: { email: body.email } })
      // if (getEmail) {
      //   // throw new ConflictException("มี email นี้แล้ว")
      // }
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
}
