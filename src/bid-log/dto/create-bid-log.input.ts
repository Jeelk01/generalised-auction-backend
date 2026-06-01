import { InputType, Field, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsMongoId, IsEnum, IsOptional, IsDate } from 'class-validator';

@InputType()
export class CreateBidLogInput {
     @Field(() => String)
     @IsNotEmpty()
     @IsMongoId()
     playerId: string;

     @Field(() => String, { defaultValue: 'PENDING' })
     @IsOptional()
     @IsEnum(['PENDING', 'ONGOING', 'SOLD', 'UNSOLD'])
     status?: string;
}
