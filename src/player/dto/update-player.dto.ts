
import { CreatePlayerInput } from './create-player.dto';
import { InputType, Field, Int, PartialType, ID } from '@nestjs/graphql';
import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsInt, Min } from 'class-validator';

@InputType()
export class UpdatePlayerInput extends PartialType(CreatePlayerInput) {
     @Field(() => ID)
     @IsString()
     @IsNotEmpty()
     _id: string;

     @Field(() => Int, { nullable: true })
     @IsInt()
     @Min(0)
     @IsOptional()
     soldPrice?: number;

     @Field(() => Boolean, { nullable: true })
     @IsBoolean()
     @IsOptional()
     isSold?: boolean;

     @Field(() => Boolean, { nullable: true })
     @IsBoolean()
     @IsOptional()
     isUnsold?: boolean;

     @Field(() => String, { nullable: true })
     @IsString()
     @IsOptional()
     teamId?: string;
}
