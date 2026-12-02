import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";

import { Read } from "./read.component";
import { Pages } from "@/enums";

const routes: Routes = [
  {
    path: Pages.read,
    component: Read,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export default class ReadModule {}
