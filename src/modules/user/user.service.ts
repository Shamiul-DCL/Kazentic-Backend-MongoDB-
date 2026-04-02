import {
    Injectable,
    ConflictException,
    NotFoundException,
    InternalServerErrorException,
    Logger,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { FilterQuery, Model } from "mongoose";
import * as argon from "argon2";
import { User, UserDocument } from "./entities/user.entity";
import { CreateUserDto, UpdateUserDto } from "./dto/user.dto";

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
                role: dto.role || "personal",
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

    async findOneBy(options: any): Promise<UserDocument | null> {
        const filter = this.normalizeFilter(options);
        return this.userModel.findOne(filter).exec();
    }

    private normalizeFilter(options: any): FilterQuery<UserDocument> {
        if (!options) {
            return {};
        }

        if (options.where && typeof options.where === "object") {
            return options.where;
        }

        if (typeof options === "object") {
            return options;
        }

        return {};
    }
}