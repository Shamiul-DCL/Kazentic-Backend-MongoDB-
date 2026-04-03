import {
    ConflictException,
    Injectable,
    InternalServerErrorException,
    Logger,
    NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { FilterQuery, Model } from "mongoose";
import * as argon from "argon2";
import { User, UserDocument } from "./entities/user.entity";
import { CreateUserDto, UpdateUserDto } from "./dto/user.dto";
import { UserRole } from "@/modules/user/enums";

@Injectable()
export class UsersService {
    private readonly logger = new Logger(UsersService.name);

    constructor(
        @InjectModel(User.name)
        private readonly userModel: Model<UserDocument>,
    ) {}

    async create(dto: CreateUserDto): Promise<UserDocument> {
        try {
            const normalizedEmail = dto.email.toLowerCase().trim();

            const exists = await this.userModel.exists({
                email: normalizedEmail,
            });

            if (exists) {
                throw new ConflictException("User with this email already exists");
            }

            const hashedPassword = await argon.hash(dto.password);

            const createdUser = await this.userModel.create({
                firstName: dto.firstName,
                lastName: dto.lastName,
                username: dto.username,
                phone: dto.phone,
                email: normalizedEmail,
                password: hashedPassword,
                picture: dto.picture,
                teamName: dto.teamName,
                organizationName: dto.organizationName,
                role: dto.role ?? UserRole.PERSONAL,
            });

            return createdUser;
        } catch (error: any) {
            this.logger.error("Create user failed", error?.stack || error);

            if (error instanceof ConflictException) {
                throw error;
            }

            if (error?.code === 11000) {
                if (error?.keyPattern?.email) {
                    throw new ConflictException("User with this email already exists");
                }

                if (error?.keyPattern?.id) {
                    throw new ConflictException("Generated user id conflicted. Try again.");
                }

                throw new ConflictException("Duplicate value found");
            }

            throw new InternalServerErrorException("Failed to create user");
        }
    }

    async findAll(): Promise<UserDocument[]> {
        return this.userModel.find().sort({ createdAt: -1 }).exec();
    }

    async findOne(id: string): Promise<UserDocument> {
        const user = await this.userModel.findOne({ id }).exec();

        if (!user) {
            throw new NotFoundException("User not found");
        }

        return user;
    }

    async update(id: string, dto: UpdateUserDto): Promise<UserDocument> {
        try {
            await this.findOne(id);

            const updateData: Partial<UpdateUserDto> = { ...dto };

            if (dto.email) {
                const normalizedEmail = dto.email.toLowerCase().trim();

                const emailTaken = await this.userModel.exists({
                    email: normalizedEmail,
                    id: { $ne: id },
                });

                if (emailTaken) {
                    throw new ConflictException("Email already in use");
                }

                updateData.email = normalizedEmail;
            }

            if (dto.password) {
                updateData.password = await argon.hash(dto.password);
            }

            const updatedUser = await this.userModel
                .findOneAndUpdate({ id }, updateData, {
                    new: true,
                    runValidators: true,
                })
                .exec();

            if (!updatedUser) {
                throw new NotFoundException("User not found");
            }

            return updatedUser;
        } catch (error: any) {
            this.logger.error("Update user failed", error?.stack || error);

            if (
                error instanceof ConflictException ||
                error instanceof NotFoundException
            ) {
                throw error;
            }

            if (error?.code === 11000) {
                throw new ConflictException("Email already in use");
            }

            throw new InternalServerErrorException("Failed to update user");
        }
    }

    async remove(id: string): Promise<void> {
        const deletedUser = await this.userModel.findOneAndDelete({ id }).exec();

        if (!deletedUser) {
            throw new NotFoundException("User not found");
        }
    }

    async findOneBy(options: unknown): Promise<UserDocument | null> {
        const filter = this.normalizeFilter(options);
        return this.userModel.findOne(filter).exec();
    }

    async findAuthUserByEmail(email: string): Promise<UserDocument | null> {
        return this.userModel
            .findOne({ email: email.toLowerCase().trim() })
            .select("+password +hashedRefreshToken")
            .exec();
    }

    async findAuthUserById(id: string): Promise<UserDocument | null> {
        return this.userModel
            .findOne({ id })
            .select("+password +hashedRefreshToken")
            .exec();
    }

    async updateRefreshTokenHash(
        userId: string,
        refreshToken: string,
    ): Promise<void> {
        const hashedRefreshToken = await argon.hash(refreshToken);

        await this.userModel
            .updateOne(
                { id: userId },
                {
                    $set: {
                        hashedRefreshToken,
                    },
                },
            )
            .exec();
    }

    async clearRefreshToken(userId: string): Promise<void> {
        await this.userModel
            .updateOne(
                { id: userId },
                {
                    $set: {
                        hashedRefreshToken: null,
                    },
                },
            )
            .exec();
    }

    async updatePasswordHash(userId: string, password: string): Promise<void> {
        const hashedPassword = await argon.hash(password);

        await this.userModel
            .updateOne(
                { id: userId },
                {
                    $set: {
                        password: hashedPassword,
                        hashedRefreshToken: null,
                    },
                },
            )
            .exec();
    }

    private normalizeFilter(options: unknown): FilterQuery<UserDocument> {
        if (!options) {
            return {};
        }

        if (
            typeof options === "object" &&
            options !== null &&
            "where" in options &&
            typeof (options as { where?: unknown }).where === "object"
        ) {
            return (options as { where: FilterQuery<UserDocument> }).where;
        }

        if (typeof options === "object") {
            return options as FilterQuery<UserDocument>;
        }

        return {};
    }
}