
import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { UserService } from './user.service';
import { User } from './entities/user.entity';
import { CreateUserInput } from './dto/create-user.input';
import { UpdateUserInput } from './dto/update-user.input';
import { BulkResetPasswordResponse } from './dto/bulk-reset-password.response';
import { ResetPasswordInput } from './dto/reset-password.input';
import { ConfigService } from '@nestjs/config';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Role } from './enums/role.enum';
import { ResetMyPasswordInput } from './dto/reset-my-password.input';
import { ResetMyPasswordResponse } from './dto/reset-my-password.response';

@Resolver(() => User)
export class UserResolver {
     constructor(private readonly userService: UserService, private readonly configService: ConfigService) { }

     @Mutation(() => User)
     @UseGuards(AuthGuard, RolesGuard)
     @Roles(Role.ADMIN)
     async createUser(@Args('createUserInput') createUserInput: CreateUserInput) {
          return await this.userService.create(createUserInput);
     }

     @Mutation(() => User)
     @UseGuards(AuthGuard, RolesGuard)
     @Roles(Role.ADMIN)
     async updateUser(@Args('updateUserInput') updateUserInput: UpdateUserInput) {
          return await this.userService.update(updateUserInput._id, updateUserInput);
     }

     @Mutation(() => User)
     @UseGuards(AuthGuard, RolesGuard)
     @Roles(Role.ADMIN)
     async removeUser(@Args('id', { type: () => ID }) id: string) {
          return await this.userService.remove(id);
     }

     @Query(() => User)
     @UseGuards(AuthGuard)
     async me(@CurrentUser() user: any) {
          return await this.userService.findById(user._id || user.sub);
     }

     @Query(() => [User], { name: 'users' })
     async findAll() {
          return await this.userService.findAll();
     }

     @Mutation(() => BulkResetPasswordResponse)
     @UseGuards(AuthGuard, RolesGuard)
     @Roles(Role.ADMIN)
     async bulkPasswordReset(@Args('input') input: ResetPasswordInput) {
          const data = await this.userService.bulkResetPassword(input.userIds, this.configService.get<string>('DEFAULT_PASSWORD') || 'apc@321')
          return data;
     }

     @UseGuards(AuthGuard)
     @Mutation(() => ResetMyPasswordResponse)
     async resetMyPassword(@CurrentUser() user: any, @Args('input') input: ResetMyPasswordInput) {
          const userId = user._id;

          return await this.userService.resetPassword(userId, input.oldPassword, input.newPassword)
     }

}
