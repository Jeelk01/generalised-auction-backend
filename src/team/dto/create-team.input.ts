import { InputType, Field, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsString, IsOptional, IsInt, Min } from 'class-validator';
import { GraphQLJSONObject } from 'graphql-type-json';

@InputType()
export class CreateTeamInput {
     @Field(() => String)
     @IsNotEmpty()
     @IsString()
     name: string;

     @Field(() => String, { nullable: true })
     @IsOptional()
     @IsString()
     slogan?: string;

     @Field(() => String, { nullable: true })
     @IsOptional()
     @IsString()
     url?: string;

     @Field(() => Int, { defaultValue: 0 })
     @IsOptional()
     @IsInt()
     @Min(0)
     balance?: number;

     @Field(() => GraphQLJSONObject, { nullable: true })
     @IsOptional()
     metaData?: Record<string, any>;

     @Field(() => String)
     @IsNotEmpty()
     @IsString()
     password: string;
}
