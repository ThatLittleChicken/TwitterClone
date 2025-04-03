import { AuthTokenDao } from "./AuthTokenDao";
import { FeedDao } from "./FeedDao";
import { FollowDao } from "./FollowDao";
import { S3Dao } from "./S3Dao";
import { StoryDao } from "./StoryDao";
import { UserDao } from "./UserDao";

export interface DaoFactory {
  get userDao(): UserDao;
  get authTokenDao(): AuthTokenDao;
  get followDao(): FollowDao;
  get feedDao(): FeedDao;
  get storyDao(): StoryDao;
  get s3Dao(): S3Dao;
}
