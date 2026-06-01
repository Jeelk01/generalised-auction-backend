
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { HashService } from '../hash/hash.service';
import { LoginInput } from './dto/login.input';
import { AuthResponse } from './dto/auth.response';
import { User } from '../user/entities/user.entity';

@Injectable()
export class AuthService {
     constructor(
          private userService: UserService,
          private hashService: HashService,
          private jwtService: JwtService,
     ) { }

     async validateUser(rollNo: string, pass: string): Promise<User | null> {
          const user = await this.userService.findByRollNo(rollNo);
          if (user && (await this.hashService.compare(pass, user.password))) {
               return user;
          }
          return null;
     }

     async validateUserById(userId: string): Promise<User | null> {
          const user = await this.userService.findById(userId);
          if (!user) {
               throw new UnauthorizedException('User not found');
          }
          return user;
     }

     async login(loginInput: LoginInput): Promise<AuthResponse> {
          const user = await this.validateUser(loginInput.rollNo, loginInput.password);
          if (!user) {
               throw new UnauthorizedException('Invalid credentials');
          }
          const payload = { sub: user._id, rollNo: user.rollNo, role: user.role };
          return {
               accessToken: await this.jwtService.signAsync(payload),
               user,
               code: 200,
               success: true,
               message: 'Login successful',
          };
     }
}
