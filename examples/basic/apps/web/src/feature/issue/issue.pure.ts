export const getOpenCount = (issues: ReadonlyArray<{ readonly done: boolean }>) =>
  issues.filter((issue) => !issue.done).length
