import { UserDto } from "../../dto/UserDto";
import { TweeterRequest } from "./TweeterRequest";

export interface FollowUnfollowRequest extends TweeterRequest {
  readonly token: string;
  readonly userToFollowUnfollow: UserDto;
}
