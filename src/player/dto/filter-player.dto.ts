import { InputType, Field, Int } from '@nestjs/graphql';
import { IsString, IsOptional, IsBoolean, IsInt, Min } from 'class-validator';

@InputType()
export class FilterPlayerInput {
     @Field(() => String, { nullable: true })
     @IsString()
     @IsOptional()
     search?: string;

     @Field(() => Boolean, { nullable: true })
     @IsBoolean()
     @IsOptional()
     isSold?: boolean;

     @Field(() => Boolean, { nullable: true })
     @IsBoolean()
     @IsOptional()
     isUnsold?: boolean;

     @Field(() => Int, { nullable: true })
     @IsInt()
     @Min(0)
     @IsOptional()
     minPrice?: number;

     @Field(() => Int, { nullable: true })
     @IsInt()
     @Min(0)
     @IsOptional()
     maxPrice?: number;

     @Field(() => String, { nullable: true })
     @IsString()
     @IsOptional()
     teamId?: string;
}
