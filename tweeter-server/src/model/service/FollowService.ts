import { UserDto } from "tweeter-shared";
import { FollowDao } from "../dao/FollowDao";
import { Service } from "./Service";

export class FollowService extends Service {
  private readonly followDao: FollowDao;

  constructor() {
    super();
    this.followDao = this.daoFactory.followDao;
  }

  public async loadMoreFollowers(
    token: string,
    userAlias: string,
    pageSize: number,
    lastItem: UserDto | null
  ): Promise<[UserDto[], boolean]> {
    await this.validateToken(token);
    const lastFollowerAlias = lastItem?.alias || null;
    const followers = await this.followDao.getPageOfFollowers(
      userAlias,
      pageSize,
      lastItem
    );
    return followers;
  }

  public async loadMoreFollowees(
    token: string,
    userAlias: string,
    pageSize: number,
    lastItem: UserDto | null
  ): Promise<[UserDto[], boolean]> {
    await this.validateToken(token);
    const lastFolloweeAlias = lastItem?.alias || null;
    const followees = await this.followDao.getPageOfFollowees(
      userAlias,
      pageSize,
      lastItem
    );
    return followees;
  }
}
