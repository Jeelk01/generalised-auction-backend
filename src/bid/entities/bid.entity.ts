import { Field, Int, ObjectType } from "@nestjs/graphql";
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { BaseEntity } from "src/common/entities/base.entity";
import { Player } from "src/player/entities/player.entity";
import { Team } from "src/team/entities/team.entity";

export type BidDocument = HydratedDocument<Bid>

@ObjectType()
@Schema({ timestamps: true, versionKey: false })
export class Bid extends BaseEntity {
     @Field(() => Int)
     @Prop({ type: Number, required: true, unique: true })
     bidNo: number;

     @Field(() => Int)
     @Prop({ type: Number, required: true })
     bidValue: number;

}

export const BidSchema = SchemaFactory.createForClass(Bid);
