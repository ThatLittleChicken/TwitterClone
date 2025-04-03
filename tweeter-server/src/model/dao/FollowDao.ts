import { DataPage, Follow, UserDto } from "tweeter-shared";

export interface FollowDao {
  getFollowers(followeeAlias: string): Promise<string[]>;
  getFolloweeCount(user: UserDto): Promise<number>;
  getFollowerCount(user: UserDto): Promise<number>;
  follow(user: UserDto, followee: UserDto): Promise<void>;
  unfollow(user: UserDto, followee: UserDto): Promise<void>;
  isFollower(user: UserDto, selectedUser: UserDto): Promise<boolean>;
  getPageOfFollowees(
    followerAlias: string,
    pageSize: number,
    lastFollowee: UserDto | null
  ): Promise<[UserDto[], boolean]>;
  getPageOfFollowers(
    followeeAlias: string,
    pageSize: number,
    lastFollower: UserDto | null
  ): Promise<[UserDto[], boolean]>;
}
