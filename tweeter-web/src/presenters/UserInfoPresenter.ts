import { AuthToken, User } from "tweeter-shared";
import { UserService } from "../model/service/UserService";
import { MessageView, Presenter } from "./Presenter";

export class UserInfoPresenter extends Presenter<MessageView> {
  private userService: UserService;

  private _isLoading: boolean = false;
  private _isFollower: boolean = false;
  private _followeeCount: number = -1;
  private _followerCount: number = -1;

  public constructor(view: MessageView) {
    super(view);
    this.userService = new UserService();
  }

  public async setIsFollowerStatus(
    authToken: AuthToken,
    currentUser: User,
    displayedUser: User
  ) {
    this.doFailureReportingOperation(async () => {
      if (currentUser === displayedUser) {
        this._isFollower = false;
      } else {
        this._isFollower = await this.userService.getIsFollowerStatus(
          authToken!,
          currentUser!,
          displayedUser!
        );
      }
    }, "determine follower status");
  }

  public async setNumbFollowees(authToken: AuthToken, displayedUser: User) {
    this.doFailureReportingOperation(async () => {
      this._followeeCount = await this.userService.getFolloweeCount(
        authToken,
        displayedUser
      );
    }, "get followees count");
  }

  public async setNumbFollowers(authToken: AuthToken, displayedUser: User) {
    this.doFailureReportingOperation(async () => {
      this._followerCount = await this.userService.getFollowerCount(
        authToken,
        displayedUser
      );
    }, "get followers count");
  }

  public async followDisplayedUser(
    authToken: AuthToken,
    displayedUser: User
  ): Promise<void> {
    this.doFailureReportingOperation(
      async () => {
        this._isLoading = true;
        this.view.displayInfoMessage(`Following ${displayedUser!.name}...`, 0);

        const [followerCount, followeeCount] = await this.userService.follow(
          authToken!,
          displayedUser!
        );

        this._isFollower = true;
        this._followerCount = followerCount;
        this._followeeCount = followeeCount;
      },
      "follow user",
      () => {
        this.view.clearLastInfoMessage();
        this._isLoading = false;
      }
    );
  }

  public async unfollowDisplayedUser(
    authToken: AuthToken,
    displayedUser: User
  ): Promise<void> {
    this.doFailureReportingOperation(
      async () => {
        this._isLoading = true;
        this.view.displayInfoMessage(
          `Unfollowing ${displayedUser!.name}...`,
          0
        );

        const [followerCount, followeeCount] = await this.userService.unfollow(
          authToken!,
          displayedUser!
        );

        this._isFollower = false;
        this._followerCount = followerCount;
        this._followeeCount = followeeCount;
      },
      "unfollow user",
      () => {
        this.view.clearLastInfoMessage();
        this._isLoading = false;
      }
    );
  }

  public get isLoading(): boolean {
    return this._isLoading;
  }

  protected set isLoading(value: boolean) {
    this._isLoading = value;
  }

  public get isFollower(): boolean {
    return this._isFollower;
  }

  protected set isFollower(value: boolean) {
    this._isFollower = value;
  }

  public get followeeCount(): number {
    return this._followeeCount;
  }

  protected set followeeCount(value: number) {
    this._followeeCount = value;
  }

  public get followerCount(): number {
    return this._followerCount;
  }

  protected set followerCount(value: number) {
    this._followerCount = value;
  }
}
