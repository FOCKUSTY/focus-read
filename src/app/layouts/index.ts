import { NoLayout } from "./nolayout";

export const Layouts = {
  NoLayout,
} as const;

export type Layouts = (typeof Layouts)[keyof typeof Layouts];
