import { DynamoDBClient, Select } from "@aws-sdk/client-dynamodb";
import { FollowDao } from "../FollowDao";
import { UserDto } from "tweeter-shared";
import {
  DynamoDBDocumentClient,
  PutCommand,
  DeleteCommand,
  QueryCommand,
  GetCommand,
} from "@aws-sdk/lib-dynamodb";

export class DynamoFollowDao implements FollowDao {
  readonly tableName = "Follow";
  readonly indexName = "followee_handle-follower_handle-index";
  readonly followerAliasAttr = "follower_handle";
  readonly followerFirstNameAttr = "follower_first_name";
  readonly followerLastNameAttr = "follower_last_name";
  readonly followerImageUrlAttr = "follower_image_url";
  readonly followeeAliasAttr = "followee_handle";
  readonly followeeFirstNameAttr = "followee_first_name";
  readonly followeeLastNameAttr = "followee_last_name";
  readonly followeeImageUrlAttr = "followee_image_url";

  private readonly client = DynamoDBDocumentClient.from(new DynamoDBClient());

  async follow(user: UserDto, followee: UserDto): Promise<void> {
    const params = {
      TableName: this.tableName,
      Item: {
        [this.followerAliasAttr]: user.alias,
        [this.followerFirstNameAttr]: user.firstName,
        [this.followerLastNameAttr]: user.lastName,
        [this.followerImageUrlAttr]: user.imageUrl,
        [this.followeeAliasAttr]: followee.alias,
        [this.followeeFirstNameAttr]: followee.firstName,
        [this.followeeLastNameAttr]: followee.lastName,
        [this.followeeImageUrlAttr]: followee.imageUrl,
      },
    };
    await this.client.send(new PutCommand(params));
  }

  async unfollow(user: UserDto, followee: UserDto): Promise<void> {
    const params = {
      TableName: this.tableName,
      Key: {
        [this.followerAliasAttr]: user.alias,
        [this.followeeAliasAttr]: followee.alias,
      },
    };
    await this.client.send(new DeleteCommand(params));
  }

  async getFollowers(followeeAlias: string): Promise<string[]> {
    const params = {
      TableName: this.tableName,
      IndexName: this.indexName,
      KeyConditionExpression: this.followeeAliasAttr + " = :fea",
      ExpressionAttributeValues: {
        ":fea": followeeAlias,
      },
      ProjectionExpression: this.followerAliasAttr,
    };

    const data = await this.client.send(new QueryCommand(params));
    return data.Items?.map((item) => item[this.followerAliasAttr]) || [];
  }

  async getFolloweeCount(user: UserDto): Promise<number> {
    const params = {
      TableName: this.tableName,
      KeyConditionExpression: this.followerAliasAttr + " = :fra",
      ExpressionAttributeValues: {
        ":fra": user.alias,
      },
      Select: Select.COUNT,
    };

    const data = await this.client.send(new QueryCommand(params));
    return data.Count || 0;
  }

  async getFollowerCount(user: UserDto): Promise<number> {
    const params = {
      TableName: this.tableName,
      IndexName: this.indexName,
      KeyConditionExpression: this.followeeAliasAttr + " = :fea",
      ExpressionAttributeValues: {
        ":fea": user.alias,
      },
      Select: Select.COUNT,
    };

    const data = await this.client.send(new QueryCommand(params));
    return data.Count || 0;
  }

  async isFollower(user: UserDto, selectedUser: UserDto): Promise<boolean> {
    const params = {
      TableName: this.tableName,
      Key: {
        [this.followerAliasAttr]: user.alias,
        [this.followeeAliasAttr]: selectedUser.alias,
      },
    };

    const data = await this.client.send(new GetCommand(params));
    return !!data.Item;
  }

  async getPageOfFollowees(
    followerAlias: string,
    pageSize: number,
    lastFollowee: UserDto | null
  ): Promise<[UserDto[], boolean]> {
    const params = {
      TableName: this.tableName,
      KeyConditionExpression: this.followerAliasAttr + " = :frh",
      ExpressionAttributeValues: {
        ":frh": followerAlias,
      },
      Limit: pageSize,
      ExclusiveStartKey:
        lastFollowee?.alias === undefined
          ? undefined
          : {
              [this.followerAliasAttr]: followerAlias,
              [this.followeeAliasAttr]: lastFollowee.alias,
            },
    };

    const items: UserDto[] = [];
    const data = await this.client.send(new QueryCommand(params));
    const hasMorePages = data.LastEvaluatedKey !== undefined;
    data.Items?.forEach((item) => {
      items.push({
        firstName: item[this.followeeFirstNameAttr],
        lastName: item[this.followeeLastNameAttr],
        alias: item[this.followeeAliasAttr],
        imageUrl: item[this.followeeImageUrlAttr],
      });
    });
    return [items, hasMorePages];
  }

  async getPageOfFollowers(
    followeeAlias: string,
    pageSize: number,
    lastFollower: UserDto | null
  ): Promise<[UserDto[], boolean]> {
    const params = {
      TableName: this.tableName,
      IndexName: this.indexName,
      KeyConditionExpression: this.followeeAliasAttr + " = :feh",
      ExpressionAttributeValues: {
        ":feh": followeeAlias,
      },
      Limit: pageSize,
      ExclusiveStartKey:
        lastFollower?.alias === undefined
          ? undefined
          : {
              [this.followerAliasAttr]: lastFollower.alias,
              [this.followeeAliasAttr]: followeeAlias,
            },
    };

    const items: UserDto[] = [];
    const data = await this.client.send(new QueryCommand(params));
    const hasMorePages = data.LastEvaluatedKey !== undefined;
    data.Items?.forEach((item) => {
      items.push({
        firstName: item[this.followerFirstNameAttr],
        lastName: item[this.followerLastNameAttr],
        alias: item[this.followerAliasAttr],
        imageUrl: item[this.followerImageUrlAttr],
      });
    });
    return [items, hasMorePages];
  }
}
