import { CreateBidInput } from './create-bid.input';
import { InputType, Field, Int, PartialType, ID } from '@nestjs/graphql';
import { IsNotEmpty, IsMongoId } from 'class-validator';

@InputType()
export class UpdateBidInput extends PartialType(CreateBidInput) {
     @Field(() => ID)
     @IsNotEmpty()
     @IsMongoId()
     id: string;
}
