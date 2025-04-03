import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { UserDao } from "../UserDao";
import { UserDto } from "tweeter-shared";
import {
  GetCommand,
  PutCommand,
  DynamoDBDocumentClient,
} from "@aws-sdk/lib-dynamodb";

export class DynamoUserDao implements UserDao {
  readonly tableName = "User";
  readonly aliasAttr = "alias";
  readonly userDtoAttr = "userDto";
  readonly passwordAttr = "password";

  private readonly client = DynamoDBDocumentClient.from(new DynamoDBClient());

  async getUser(alias: string): Promise<[UserDto, string] | null> {
    const params = {
      TableName: this.tableName,
      Key: {
        [this.aliasAttr]: alias,
      },
    };

    const result = await this.client.send(new GetCommand(params));
    return result.Item
      ? [result.Item[this.userDtoAttr], result.Item[this.passwordAttr]]
      : null;
  }

  async register(
    firstName: string,
    lastName: string,
    alias: string,
    passHash: string,
    imageUrl: string
  ): Promise<UserDto | null> {
    const userDto = {
      firstName,
      lastName,
      alias,
      imageUrl,
    };

    const params = {
      TableName: this.tableName,
      Item: {
        [this.aliasAttr]: alias,
        [this.userDtoAttr]: userDto,
        [this.passwordAttr]: passHash,
      },
    };

    try {
      await this.client.send(new PutCommand(params));
      return userDto;
    } catch (error) {
      return null;
    }
  }

  async login(
    alias: string,
    passHash: string
  ): Promise<[UserDto, string] | null> {
    const user = await this.getUser(alias);
    return user;
  }
}
