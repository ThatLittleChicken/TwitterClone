import { DataPage, StatusDto } from "tweeter-shared";

export interface FeedDao {
  postStatus(newStatus: StatusDto, followers: string[]): Promise<void>;
  getPageOfFeed(
    userAlias: string,
    pageSize: number,
    lastItem: StatusDto | null
  ): Promise<[StatusDto[], boolean]>;
}
