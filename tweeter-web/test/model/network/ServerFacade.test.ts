import { ServerFacade } from "../../../src/model/network/ServerFacade";
import {
  FollowCountRequest,
  PagedUserItemRequest,
  RegisterRequest,
  UserDto,
} from "tweeter-shared";
import "isomorphic-fetch";

describe("ServerFacade", () => {
  let serverFacade: ServerFacade;
  const userDto: UserDto = {
    firstName: "John",
    lastName: "Doe",
    alias: "@johndoe",
    imageUrl: "image.com",
  };
  const token = "token";

  beforeEach(() => {
    serverFacade = new ServerFacade();
  });

  it("registers a user", async () => {
    const request: RegisterRequest = {
      firstName: userDto.firstName,
      lastName: userDto.lastName,
      alias: userDto.alias,
      password: "password",
      imageStringBase64: "imagestring",
      imageFileExtension: "jpg",
    };

    let [user, authToken] = await serverFacade.register(request);

    expect(authToken).not.toBeNull();
    expect(authToken.timestamp).not.toBeNull();
    expect(authToken.token).not.toBeNull();
    expect(user).not.toBeNull();
    expect(user.firstName).not.toBeNull();
    expect(user.lastName).not.toBeNull();
    expect(user.alias).not.toBeNull();
    expect(user.imageUrl).not.toBeNull();
  });

  it("gets follower pages", async () => {
    const request: PagedUserItemRequest = {
      token: token,
      userAlias: userDto.alias,
      pageSize: 10,
      lastItem: null,
    };

    let [items, hasMore] = await serverFacade.getMoreFollowers(request);

    expect(hasMore).toBeTruthy();
    expect(items).not.toBeNull();
  });

  it("gets follower count", async () => {
    const request: FollowCountRequest = {
      token: token,
      user: userDto,
    };

    let count = await serverFacade.getFollowCount(request, "follower");

    expect(typeof count).toBe("number");
    expect(count).toBeGreaterThanOrEqual(0);
    expect(Number.isInteger(count)).toBe(true);
  });

  it("gets followee count", async () => {
    const request: FollowCountRequest = {
      token: token,
      user: userDto,
    };

    let count = await serverFacade.getFollowCount(request, "followee");

    expect(typeof count).toBe("number");
    expect(count).toBeGreaterThanOrEqual(0);
    expect(Number.isInteger(count)).toBe(true);
  });
});
