import { UserDto } from "tweeter-shared";

export interface UserDao {
  getUser(alias: string): Promise<[UserDto, string] | null>;
  register(
    firstName: string,
    lastName: string,
    alias: string,
    passHash: string,
    imageUrl: string
  ): Promise<UserDto | null>;
  login(alias: string, passHash: string): Promise<[UserDto, string] | null>;
}
