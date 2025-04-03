import { RegisterRequest, RegisterResponse } from "tweeter-shared";
import { UserService } from "../../model/service/UserService";

export const handler = async (
  request: RegisterRequest
): Promise<RegisterResponse> => {
  const userService = new UserService();
  const userImageBytes = Buffer.from(request.imageStringBase64, "base64");
  const imageUint8Array = new Uint8Array(userImageBytes);
  const [user, token] = await userService.register(
    request.firstName,
    request.lastName,
    request.alias,
    request.password,
    imageUint8Array,
    request.imageFileExtension
  );

  return {
    success: true,
    message: null,
    user: user,
    authToken: token,
  };
};
