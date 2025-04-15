import { PostStatusRequest, PostStatusResponse } from "tweeter-shared";
import { StatusService } from "../../model/service/StatusService";
import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";

export const handler = async (
  request: PostStatusRequest
): Promise<PostStatusResponse> => {
  const statusService = new StatusService();
  await statusService.postStatusToStory(request.token, request.newStatus);

  const sqsClient = new SQSClient();
  const queueUrl =
    "https://sqs.us-east-1.amazonaws.com/695728204996/TweeterPostStatusQueue";
  const messageBody = JSON.stringify({
    token: request.token,
    newStatus: request.newStatus,
  });

  const command = new SendMessageCommand({
    QueueUrl: queueUrl,
    MessageBody: messageBody,
  });

  try {
    // console.log("Sending message to SQS:", messageBody);
    await sqsClient.send(command);
  } catch (error) {
    console.error("Error sending message to SQS:", error);
    throw error;
  }

  return {
    success: true,
    message: null,
  };
};
