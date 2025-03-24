import { RegisterRequest, RegisterResponse } from "tweeter-shared";
import { UserService } from "../../model/service/UserService";

export const handler = async (
  request: RegisterRequest
): Promise<RegisterResponse> => {
  const userService = new UserService();
  const imageStringBase64 = Buffer.from(request.imageStringBase64, "base64");
  const [user, token] = await userService.register(
    request.firstName,
    request.lastName,
    request.alias,
    request.password,
    imageStringBase64,
    request.imageFileExtension
  );

  return {
    success: true,
    message: null,
    user: user,
    authToken: token,
  };
};
