
import { Field, ObjectType } from '@nestjs/graphql';
import { BaseResponse } from '../../common/dto/base.response';
import { User } from '../../user/entities/user.entity';

@ObjectType()
export class AuthResponse extends BaseResponse {
     @Field({ nullable: true })
     accessToken?: string;

     @Field(() => User, { nullable: true })
     user?: User;
}
