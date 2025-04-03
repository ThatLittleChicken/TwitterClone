import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { StoryDao } from "../StoryDao";
import { StatusDto } from "tweeter-shared";
import {
  PutCommand,
  QueryCommand,
  DynamoDBDocumentClient,
} from "@aws-sdk/lib-dynamodb";

export class DynamoStoryDao implements StoryDao {
  readonly tableName = "Story";
  readonly senderAliasAttr = "alias";
  readonly timestampAttr = "timestamp";
  readonly statusAttr = "status";

  private readonly client = DynamoDBDocumentClient.from(new DynamoDBClient());

  async postStatus(newStatus: StatusDto): Promise<void> {
    const params = {
      TableName: this.tableName,
      Item: {
        [this.senderAliasAttr]: newStatus.user.alias,
        [this.timestampAttr]: newStatus.timestamp,
        [this.statusAttr]: newStatus,
      },
    };

    await this.client.send(new PutCommand(params));
  }

  async getPageOfStory(
    userAlias: string,
    pageSize: number,
    lastItem: StatusDto | null
  ): Promise<[StatusDto[], boolean]> {
    const params = {
      TableName: this.tableName,
      KeyConditionExpression: this.senderAliasAttr + " = :sa",
      ExpressionAttributeValues: {
        ":sa": userAlias,
      },
      Limit: pageSize,
      ExclusiveStartKey:
        lastItem?.user.alias === undefined
          ? undefined
          : {
              [this.senderAliasAttr]: userAlias,
              [this.timestampAttr]: lastItem.timestamp,
            },
    };

    const items: StatusDto[] = [];
    const data = await this.client.send(new QueryCommand(params));
    const hasMorePages = data.LastEvaluatedKey !== undefined;
    data.Items?.forEach((item) => {
      items.push({
        post: item[this.statusAttr].post,
        user: item[this.statusAttr].user,
        timestamp: item[this.timestampAttr],
        segments: item[this.statusAttr].segments,
      });
    });
    return [items, hasMorePages];
  }
}
