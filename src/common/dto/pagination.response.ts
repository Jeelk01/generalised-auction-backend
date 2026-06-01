import { Field, ObjectType, Int } from '@nestjs/graphql';
import { BaseResponse } from './base.response';
import { Type } from '@nestjs/common';

export function Paginated<T>(classRef: Type<T>): Type<any> {
     @ObjectType({ isAbstract: true })
     abstract class PaginatedType extends BaseResponse {
          @Field(() => Int)
          currentPage: number;

          @Field(() => Int)
          totalPages: number;

          @Field(() => Int)
          limit: number;

          @Field(() => Int)
          totalItems: number;

          @Field(() => [classRef], { nullable: true })
          data?: T[];
     }

     return PaginatedType as Type<any>;
}
