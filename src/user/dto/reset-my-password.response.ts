import { ObjectType } from "@nestjs/graphql";
import { BaseResponse } from "src/common/dto/base.response";

@ObjectType()
export class ResetMyPasswordResponse extends BaseResponse { }