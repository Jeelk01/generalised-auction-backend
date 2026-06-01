
import { Field, InputType, Int } from '@nestjs/graphql';
import { IsInt, Min, IsOptional } from 'class-validator';

@InputType()
export class PaginationInput {
     @Field(() => Int, { defaultValue: 1 })
     @IsInt()
     @Min(1)
     page: number;

     @Field(() => Int, { defaultValue: 10 })
     @IsInt()
     @Min(1)
     limit: number;
}
