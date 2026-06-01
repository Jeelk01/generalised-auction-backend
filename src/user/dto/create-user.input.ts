
import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty, IsString, IsEnum } from 'class-validator';
import { Role } from '../enums/role.enum';

@InputType()
export class CreateUserInput {
     @Field()
     @IsNotEmpty()
     @IsString()
     name: string;

     @Field()
     @IsNotEmpty()
     @IsString()
     rollNo: string;

     @Field()
     @IsNotEmpty()
     @IsString()
     password: string;

     @Field(() => Role, { defaultValue: Role.USER })
     @IsEnum(Role)
     role: Role;
}
