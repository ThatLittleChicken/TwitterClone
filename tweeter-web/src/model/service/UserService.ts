import { AuthToken, User } from "tweeter-shared";
import { ServerFacade } from "../network/ServerFacade";
import { Buffer } from "buffer";

export class UserService {
  private serverFacade: ServerFacade;

  constructor() {
    this.serverFacade = new ServerFacade();
  }

  public async getIsFollowerStatus(
    authToken: AuthToken,
    user: User,
    selectedUser: User
  ): Promise<boolean> {
    return this.serverFacade.getIsFollowerStatus({
      token: authToken.token,
      user: user.dto,
      selectedUser: selectedUser.dto,
    });
  }

  public async getFolloweeCount(
    authToken: AuthToken,
    user: User
  ): Promise<number> {
    return this.serverFacade.getFollowCount(
      {
        token: authToken.token,
        user: user.dto,
      },
      "followee"
    );
  }

  public async getFollowerCount(
    authToken: AuthToken,
    user: User
  ): Promise<number> {
    return this.serverFacade.getFollowCount(
      {
        token: authToken.token,
        user: user.dto,
      },
      "follower"
    );
  }

  public async follow(
    authToken: AuthToken,
    userToFollow: User
  ): Promise<[followerCount: number, followeeCount: number]> {
    return this.serverFacade.followUnfollow(
      {
        token: authToken.token,
        userToFollowUnfollow: userToFollow.dto,
      },
      "follow"
    );
  }

  public async unfollow(
    authToken: AuthToken,
    userToUnfollow: User
  ): Promise<[followerCount: number, followeeCount: number]> {
    return this.serverFacade.followUnfollow(
      {
        token: authToken.token,
        userToFollowUnfollow: userToUnfollow.dto,
      },
      "unfollow"
    );
  }

  public async getUser(
    authToken: AuthToken,
    alias: string
  ): Promise<User | null> {
    return this.serverFacade.getUser({
      token: authToken.token,
      alias,
    });
  }

  public async register(
    firstName: string,
    lastName: string,
    alias: string,
    password: string,
    userImageBytes: Uint8Array,
    imageFileExtension: string
  ): Promise<[User, AuthToken]> {
    const imageStringBase64: string =
      Buffer.from(userImageBytes).toString("base64");
    return await this.serverFacade.register({
      firstName,
      lastName,
      alias,
      password,
      imageStringBase64,
      imageFileExtension,
    });
  }

  public async login(
    alias: string,
    password: string
  ): Promise<[User, AuthToken]> {
    const [user, authToken] = await this.serverFacade.login({
      alias: alias,
      password: password,
    });
    return [user, authToken];
  }

  public async logout(authToken: AuthToken): Promise<void> {
    await this.serverFacade.logout({
      token: authToken.token,
    });
  }
}
