
import { Field, ObjectType, HideField } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { BaseEntity } from '../../common/entities/base.entity';
import { Role } from '../enums/role.enum';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>

@ObjectType()
@Schema({ timestamps: true, versionKey: false })
export class User extends BaseEntity {
     @Field()
     @Prop({ required: true })
     name: string;

     @Field()
     @Prop({ required: true, unique: true })
     rollNo: string;

     @Field(() => Role)
     @Prop({ default: Role.USER, enum: Role })
     role: Role;

     @HideField()
     @Prop({ required: true, select: false })
     password: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
