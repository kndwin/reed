import { getOpenCount } from "../issue/issue.pure.ts"

export const getTitle = (issues: ReadonlyArray<{ readonly done: boolean }>) =>
  getOpenCount(issues) > 0 ? `${getOpenCount(issues)} open` : "All done"
