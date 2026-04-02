import {
    Body,
    Controller,
    Delete,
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
import { GetCurrentUser, Public } from "@/modules/auth/decorators";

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

    @Get()
    findAll() {
        return this.usersService.findAll();
    }

    @Get(":id")
    findOne(@Param("id") id: string) {
        return this.usersService.findOne(id);
    }

    @Patch(":id")
    update(@Param("id") id: string, @Body() dto: UpdateUserDto) {
        return this.usersService.update(id, dto);
    }

    @Delete(":id")
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param("id") id: string) {
        return this.usersService.remove(id);
    }
}