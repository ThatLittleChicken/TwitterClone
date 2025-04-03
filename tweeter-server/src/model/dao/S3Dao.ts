export interface S3Dao {
  putImage(
    alias: string,
    imageFileExtension: string,
    imageStringBase64Encoded: string
  ): Promise<string>;
}
