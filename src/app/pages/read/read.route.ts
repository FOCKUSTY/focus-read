import { convertToRouteModule } from "@/utils";

export const ReadRoute = convertToRouteModule(import("./read.module"));
export default ReadRoute;
