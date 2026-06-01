
import { Field, ID, ObjectType } from '@nestjs/graphql';
import { Prop, Schema } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@ObjectType({ isAbstract: true })
@Schema()
export class BaseEntity {
  @Field(() => ID)
  _id: Types.ObjectId;

  @Field()
  @Prop({ default: Date.now })
  createdAt: Date;

  @Field()
  @Prop({ default: Date.now })
  updatedAt: Date;
}
