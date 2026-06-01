import { Field, Int, ObjectType, HideField } from "@nestjs/graphql";
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { GraphQLJSON } from "graphql-type-json";
import { HydratedDocument, Types } from "mongoose";
import { BaseEntity } from "src/common/entities/base.entity";
import { Player } from "src/player/entities/player.entity";

export type TeamDocument = HydratedDocument<Team>

@ObjectType()
@Schema({ timestamps: true, versionKey: false })
export class Team extends BaseEntity {
     @Field(() => String)
     @Prop({ type: String, required: true, unique: true, trim: true })
     name: string;

     @Field(() => String, { nullable: true })
     @Prop({ type: String })
     slogan?: string;

     @Field(() => String, { nullable: true })
     @Prop({ type: String })
     url?: string;

     @Field(() => Int)
     @Prop({ type: Number, required: true, default: 0 })
     purse: number;

     @Field(() => [Player], { nullable: true })
     @Prop({ type: [{ type: Types.ObjectId, ref: 'Player' }], default: [] })
     players: Types.ObjectId[];

     @Field(() => GraphQLJSON, { nullable: true })
     @Prop({ type: Object, default: {} })
     metaData?: Record<string, any>;

     @HideField()
     @Prop({ select: false })
     password: string;
}

export const TeamSchema = SchemaFactory.createForClass(Team);
