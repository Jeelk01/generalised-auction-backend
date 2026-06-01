import { InputType, Field, Int } from "@nestjs/graphql";
import { IsString, IsNotEmpty, IsOptional, IsUrl, IsInt, Min, IsBoolean, IsObject } from 'class-validator';
import { GraphQLJSON } from "graphql-type-json";

@InputType()
export class CreatePlayerInput {
     @Field(() => String)
     @IsString()
     @IsNotEmpty()
     rollNo: string;

     @Field(() => String)
     @IsString()
     @IsNotEmpty()
     name: string;

     @Field(() => String, { nullable: true })
     @IsString()
     @IsUrl()
     @IsOptional()
     url?: string;

     @Field(() => Int, { nullable: true })
     @IsInt()
     @Min(0)
     @IsOptional()
     basePrice?: number;

     @Field(() => GraphQLJSON, { nullable: true })
     @IsObject()
     @IsOptional()
     stats?: Record<string, any>;
}