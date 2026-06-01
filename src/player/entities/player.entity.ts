import { Field, Int, ObjectType } from "@nestjs/graphql";
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { GraphQLJSON } from "graphql-type-json";
import { HydratedDocument, Types } from "mongoose";
import { BaseEntity } from "src/common/entities/base.entity";
import { Team } from "src/team/entities/team.entity";

export type PlayerDocument = HydratedDocument<Player>

@ObjectType()
@Schema({ timestamps: true, versionKey: false })
export class Player extends BaseEntity {
     @Field(() => String)
     @Prop({ type: String, required: true, unique: true })
     rollNo: string;

     @Field(() => String)
     @Prop({ type: String, required: true, trim: true })
     name: string;

     @Field(() => String, { nullable: true })
     @Prop({ type: String, default: null })
     url?: string;

     @Field(() => Int)
     @Prop({ type: Number, required: true, default: 0 })
     basePrice: number;

     @Field(() => Int)
     @Prop({ type: Number, required: true, default: -1 })
     soldPrice: number;

     @Field(() => Boolean)
     @Prop({ type: Boolean, default: false })
     isSold: boolean;

     @Field(() => Boolean)
     @Prop({ type: Boolean, default: false })
     isUnsold: boolean;

     @Field(() => GraphQLJSON)
     @Prop({ type: Object, default: {} })
     stats?: Record<string, any> | {}

     @Prop({ type: Types.ObjectId, default: null })
     teamRef: Types.ObjectId;

     @Field(() => Team, { nullable: true })
     team?: Team | null
}

export const PlayerSchema = SchemaFactory.createForClass(Player);

