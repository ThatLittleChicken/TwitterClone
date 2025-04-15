import { PostStatusRequest, UserDto } from "tweeter-shared";
import { StatusService } from "../../model/service/StatusService";

export const handler = async (event: any) => {
  for (let i = 0; i < event.Records.length; i++) {
    const { body } = event.Records[i];
    const { token, newStatus, followers } = JSON.parse(body);
    const statusService = new StatusService();
    try {
      await statusService.postStatusToFeeds(token, newStatus, followers);
    } catch (error) {
      console.error("Error posting status to feeds:", error);
      throw error;
    }
  }
};
