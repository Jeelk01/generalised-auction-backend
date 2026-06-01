import { Field, InputType } from "@nestjs/graphql";
import { IsAlphanumeric, IsNotEmpty } from "class-validator";

@InputType()
export class ResetMyPasswordInput {
     @IsNotEmpty()
     @IsAlphanumeric()
     @Field(() => String)
     oldPassword: string;

     @IsNotEmpty()
     @IsAlphanumeric()
     @Field(() => String)
     newPassword: string;
}