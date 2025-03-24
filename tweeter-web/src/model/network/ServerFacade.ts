import {
  AuthToken,
  FollowCountRequest,
  FollowCountResponse,
  FollowUnfollowRequest,
  FollowUnfollowResponse,
  GetUserRequest,
  GetUserResponse,
  IsFollowerStatusRequest,
  IsFollowerStatusResponse,
  LoginRequest,
  LoginResponse,
  LogoutRequest,
  LogoutResponse,
  PagedStatusItemsRequest,
  PagedStatusItemsResponse,
  PagedUserItemRequest,
  PagedUserItemResponse,
  PostStatusRequest,
  PostStatusResponse,
  RegisterRequest,
  RegisterResponse,
  Status,
  User,
} from "tweeter-shared";
import { ClientCommunicator } from "./ClientCommunicator";

export class ServerFacade {
  private SERVER_URL =
    "https://ldua8pe76c.execute-api.us-east-1.amazonaws.com/dev";

  private clientCommunicator = new ClientCommunicator(this.SERVER_URL);

  public async getMoreFollowees(
    request: PagedUserItemRequest
  ): Promise<[User[], boolean]> {
    const response = await this.clientCommunicator.doPost<
      PagedUserItemRequest,
      PagedUserItemResponse
    >(request, "/followee/list");

    // Convert the UserDto array returned by ClientCommunicator to a User array
    const items: User[] | null =
      response.success && response.items
        ? response.items.map((dto) => User.fromDto(dto) as User)
        : null;

    // Handle errors
    if (response.success) {
      if (items == null) {
        throw new Error(`No followees found`);
      } else {
        return [items, response.hasMore];
      }
    } else {
      console.error(response);
      throw new Error(response.message ?? "Unknown error");
    }
  }

  public async getMoreFollowers(
    request: PagedUserItemRequest
  ): Promise<[User[], boolean]> {
    const response = await this.clientCommunicator.doPost<
      PagedUserItemRequest,
      PagedUserItemResponse
    >(request, "/follower/list");

    const items: User[] | null =
      response.success && response.items
        ? response.items.map((dto) => User.fromDto(dto) as User)
        : null;

    if (response.success) {
      if (items == null) {
        throw new Error(`No followers found`);
      } else {
        return [items, response.hasMore];
      }
    } else {
      console.error(response);
      throw new Error(response.message ?? "Unknown error");
    }
  }

  public async getMoreFeedItems(
    request: PagedStatusItemsRequest
  ): Promise<[Status[], boolean]> {
    const response = await this.clientCommunicator.doPost<
      PagedStatusItemsRequest,
      PagedStatusItemsResponse
    >(request, "/feed/list");

    const items: Status[] | null =
      response.success && response.items
        ? response.items.map((dto) => Status.fromDto(dto) as Status)
        : null;

    if (response.success) {
      if (items == null) {
        throw new Error(`No feed items found`);
      } else {
        return [items, response.hasMore];
      }
    } else {
      console.error(response);
      throw new Error(response.message ?? "Unknown error");
    }
  }

  public async getMoreStoryItems(
    request: PagedStatusItemsRequest
  ): Promise<[Status[], boolean]> {
    const response = await this.clientCommunicator.doPost<
      PagedStatusItemsRequest,
      PagedStatusItemsResponse
    >(request, "/story/list");

    const items: Status[] | null =
      response.success && response.items
        ? response.items.map((dto) => Status.fromDto(dto) as Status)
        : null;

    if (response.success) {
      if (items == null) {
        throw new Error(`No story items found`);
      } else {
        return [items, response.hasMore];
      }
    } else {
      console.error(response);
      throw new Error(response.message ?? "Unknown error");
    }
  }

  public async postStatus(request: PostStatusRequest): Promise<boolean> {
    const response = await this.clientCommunicator.doPost<
      PostStatusRequest,
      PostStatusResponse
    >(request, "/status");

    if (response.success) {
      return true;
    } else {
      console.error(response);
      throw new Error(response.message ?? "Unknown error");
    }
  }

  public async getIsFollowerStatus(
    request: IsFollowerStatusRequest
  ): Promise<boolean> {
    const response = await this.clientCommunicator.doPost<
      IsFollowerStatusRequest,
      IsFollowerStatusResponse
    >(request, "/follower/status");

    const isFollower: boolean | null =
      response.success && response.isFollower ? response.isFollower : null;

    if (response.success) {
      if (isFollower == null) {
        return false;
      } else {
        return isFollower;
      }
    } else {
      console.error(response);
      throw new Error(response.message ?? "Unknown error");
    }
  }

  public async getFollowCount(
    request: FollowCountRequest,
    datatype: "followee" | "follower"
  ): Promise<number> {
    const response = await this.clientCommunicator.doPost<
      FollowCountRequest,
      FollowCountResponse
    >(request, `/${datatype}/count`);

    const followCount: number | null =
      response.success && response.followCount ? response.followCount : null;

    if (response.success) {
      if (followCount == null) {
        throw new Error(`${datatype} count not found`);
      } else {
        return followCount;
      }
    } else {
      console.error(response);
      throw new Error(response.message ?? "Unknown error");
    }
  }

  public async followUnfollow(
    request: FollowUnfollowRequest,
    datatype: "follow" | "unfollow"
  ): Promise<[number, number]> {
    const response = await this.clientCommunicator.doPost<
      FollowUnfollowRequest,
      FollowUnfollowResponse
    >(request, `/${datatype}`);

    const followerCount: number | null =
      response.success && response.followerCount
        ? response.followerCount
        : null;

    const followeeCount: number | null =
      response.success && response.followeeCount
        ? response.followeeCount
        : null;

    if (response.success) {
      if (followerCount == null) {
        throw new Error(`Follower count not found`);
      } else if (followeeCount == null) {
        throw new Error(`Followee count not found`);
      } else {
        return [followerCount, followeeCount];
      }
    } else {
      console.error(response);
      throw new Error(response.message ?? "Unknown error");
    }
  }

  public async login(request: LoginRequest): Promise<[User, AuthToken]> {
    const response = await this.clientCommunicator.doPost<
      LoginRequest,
      LoginResponse
    >(request, "/auth/login");

    console.log("response", response);

    const user: User | null =
      response.success && response.user ? User.fromDto(response.user) : null;

    const authToken: AuthToken | null =
      response.success && response.authToken
        ? AuthToken.fromDto(response.authToken)
        : null;

    console.log("user", user);
    console.log("authToken", authToken);

    if (response.success) {
      if (user == null) {
        throw new Error(`User not found`);
      } else if (authToken == null) {
        throw new Error(`AuthToken not recieved`);
      } else {
        return [user, authToken];
      }
    } else {
      console.error(response);
      throw new Error(response.message ?? "Unknown error");
    }
  }

  public async register(request: RegisterRequest): Promise<[User, AuthToken]> {
    const response = await this.clientCommunicator.doPost<
      RegisterRequest,
      RegisterResponse
    >(request, "/auth/register");

    const user: User | null =
      response.success && response.user
        ? (User.fromDto(response.user) as User)
        : null;

    const authToken: AuthToken | null =
      response.success && response.authToken
        ? (AuthToken.fromDto(response.authToken) as AuthToken)
        : null;

    if (response.success) {
      if (user == null) {
        throw new Error(`User not found`);
      } else if (authToken == null) {
        throw new Error(`AuthToken not received`);
      } else {
        return [user, authToken];
      }
    } else {
      console.error(response);
      throw new Error(response.message ?? "Unknown error");
    }
  }

  public async logout(request: LogoutRequest): Promise<boolean> {
    const response = await this.clientCommunicator.doPost<
      LogoutRequest,
      LogoutResponse
    >(request, "/auth/logout");

    if (response.success) {
      return true;
    } else {
      console.error(response);
      throw new Error(response.message ?? "Unknown error");
    }
  }

  public async getUser(request: GetUserRequest): Promise<User> {
    const response = await this.clientCommunicator.doPost<
      GetUserRequest,
      GetUserResponse
    >(request, "/user");

    const user: User | null =
      response.success && response.user
        ? (User.fromDto(response.user) as User)
        : null;

    if (response.success) {
      if (user == null) {
        throw new Error(`User not found`);
      } else {
        return user;
      }
    } else {
      console.error(response);
      throw new Error(response.message ?? "Unknown error");
    }
  }
}
