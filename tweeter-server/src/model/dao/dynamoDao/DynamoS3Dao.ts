import { S3Dao } from "../S3Dao";
import {
  S3Client,
  PutObjectCommand,
  ObjectCannedACL,
} from "@aws-sdk/client-s3";

export class DynamoS3Dao implements S3Dao {
  private readonly BUCKET_NAME = "cs340-winter-2025";
  private readonly REGION = "us-east-1";

  private readonly client = new S3Client({
    region: this.REGION,
  });

  async putImage(
    alias: string,
    imageFileExtension: string,
    imageStringBase64Encoded: string
  ): Promise<string> {
    const imageKey = `${alias}.${imageFileExtension}`;

    const decodedImage = Buffer.from(imageStringBase64Encoded, "base64");

    const params = {
      Bucket: this.BUCKET_NAME,
      Key: "images/" + imageKey,
      Body: decodedImage,
      ContentType: `image/${imageFileExtension}`,
      ACL: ObjectCannedACL.public_read,
    };

    await this.client.send(new PutObjectCommand(params));
    return `https://${this.BUCKET_NAME}.s3.${this.REGION}.amazonaws.com/images/${imageKey}`;
  }
}
