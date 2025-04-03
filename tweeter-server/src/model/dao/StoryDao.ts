import { DataPage, StatusDto } from "tweeter-shared";

export interface StoryDao {
  postStatus(newStatus: StatusDto): Promise<void>;
  getPageOfStory(
    userAlias: string,
    pageSize: number,
    lastItem: StatusDto | null
  ): Promise<[StatusDto[], boolean]>;
}
