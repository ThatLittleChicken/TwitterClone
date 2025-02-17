import { UserService } from "../model/service/UserService";
import { Buffer } from "buffer";
import { AuthToken, User } from "tweeter-shared";

export interface RegisterView {
  navigate: (path: string) => void;
  updateUserInfo: (
    user: User,
    selectedUser: User,
    authToken: AuthToken,
    rememberMe: boolean
  ) => void;
  displayErrorMessage: (message: string) => void;
}

export class RegisterPresenter {
  private view: RegisterView;
  private userService: UserService;

  private _imageUrl: string = "";
  private _imageBytes: Uint8Array = new Uint8Array();
  private _imageFileExtension: string = "";
  private _isLoading: boolean = false;

  public constructor(view: RegisterView) {
    this.view = view;
    this.userService = new UserService();
  }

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
    try {
      this._isLoading = true;

      const [user, authToken] = await this.userService.register(
        firstName,
        lastName,
        alias,
        password,
        this._imageBytes,
        this._imageFileExtension
      );

      this.view.updateUserInfo(user, user, authToken, rememberMe);
      this.view.navigate("/");
    } catch (error) {
      this.view.displayErrorMessage(
        `Failed to register user because of exception: ${error}`
      );
    } finally {
      this._isLoading = false;
    }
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

  public get isLoading(): boolean {
    return this._isLoading;
  }

  protected set isLoading(value: boolean) {
    this._isLoading = value;
  }
}
