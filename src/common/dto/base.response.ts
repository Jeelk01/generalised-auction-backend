
import { Field, ObjectType, Int } from '@nestjs/graphql';

@ObjectType()
export class BaseResponse {
     @Field(() => Int)
     code: number;

     @Field(() => Boolean)
     success: boolean;

     @Field(() => String)
     message: string;
}
