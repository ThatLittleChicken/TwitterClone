import { AuthToken, User } from "tweeter-shared";
import { Presenter, View } from "./Presenter";
import { UserService } from "../model/service/UserService";

export interface AuthenticationView extends View {
  setIsLoading: (isLoading: boolean) => void;
  navigate: (path: string) => void;
  updateUserInfo: (
    user: User,
    selectedUser: User,
    authToken: AuthToken,
    rememberMe: boolean
  ) => void;
}

export class AuthenticationPresenter extends Presenter<AuthenticationView> {
  private _service: UserService;

  public constructor(view: AuthenticationView) {
    super(view);
    this._service = new UserService();
  }

  protected async doAuthentication(
    operation: () => Promise<[User, AuthToken]>,
    operationDescription: string,
    rememberMe: boolean,
    originalUrl?: string | undefined
  ) {
    this.doFailureReportingOperation(
      async () => {
        this.view.setIsLoading(true);
        const [user, authToken] = await operation();

        this.view.updateUserInfo(user, user, authToken, rememberMe);

        if (!!originalUrl) {
          this.view.navigate(originalUrl);
        } else {
          this.view.navigate("/");
        }
      },
      operationDescription,
      () => {
        this.view.setIsLoading(false);
      }
    );
  }

  protected get service(): UserService {
    return this._service;
  }
}
