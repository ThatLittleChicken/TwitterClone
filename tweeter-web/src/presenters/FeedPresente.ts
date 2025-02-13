import { StatusService } from "../model/service/StatusService";
import { StatusItemPresenter, StatusItemView } from "./StatusItemPresenter";

export class FeedPresenter extends StatusItemPresenter {
  private StatusService: StatusService;

  public constructor(view: StatusItemView) {
    super(view);
    this.StatusService = new StatusService();
  }
}
