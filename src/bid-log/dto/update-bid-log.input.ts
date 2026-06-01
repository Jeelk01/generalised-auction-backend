import { CreateBidLogInput } from './create-bid-log.input';
import { InputType, Field, Int, PartialType } from '@nestjs/graphql';
import { IsNotEmpty, IsMongoId, IsOptional, IsEnum, Min } from 'class-validator';

@InputType()
export class UpdateBidLogInput extends PartialType(CreateBidLogInput) {
     @Field(() => String)
     @IsNotEmpty()
     @IsMongoId()
     id: string;

     @Field(() => String, { nullable: true })
     @IsOptional()
     @IsMongoId()
     teamId?: string; // Sold to

     @Field(() => Int, { nullable: true })
     @IsOptional()
     @Min(0)
     soldPrice?: number;

     @Field(() => Date, { nullable: true })
     @IsOptional()
     startTime?: Date;

     @Field(() => Date, { nullable: true })
     @IsOptional()
     endTime?: Date;
}
