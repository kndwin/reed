import { describe, expect, it } from "@effect/vitest"
import { getRemainingLabel, getVisibleTodos } from "./todo-list.pure.ts"

const todos = [
  { id: "1", title: "Write a rule", done: true },
  { id: "2", title: "Break it", done: false }
]

describe("getVisibleTodos", () => {
  it("filters by done", () => {
    // Arrange
    const filters = ["all", "active", "done"] as const
    // Act
    const visible = filters.map((filter) => getVisibleTodos({ todos, filter }).map((todo) => todo.id))
    // Assert
    expect(visible).toEqual([["1", "2"], ["2"], ["1"]])
  })
})

describe("getRemainingLabel", () => {
  it("counts the todos left", () => {
    // Arrange
    const lists = [todos, todos.slice(0, 1), [...todos, { id: "3", title: "Fix it", done: false }]]
    // Act
    const labels = lists.map((list) => getRemainingLabel({ todos: list }))
    // Assert
    expect(labels).toEqual(["1 left", "All done", "2 left"])
  })
})
