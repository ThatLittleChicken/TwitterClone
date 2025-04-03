import { DynamoDBClient, ReturnValue } from "@aws-sdk/client-dynamodb";
import { AuthTokenDao } from "../AuthTokenDao";
import { AuthTokenDto, UserDto } from "tweeter-shared";
import {
  GetCommand,
  PutCommand,
  DeleteCommand,
  UpdateCommand,
  DynamoDBDocumentClient,
} from "@aws-sdk/lib-dynamodb";

export class DynamoAuthTokenDao implements AuthTokenDao {
  readonly tableName = "AuthToken";
  readonly tokenAttr = "token";
  readonly aliasAttr = "alias";
  readonly timestampAttr = "timestamp";
  readonly userDtoAttr = "userDto";

  private readonly client = DynamoDBDocumentClient.from(new DynamoDBClient());

  async login(user: UserDto, token: string, timestamp: number): Promise<void> {
    const params = {
      TableName: this.tableName,
      Item: {
        [this.tokenAttr]: token,
        [this.aliasAttr]: user.alias,
        [this.timestampAttr]: timestamp,
        [this.userDtoAttr]: user,
      },
    };

    await this.client.send(new PutCommand(params));
  }

  async logout(token: string): Promise<void> {
    const params = {
      TableName: this.tableName,
      Key: {
        [this.tokenAttr]: token,
      },
    };

    await this.client.send(new DeleteCommand(params));
  }

  async getToken(
    token: string
  ): Promise<[AuthTokenDto | null, UserDto | null]> {
    const params = {
      TableName: this.tableName,
      Key: {
        [this.tokenAttr]: token,
      },
    };

    try {
      const result = await this.client.send(new GetCommand(params));
      return result.Item
        ? [
            {
              token: result.Item[this.tokenAttr],
              timestamp: result.Item[this.timestampAttr],
            },
            result.Item[this.userDtoAttr],
          ]
        : [null, null];
    } catch (error) {
      console.log(token);
      console.error("[Server Error] Unable to get authorization token", error);
      throw error;
    }
  }

  async renewToken(token: string): Promise<void> {
    const params = {
      TableName: this.tableName,
      Key: {
        [this.tokenAttr]: token,
      },
      UpdateExpression: "set #ts = :t",
      ExpressionAttributeNames: {
        "#ts": this.timestampAttr,
      },
      ExpressionAttributeValues: {
        ":t": Date.now(),
      },
      ReturnValues: ReturnValue.ALL_NEW,
    };

    await this.client.send(new UpdateCommand(params));
  }
}
