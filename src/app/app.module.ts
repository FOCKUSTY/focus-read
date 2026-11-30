import { RouterModule, Routes } from "@angular/router";
import { useLayout } from "../utils/use-layout";
import { Layouts } from "./layouts";
import { NgModule } from "@angular/core";
import { PAGES_ROUTES } from "./pages";

export const routes: Routes = [
  useLayout({
    layout: Layouts.NoLayout,
    routes: PAGES_ROUTES,
  }),
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export default class AppModule {}
