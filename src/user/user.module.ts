
import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UserService } from './user.service';
import { UserResolver } from './user.resolver';
import { User, UserSchema } from './entities/user.entity';
import { AuthModule } from 'src/auth/auth.module';

@Module({
     imports: [
          MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
          forwardRef(() => AuthModule),
     ],
     providers: [UserResolver, UserService],
     exports: [UserService],
})
export class UserModule { }
