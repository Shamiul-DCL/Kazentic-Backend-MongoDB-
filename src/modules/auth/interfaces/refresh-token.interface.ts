export interface RefreshTokenPayload {
    sub: string;
    type: "refresh";
}

export interface RefreshTokenRequestUser extends RefreshTokenPayload {
    refreshToken: string;
}