import {
    IsEmail,
    IsEnum,
    IsNotEmpty,
    IsOptional,
    IsString,
    MinLength,
} from "class-validator";
import { UserRole } from "@/modules/user/enums";

export class CreateUserDto {
    @IsNotEmpty()
    @IsString()
    firstName: string = "";

    @IsNotEmpty()
    @IsString()
    lastName: string = "";

    @IsNotEmpty()
    @IsString()
    username: string = "";

    @IsNotEmpty()
    @IsString()
    phone: string = "";

    @IsNotEmpty()
    @IsEmail()
    email: string = "";

    @IsNotEmpty()
    @MinLength(6)
    password: string = "";

    @IsOptional()
    @IsString()
    picture?: string;

    @IsOptional()
    @IsString()
    teamName?: string;

    @IsOptional()
    @IsString()
    organizationName?: string;

    @IsOptional()
    @IsEnum(UserRole)
    role?: UserRole;
}

export class UpdateUserDto {
    @IsOptional()
    @IsString()
    firstName?: string;

    @IsOptional()
    @IsString()
    lastName?: string;

    @IsOptional()
    @IsString()
    username?: string;

    @IsOptional()
    @IsString()
    phone?: string;

    @IsOptional()
    @IsEmail()
    email?: string;

    @IsOptional()
    @MinLength(6)
    password?: string;

    @IsOptional()
    @IsString()
    picture?: string;

    @IsOptional()
    @IsString()
    teamName?: string;

    @IsOptional()
    @IsString()
    organizationName?: string;

    @IsOptional()
    @IsEnum(UserRole)
    role?: UserRole;
}