
import { Field, InputType } from '@nestjs/graphql';
import { IsNotEmpty, IsString } from 'class-validator';

@InputType()
export class LoginInput {
     @Field()
     @IsNotEmpty()
     @IsString()
     rollNo: string;

     @Field()
     @IsNotEmpty()
     @IsString()
     password: string;
}
