import { InputType, Field, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsString, IsInt, Min, IsMongoId, IsOptional } from 'class-validator';

@InputType()
export class CreateBidInput {
     @Field(() => Int)
     @IsNotEmpty()
     @IsString()
     bidNo: number;

     @Field(() => Int)
     @IsNotEmpty()
     @IsInt()
     @Min(0)
     bidValue: number;
}
