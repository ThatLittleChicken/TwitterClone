import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import PostStatus from "../../../src/components/postStatus/PostStatus";
import { PostStatusPresenter } from "../../../src/presenters/PostStatusPresenter";
import React from "react";
import useUserInfo from "../../../src/components/userInfo/UserInfoHook";
import { AuthToken, User } from "tweeter-shared";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import { instance, mock, spy, verify } from "@typestrong/ts-mockito";

jest.mock("../../../src/components/userInfo/UserInfoHook", () => ({
  ...jest.requireActual("../../../src/components/userInfo/UserInfoHook"),
  __esModule: true,
  default: jest.fn(),
}));

describe("PostStatus Component", () => {
  let mockUserInstance: User;
  let mockAuthTokenInstance: AuthToken;

  beforeAll(() => {
    mockUserInstance = new User("fn", "ln", "alias", "imageUrl");
    mockAuthTokenInstance = new AuthToken("test", Date.now());

    (useUserInfo as jest.Mock).mockReturnValue({
      currentUser: mockUserInstance,
      authToken: mockAuthTokenInstance,
    });
  });

  it("start with post and clear buttons disabled", () => {
    const { postStatusButton, clearPostButton } =
      renderPostStatusAndGetElements();
    expect(postStatusButton).toBeDisabled();
    expect(clearPostButton).toBeDisabled();
  });

  it("enables the post and clear button if the text area has text", async () => {
    const { postStatusTextArea, postStatusButton, clearPostButton, user } =
      renderPostStatusAndGetElements();

    await user.type(postStatusTextArea, "test");

    expect(postStatusButton).toBeEnabled();
    expect(clearPostButton).toBeEnabled();
  });

  it("disables the post and clear button if the text area is cleared", async () => {
    const { postStatusTextArea, postStatusButton, clearPostButton, user } =
      renderPostStatusAndGetElements();

    await user.type(postStatusTextArea, "test");

    expect(postStatusButton).toBeEnabled();
    expect(clearPostButton).toBeEnabled();

    await user.clear(postStatusTextArea);

    expect(postStatusButton).toBeDisabled();
    expect(clearPostButton).toBeDisabled();
  });

  it("calls the presenters submitPost method with correct parameters when the post button is pressed", async () => {
    const mockPresenter = mock<PostStatusPresenter>();
    const mockPresenterInstance = instance(mockPresenter);

    const post = "test post";

    const { postStatusTextArea, postStatusButton, user } =
      renderPostStatusAndGetElements(mockPresenterInstance);

    await user.type(postStatusTextArea, post);
    await user.click(postStatusButton);

    verify(
      mockPresenter.submitPost(mockAuthTokenInstance, mockUserInstance, post)
    ).once();
  });
});

const renderPostStatus = (presenter?: PostStatusPresenter) => {
  return render(
    <MemoryRouter>
      {!!presenter ? <PostStatus presenter={presenter} /> : <PostStatus />}
    </MemoryRouter>
  );
};

const renderPostStatusAndGetElements = (presenter?: PostStatusPresenter) => {
  const user = userEvent.setup();

  renderPostStatus(presenter);

  const postStatusTextArea = screen.getByLabelText("status-text-area");
  const postStatusButton = screen.getByLabelText("post");
  const clearPostButton = screen.getByLabelText("clear");

  return {
    postStatusTextArea,
    postStatusButton,
    clearPostButton,
    user,
  };
};
