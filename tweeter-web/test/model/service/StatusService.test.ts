import { AuthToken, FakeData, UserDto } from "tweeter-shared";
import { StatusService } from "../../../src/model/service/StatusService";
import "isomorphic-fetch";

describe("StatusService", () => {
  let statusService: StatusService;
  const userDto: UserDto = {
    firstName: "John",
    lastName: "Doe",
    alias: "@johndoe",
    imageUrl: "image.com",
  };
  const authToken: AuthToken = new AuthToken("token", Date.now());

  beforeEach(() => {
    statusService = new StatusService();
  });

  it("returns a user's story page", async () => {
    let [items, hasMore] = await statusService.loadMoreStoryItems(
      authToken,
      userDto.alias,
      10,
      null
    );
    const firstUserAlias: string = "@allen";

    const [correctItems, correctHasMore] = FakeData.instance.getPageOfStatuses(
      null,
      10
    );

    expect(items).not.toBeNull();
    expect(items.length).toBe(10);
    expect(items[0].user.alias).toBe(firstUserAlias);
    expect(items).toStrictEqual(correctItems);
    expect(hasMore).toBe(correctHasMore);
    expect(hasMore).toBeTruthy();
  });
});
