import {
    Body,
    Controller,
    Delete,
    ForbiddenException,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Patch,
    Post,
    UsePipes,
    ValidationPipe,
} from "@nestjs/common";
import { UsersService } from "./user.service";
import { CreateUserDto, UpdateUserDto } from "./dto/user.dto";
import {
    GetCurrentUser,
    Public,
    Roles,
} from "@/modules/auth/decorators";
import { AuthenticatedUser } from "@/modules/auth/interfaces";
import { UserRole } from "@/modules/user/enums";

@Controller("users")
@UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
export class UsersController {
    constructor(private readonly usersService: UsersService) {}

    @Public()
    @Post()
    create(@Body() dto: CreateUserDto) {
        return this.usersService.create(dto);
    }

    @Get("me")
    findMe(@GetCurrentUser("id") userId: string) {
        return this.usersService.findOne(userId);
    }

    @Roles(UserRole.TEAM, UserRole.ORGANIZATION)
    @Get()
    findAll() {
        return this.usersService.findAll();
    }

    @Get(":id")
    findOne(
        @Param("id") id: string,
        @GetCurrentUser() currentUser: AuthenticatedUser,
    ) {
        const isSelf = currentUser.id === id;
        const canReadOtherUsers = [UserRole.TEAM, UserRole.ORGANIZATION].includes(
            currentUser.role,
        );

        if (!isSelf && !canReadOtherUsers) {
            throw new ForbiddenException(
                "You do not have permission to view this user",
            );
        }

        return this.usersService.findOne(id);
    }

    @Patch(":id")
    update(
        @Param("id") id: string,
        @Body() dto: UpdateUserDto,
        @GetCurrentUser() currentUser: AuthenticatedUser,
    ) {
        const isSelf = currentUser.id === id;
        const isOrganization = currentUser.role === UserRole.ORGANIZATION;

        if (!isSelf && !isOrganization) {
            throw new ForbiddenException(
                "You do not have permission to update this user",
            );
        }

        const safeDto: UpdateUserDto = { ...dto };

        if (!isOrganization) {
            delete safeDto.role;
        }

        return this.usersService.update(id, safeDto);
    }

    @Roles(UserRole.ORGANIZATION)
    @Delete(":id")
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param("id") id: string) {
        return this.usersService.remove(id);
    }
}