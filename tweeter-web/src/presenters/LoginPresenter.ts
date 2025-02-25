import { AuthenticationPresenter } from "./AuthenticationPresenter";

export class LoginPresenter extends AuthenticationPresenter {
  public async doLogin(
    alias: string,
    password: string,
    rememberMe: boolean,
    originalUrl: string | undefined
  ) {
    this.doAuthentication(
      async () => {
        return await this.service.login(alias, password);
      },
      "log user in",
      rememberMe,
      originalUrl
    );
  }
}
