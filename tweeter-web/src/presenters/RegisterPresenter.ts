import { Buffer } from "buffer";
import { AuthenticationPresenter } from "./AuthenticationPresenter";

export class RegisterPresenter extends AuthenticationPresenter {
  private _imageUrl: string = "";
  private _imageBytes: Uint8Array = new Uint8Array();
  private _imageFileExtension: string = "";

  public handleImageFile(file: File | undefined) {
    if (file) {
      this._imageUrl = URL.createObjectURL(file);

      const reader = new FileReader();
      reader.onload = (event: ProgressEvent<FileReader>) => {
        const imageStringBase64 = event.target?.result as string;

        // Remove unnecessary file metadata from the start of the string.
        const imageStringBase64BufferContents =
          imageStringBase64.split("base64,")[1];

        const bytes: Uint8Array = Buffer.from(
          imageStringBase64BufferContents,
          "base64"
        );

        this._imageBytes = bytes;
      };
      reader.readAsDataURL(file);

      // Set image file extension (and move to a separate method)
      const fileExtension = this.getFileExtension(file);
      if (fileExtension) {
        this._imageFileExtension = fileExtension;
      }
    } else {
      this._imageUrl = "";
      this._imageBytes = new Uint8Array();
    }
  }

  public getFileExtension(file: File): string | undefined {
    return file.name.split(".").pop();
  }

  public async doRegister(
    firstName: string,
    lastName: string,
    alias: string,
    password: string,
    rememberMe: boolean
  ) {
    this.doAuthentication(
      async () => {
        return await this.service.register(
          firstName,
          lastName,
          alias,
          password,
          this._imageBytes,
          this._imageFileExtension
        );
      },
      "register user",
      rememberMe
    );
  }

  public get imageUrl(): string {
    return this._imageUrl;
  }

  protected set imageUrl(value: string) {
    this._imageUrl = value;
  }

  protected get imageBytes(): Uint8Array {
    return this._imageBytes;
  }

  protected set imageBytes(value: Uint8Array) {
    this._imageBytes = value;
  }

  public get imageFileExtension(): string {
    return this._imageFileExtension;
  }

  protected set imageFileExtension(value: string) {
    this._imageFileExtension = value;
  }
}
