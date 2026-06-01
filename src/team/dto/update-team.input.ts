import { CreateTeamInput } from './create-team.input';
import { InputType, Field, Int, PartialType } from '@nestjs/graphql';
import { IsNotEmpty, IsMongoId } from 'class-validator';

@InputType()
export class UpdateTeamInput extends PartialType(CreateTeamInput) {
     @Field(() => String)
     @IsNotEmpty()
     @IsMongoId()
     id: string;
}
