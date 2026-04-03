import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { randomUUID } from "crypto";
import { UserRole, USER_ROLE_VALUES } from "@/modules/user/enums";

export type UserDocument = HydratedDocument<User>;

@Schema({
    collection: "users",
    timestamps: true,
    versionKey: false,
})
export class User {
    @Prop({
        required: true,
        unique: true,
        default: () => randomUUID(),
    })
    id: string = "";

    @Prop({
        required: true,
        trim: true,
    })
    firstName: string = "";

    @Prop({
        required: true,
        trim: true,
    })
    lastName: string = "";

    @Prop({
        required: true,
        trim: true,
    })
    username: string = "";

    @Prop({
        required: true,
        trim: true,
    })
    phone: string = "";

    @Prop({
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    })
    email: string = "";

    @Prop({
        required: true,
        select: false,
    })
    password: string = "";

    @Prop({
        type: String,
        default: null,
        select: false,
    })
    hashedRefreshToken: string | null = null;

    @Prop()
    picture?: string;

    @Prop()
    teamName?: string;

    @Prop()
    organizationName?: string;

    @Prop({
        type: String,
        enum: USER_ROLE_VALUES,
        default: UserRole.PERSONAL,
        lowercase: true,
        trim: true,
    })
    role: UserRole = UserRole.PERSONAL;

    createdAt?: Date;
    updatedAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.set("toJSON", {
    versionKey: false,
    transform: (_doc, ret: any) => {
        delete ret._id;
        delete ret.password;
        delete ret.hashedRefreshToken;
        return ret;
    },
});

UserSchema.set("toObject", {
    versionKey: false,
    transform: (_doc, ret: any) => {
        delete ret._id;
        delete ret.password;
        delete ret.hashedRefreshToken;
        return ret;
    },
});