import { StatusDto } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";
import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";

export const handler = async (event: any) => {
  for (let i = 0; i < event.Records.length; i++) {
    const { body } = event.Records[i];
    const { token, newStatus } = JSON.parse(body);

    const followService = new FollowService();

    let [followers, hasMore] = await followService.loadMoreFollowers(
      token,
      newStatus.user.alias,
      25,
      null
    );
    await sendMessage(
      token,
      newStatus,
      followers.map((follower) => follower.alias)
    );
    while (hasMore) {
      [followers, hasMore] = await followService.loadMoreFollowers(
        token,
        newStatus.user.alias,
        25,
        followers[followers.length - 1]
      );
      await sendMessage(
        token,
        newStatus,
        followers.map((follower) => follower.alias)
      );
    }
  }
};

async function sendMessage(
  token: string,
  newStatus: StatusDto,
  followers: string[]
) {
  const sqsClient = new SQSClient();
  const queueUrl =
    "https://sqs.us-east-1.amazonaws.com/695728204996/TweeterUpdateFeedQueue";

  const messageBody = JSON.stringify({ token, newStatus, followers });

  const command = new SendMessageCommand({
    QueueUrl: queueUrl,
    MessageBody: messageBody,
  });

  try {
    console.log("Sending message to SQS:", messageBody);
    await sqsClient.send(command);
  } catch (error) {
    console.error("Error sending message to SQS:", error);
    throw error;
  }
}
