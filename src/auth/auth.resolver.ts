
import { Resolver, Mutation, Args, Query } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from './guards/auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';
import { AuthService } from './auth.service';
import { AuthResponse } from './dto/auth.response';
import { LoginInput } from './dto/login.input';

@Resolver()
export class AuthResolver {
     constructor(private readonly authService: AuthService) { }

     @Mutation(() => AuthResponse)
     login(@Args('loginInput') loginInput: LoginInput) {
          return this.authService.login(loginInput);
     }

     @Query(() => User)
     @UseGuards(AuthGuard)
     async whoAmI(@CurrentUser() user: any) {
          return this.authService.validateUserById(user.sub);
     }
}
