import { AuthTokenDto, UserDto } from "tweeter-shared";

export interface AuthTokenDao {
  login(user: UserDto, token: string, timestamp: number): Promise<void>;
  logout(token: string): Promise<void>;
  renewToken(token: string): Promise<void>;
  getToken(token: string): Promise<[AuthTokenDto | null, UserDto | null]>;
}
