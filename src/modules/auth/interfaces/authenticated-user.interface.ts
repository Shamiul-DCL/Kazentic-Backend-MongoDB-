import { UserRole } from "@/modules/user/enums";

export interface AuthenticatedUser {
    id: string;
    email: string;
    role: UserRole;
    firstName: string;
    lastName: string;
    username: string;
    picture?: string;
    teamName?: string;
    organizationName?: string;
}