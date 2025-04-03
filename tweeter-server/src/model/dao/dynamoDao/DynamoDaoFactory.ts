import { AuthTokenDao } from "../AuthTokenDao";
import { FeedDao } from "../FeedDao";
import { FollowDao } from "../FollowDao";
import { S3Dao } from "../S3Dao";
import { StoryDao } from "../StoryDao";
import { UserDao } from "../UserDao";
import { DaoFactory } from "../DaoFactory";
import { DynamoAuthTokenDao } from "./DynamoAuthTokenDao";
import { DynamoFeedDao } from "./DynamoFeedDao";
import { DynamoFollowDao } from "./DynamoFollowDao";
import { DynamoS3Dao } from "./DynamoS3Dao";
import { DynamoStoryDao } from "./DynamoStoryDao";
import { DynamoUserDao } from "./DynamoUserDao";

export class DynamoDAOFactory implements DaoFactory {
  get authTokenDao(): AuthTokenDao {
    return new DynamoAuthTokenDao();
  }

  get feedDao(): FeedDao {
    return new DynamoFeedDao();
  }

  get followDao(): FollowDao {
    return new DynamoFollowDao();
  }

  get s3Dao(): S3Dao {
    return new DynamoS3Dao();
  }

  get storyDao(): StoryDao {
    return new DynamoStoryDao();
  }

  get userDao(): UserDao {
    return new DynamoUserDao();
  }
}
