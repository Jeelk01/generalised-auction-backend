import { Field, ObjectType } from "@nestjs/graphql";
import { BaseResponse } from "src/common/dto/base.response";
import { Player } from "../entities/player.entity";

@ObjectType()
export class BulkPlayerResponse extends BaseResponse {
     @Field(() => [Player])
     data?: Player[]
}    