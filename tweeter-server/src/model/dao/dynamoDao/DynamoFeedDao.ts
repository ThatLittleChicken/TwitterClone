import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { FeedDao } from "../FeedDao";
import { StatusDto } from "tweeter-shared";
import {
  PutCommand,
  QueryCommand,
  DynamoDBDocumentClient,
} from "@aws-sdk/lib-dynamodb";

export class DynamoFeedDao implements FeedDao {
  readonly tableName = "Feed";
  readonly aliasAttr = "alias";
  readonly timestampAttr = "timestamp";
  readonly statusDtoAttr = "statusDto";

  private readonly client = DynamoDBDocumentClient.from(new DynamoDBClient());

  async postStatus(newStatus: StatusDto, followers: string[]): Promise<void> {
    const promises: Promise<any>[] = [];

    followers.forEach(async (follower) => {
      const params = {
        TableName: this.tableName,
        Item: {
          [this.aliasAttr]: follower,
          [this.timestampAttr]: newStatus.timestamp,
          [this.statusDtoAttr]: newStatus,
        },
      };

      promises.push(this.client.send(new PutCommand(params)));
    });

    await Promise.all(promises);
  }

  async getPageOfFeed(
    userAlias: string,
    pageSize: number,
    lastItem: StatusDto | null
  ): Promise<[StatusDto[], boolean]> {
    const params = {
      TableName: this.tableName,
      KeyConditionExpression: this.aliasAttr + " = :ua",
      ExpressionAttributeValues: {
        ":ua": userAlias,
      },
      Limit: pageSize,
      ExclusiveStartKey:
        lastItem?.user.alias === undefined
          ? undefined
          : {
              [this.aliasAttr]: userAlias,
              [this.timestampAttr]: lastItem.timestamp,
            },
    };

    const items: StatusDto[] = [];
    const data = await this.client.send(new QueryCommand(params));
    const hasMorePages = data.LastEvaluatedKey !== undefined;
    data.Items?.forEach((item) => {
      items.push({
        post: item[this.statusDtoAttr].post,
        user: item[this.statusDtoAttr].user,
        timestamp: item[this.timestampAttr],
        segments: item[this.statusDtoAttr].segments,
      });
    });

    return [items, hasMorePages];
  }
}
