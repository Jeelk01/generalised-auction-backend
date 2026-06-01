import { Field, Int, ObjectType } from "@nestjs/graphql";
import { BaseResponse } from "src/common/dto/base.response";

@ObjectType()
export class BulkResetPasswords {
     @Field(() => Int)
     successCount: number;

     @Field(() => Int)
     failedCount: number;

     @Field(() => [String])
     success: string[];

     @Field(() => [String])
     failed: string[];
}

@ObjectType()
export class BulkResetPasswordResponse extends BaseResponse {
     @Field(() => BulkResetPasswords)
     data: BulkResetPasswords;
}