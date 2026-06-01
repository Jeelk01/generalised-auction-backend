import { Field, Int, ObjectType } from "@nestjs/graphql";
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { BaseEntity } from "src/common/entities/base.entity";
import { Player } from "src/player/entities/player.entity";
import { Team } from "src/team/entities/team.entity";

@ObjectType()
export class BidHistory {
     @Field(() => Team)
     team: Team;

     @Field(() => Int)
     amount: number;

     @Field(() => Date)
     timestamp: Date;
}

export type BidLogDocument = HydratedDocument<BidLog>

@ObjectType()
@Schema({ timestamps: true, versionKey: false })
export class BidLog extends BaseEntity {
     @Field(() => Player)
     @Prop({ type: Types.ObjectId, ref: 'Player', required: true })
     player: Player;

     @Field(() => Team, { nullable: true })
     @Prop({ type: Types.ObjectId, ref: 'Team', default: null })
     team?: Team; // Sold to

     @Field(() => Date, { nullable: true })
     @Prop({ type: Date })
     startTime?: Date;

     @Field(() => Date, { nullable: true })
     @Prop({ type: Date })
     endTime?: Date;

     @Field(() => Int, { nullable: true })
     @Prop({ type: Number, default: 0 })
     soldPrice?: number;

     @Field(() => String, { defaultValue: 'PENDING' })
     @Prop({ type: String, enum: ['PENDING', 'ONGOING', 'SOLD', 'UNSOLD'], default: 'PENDING' })
     status: string;

     @Field(() => [BidHistory], { nullable: true })
     @Prop({ type: [{ team: { type: Types.ObjectId, ref: 'Team' }, amount: Number, timestamp: Date }], default: [] })
     bids: BidHistory[];
}



export const BidLogSchema = SchemaFactory.createForClass(BidLog);
