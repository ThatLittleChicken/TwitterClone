import { StatusDto } from "tweeter-shared";
import { FeedDao } from "../dao/FeedDao";
import { StoryDao } from "../dao/StoryDao";
import { FollowDao } from "../dao/FollowDao";
import { Service } from "./Service";

export class StatusService extends Service {
  private readonly feedDao: FeedDao;
  private readonly storyDao: StoryDao;
  private readonly followDao: FollowDao;

  constructor() {
    super();
    this.feedDao = this.daoFactory.feedDao;
    this.storyDao = this.daoFactory.storyDao;
    this.followDao = this.daoFactory.followDao;
  }

  public async loadMoreFeedItems(
    token: string,
    userAlias: string,
    pageSize: number,
    lastItem: StatusDto | null
  ): Promise<[StatusDto[], boolean]> {
    await this.validateToken(token);
    const lastStatusTimestamp = lastItem?.timestamp || null;
    return await this.feedDao.getPageOfFeed(userAlias, pageSize, lastItem);
  }

  public async loadMoreStoryItems(
    token: string,
    userAlias: string,
    pageSize: number,
    lastItem: StatusDto | null
  ): Promise<[StatusDto[], boolean]> {
    await this.validateToken(token);
    const lastStatusTimestamp = lastItem?.timestamp || null;
    return await this.storyDao.getPageOfStory(userAlias, pageSize, lastItem);
  }

  public async postStatus(token: string, newStatus: StatusDto): Promise<void> {
    await this.validateToken(token);
    await this.storyDao.postStatus(newStatus);
    const followers = await this.followDao.getFollowers(newStatus.user.alias);
    await this.feedDao.postStatus(newStatus, followers);
  }
}
