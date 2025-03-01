import { AuthToken } from "tweeter-shared";
import {
  NavbarPresenter,
  NavbarView,
} from "../../src/presenters/NavbarPresenter";
import {
  instance,
  mock,
  verify,
  spy,
  when,
  anything,
} from "@typestrong/ts-mockito";
import { UserService } from "../../src/model/service/UserService";

describe("NavbarPresenter", () => {
  let mockNavbarView: NavbarView;
  let navbarPresenter: NavbarPresenter;
  let mockUserService: UserService;

  const authToken = new AuthToken("test", Date.now());

  beforeEach(() => {
    mockNavbarView = mock<NavbarView>();
    const mockNavbarViewInstance = instance(mockNavbarView);

    const navbarPresenterSpy = spy(new NavbarPresenter(mockNavbarViewInstance));
    navbarPresenter = instance(navbarPresenterSpy);

    mockUserService = mock<UserService>();
    const mockUserServiceInstance = instance(mockUserService);

    when(navbarPresenterSpy.userService).thenReturn(mockUserServiceInstance);
  });

  it("tells the view to display a logging out message", async () => {
    await navbarPresenter.logOut(authToken);
    verify(mockNavbarView.displayInfoMessage("Logging Out...", 0)).once();
  });

  it("calls logout on the user service with the correct auth token when logout is successful", async () => {
    await navbarPresenter.logOut(authToken);
    verify(mockUserService.logout(authToken)).once();
  });

  it("tells the view to clear the last info message and clear the user info when logout is successful", async () => {
    await navbarPresenter.logOut(authToken);
    verify(mockNavbarView.clearLastInfoMessage()).once();
    verify(mockNavbarView.clearUserInfo()).once();

    verify(mockNavbarView.displayErrorMessage(anything())).never();
  });

  it("display an error message and does not tell it to clear the last info message or clear the user info when logout fails", async () => {
    const error = new Error("An error occurred");
    when(mockUserService.logout(authToken)).thenThrow(error);

    await navbarPresenter.logOut(authToken);

    verify(
      mockNavbarView.displayErrorMessage(
        "Failed to log user out because of exception: An error occurred"
      )
    ).once();

    verify(mockNavbarView.clearLastInfoMessage()).never();
    verify(mockNavbarView.clearUserInfo()).never();
  });
});
