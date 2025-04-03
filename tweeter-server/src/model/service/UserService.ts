import { AuthToken, AuthTokenDto, UserDto } from "tweeter-shared";
import { Buffer } from "buffer";
import { UserDao } from "../dao/UserDao";
import { FollowDao } from "../dao/FollowDao";
import { AuthTokenDao } from "../dao/AuthTokenDao";
import { Service } from "./Service";
import bcryptjs from "bcryptjs";
import { S3Dao } from "../dao/S3Dao";
export class UserService extends Service {
  private readonly userDao: UserDao;
  private readonly followDao: FollowDao;
  private readonly authTokenDao: AuthTokenDao;
  private readonly s3Dao: S3Dao;

  constructor() {
    super();
    this.userDao = this.daoFactory.userDao;
    this.followDao = this.daoFactory.followDao;
    this.authTokenDao = this.daoFactory.authTokenDao;
    this.s3Dao = this.daoFactory.s3Dao;
  }

  public async getIsFollowerStatus(
    token: string,
    user: UserDto,
    selectedUser: UserDto
  ): Promise<boolean> {
    await this.validateToken(token);
    return await this.followDao.isFollower(user, selectedUser);
  }

  public async getFolloweeCount(token: string, user: UserDto): Promise<number> {
    await this.validateToken(token);
    return await this.followDao.getFolloweeCount(user);
  }

  public async getFollowerCount(token: string, user: UserDto): Promise<number> {
    await this.validateToken(token);
    return await this.followDao.getFollowerCount(user);
  }

  public async follow(
    token: string,
    userToFollow: UserDto
  ): Promise<[followerCount: number, followeeCount: number]> {
    const [, user] = await this.validateToken(token);
    if (user === null) {
      throw new Error("[Bad Request] Unauthorized");
    }
    await this.followDao.follow(user, userToFollow);

    const followerCount = await this.getFollowerCount(token, userToFollow);
    const followeeCount = await this.getFolloweeCount(token, userToFollow);
    return [followerCount, followeeCount];
  }

  public async unfollow(
    token: string,
    userToUnfollow: UserDto
  ): Promise<[followerCount: number, followeeCount: number]> {
    const [, user] = await this.validateToken(token);
    if (user === null) {
      throw new Error("[Bad Request] Unauthorized");
    }
    await this.followDao.unfollow(user, userToUnfollow);
    const followerCount = await this.getFollowerCount(token, userToUnfollow);
    const followeeCount = await this.getFolloweeCount(token, userToUnfollow);
    return [followerCount, followeeCount];
  }

  public async getUser(token: string, alias: string): Promise<UserDto | null> {
    await this.validateToken(token);
    const cleanAlias = this.cleanAlias(alias);
    const result = await this.userDao.getUser(cleanAlias);
    if (result === null) {
      throw new Error("[Bad Request] User not found");
    }
    return result[0];
  }

  public async register(
    firstName: string,
    lastName: string,
    alias: string,
    password: string,
    userImageBytes: Uint8Array,
    imageFileExtension: string
  ): Promise<[UserDto, AuthTokenDto]> {
    const saltHashedPassword = await bcryptjs.hash(
      password,
      await bcryptjs.genSalt(8)
    );
    const userImageBytesString = Buffer.from(userImageBytes).toString("base64");
    const imageUrl = await this.s3Dao.putImage(
      alias,
      imageFileExtension,
      userImageBytesString
    );
    const user = await this.userDao.register(
      firstName,
      lastName,
      alias,
      saltHashedPassword,
      imageUrl
    );

    if (user === null) {
      throw new Error("[Bad Request] Unable to register user");
    }
    const authToken = AuthToken.Generate().dto;
    await this.authTokenDao.login(user, authToken.token, authToken.timestamp);
    return [user, authToken];
  }

  public async login(
    alias: string,
    password: string
  ): Promise<[UserDto, AuthTokenDto]> {
    const result = await this.userDao.login(alias, password);
    if (result === null) {
      throw new Error("[Bad Request] Invalid alias or password");
    }

    const isPasswordValid = await bcryptjs.compare(password, result[1]);
    if (!isPasswordValid) {
      throw new Error("[Bad Request] Invalid alias or password");
    }

    const authToken = AuthToken.Generate().dto;
    await this.authTokenDao.login(
      result[0],
      authToken.token,
      authToken.timestamp
    );
    return [result[0], authToken];
  }

  public async logout(token: string): Promise<void> {
    await this.validateToken(token);
    await this.authTokenDao.logout(token);
  }

  private cleanAlias(alias: string): string {
    const atIndex = alias.indexOf("@");
    if (atIndex !== -1) {
      alias = alias.substring(atIndex + 1);
    }

    const slashIndex = alias.lastIndexOf("/");
    if (slashIndex !== -1) {
      alias = alias.substring(slashIndex + 1);
    }

    return alias;
  }
}
