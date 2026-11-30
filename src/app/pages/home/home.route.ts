import { convertToRouteModule } from "@/utils";

export const HomeRoute = convertToRouteModule(import("./home.module"));
export default HomeRoute;
