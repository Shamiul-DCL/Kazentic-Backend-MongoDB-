import { UserRole } from "@/modules/user/enums";

export interface AccessTokenPayload {
    sub: string;
    email: string;
    role: UserRole;
    type: "access";
}