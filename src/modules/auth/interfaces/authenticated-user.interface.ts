export interface AuthenticatedUser {
    id: string;
    email: string;
    role: string;
    firstName: string;
    lastName: string;
    username: string;
    picture?: string;
    teamName?: string;
    organizationName?: string;
}