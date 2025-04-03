import { AuthTokenDto, UserDto } from "tweeter-shared";
import { DaoFactory } from "../dao/DaoFactory";
import { DynamoDAOFactory } from "../dao/dynamoDao/DynamoDaoFactory";

export abstract class Service {
  protected readonly daoFactory: DaoFactory;
  private readonly AUTH_TOKEN_EXPIRATION_TIME = 1000 * 60 * 60; // 1 hour

  constructor() {
    this.daoFactory = new DynamoDAOFactory();
  }

  protected async validateToken(
    token: string
  ): Promise<[AuthTokenDto | null, UserDto | null]> {
    const [authTokenDto, userDto] = await this.daoFactory.authTokenDao.getToken(
      token
    );
    if (authTokenDto === null) {
      throw new Error("[Bad Request] Unauthorized");
    }
    if (authTokenDto.timestamp + this.AUTH_TOKEN_EXPIRATION_TIME < Date.now()) {
      throw new Error("[Bad Request] Token expired");
    }

    await this.daoFactory.authTokenDao.renewToken(token);
    return [authTokenDto, userDto];
  }
}
