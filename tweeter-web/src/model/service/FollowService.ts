import { AuthToken, User } from "tweeter-shared";
import { ServerFacade } from "../network/ServerFacade";
import { PagedUserItemRequest, PagedUserItemResponse } from "tweeter-shared";

export class FollowService {
  private serverFacade: ServerFacade;

  constructor() {
    this.serverFacade = new ServerFacade();
  }

  public async loadMoreFollowers(
    authToken: AuthToken,
    userAlias: string,
    pageSize: number,
    lastItem: User | null
  ): Promise<[User[], boolean]> {
    const request: PagedUserItemRequest = {
      token: authToken.token,
      userAlias,
      pageSize,
      lastItem: lastItem?.dto ?? null,
    };
    const response = await this.serverFacade.getMoreFollowers(request);
    return response;
  }

  public async loadMoreFollowees(
    authToken: AuthToken,
    userAlias: string,
    pageSize: number,
    lastItem: User | null
  ): Promise<[User[], boolean]> {
    const request: PagedUserItemRequest = {
      token: authToken.token,
      userAlias,
      pageSize,
      lastItem: lastItem?.dto ?? null,
    };
    const response = await this.serverFacade.getMoreFollowees(request);
    return response;
  }
}
