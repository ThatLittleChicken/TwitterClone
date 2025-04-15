import { mock, instance, verify } from "@typestrong/ts-mockito";
import {
  PostStatusPresenter,
  PostStatusView,
} from "../src/presenters/PostStatusPresenter";
import { ServerFacade } from "../src/model/network/ServerFacade";
import "isomorphic-fetch";
import { StatusService } from "../src/model/service/StatusService";

describe("Post Status Integration Test", () => {
  let postStatusPresenter: PostStatusPresenter;
  let mockPostStatusPresenterView: PostStatusView;
  let mockStatusService: StatusService;

  let serverFacade: ServerFacade;
  let viewMock: PostStatusView;
  let view: PostStatusView;

  beforeAll(() => {
    jest.setTimeout(20000);
  });

  beforeEach(() => {
    viewMock = mock<PostStatusView>();
    view = instance(viewMock);

    mockPostStatusPresenterView = viewMock;
    const mockPostStatusPresenterViewInstance = instance(
      mockPostStatusPresenterView
    );

    postStatusPresenter = new PostStatusPresenter(
      mockPostStatusPresenterViewInstance
    );

    mockStatusService = mock<StatusService>();
  });

  it("should append posted status to user's story and show success message", async () => {
    serverFacade = new ServerFacade();

    // Logs in the user
    const [user, authToken] = await serverFacade.login({
      alias: "test",
      password: "test",
    });

    // Posts
    const content = "Integration test post!";
    const now = new Date();

    await postStatusPresenter.submitPost(authToken, user, content);

    // Check the info message is displayed
    await new Promise((r) => setTimeout(r, 1000)); // Wait for post to be posted
    verify(viewMock.displayInfoMessage("Status posted!", 2000)).once();

    // Checks the status was posted
    const storyResponse = await serverFacade.getMoreStoryItems({
      token: authToken.token,
      userAlias: user.alias,
      pageSize: 100,
      lastItem: null,
    });

    expect(storyResponse[0].length).toBeGreaterThan(0);
    const postedStatus = storyResponse[0].find(
      (status) => status.dto.timestamp === now.getTime()
    );
    expect(postedStatus).toBeDefined();
    expect(postedStatus!.dto.user.alias).toBe(user.alias);
    expect(postedStatus!.dto.timestamp).toBe(now.getTime());
    expect(postedStatus!.dto.post).toBe(content);
  });
});
