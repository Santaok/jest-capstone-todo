import {createTask, toggleTask, addTask, removeTask, findTask, countActive, summarizeTasks, loadTasks, scheduleAutosave,} from "./todo"

describe("createTask", () => {
  test("создаёт активную задачу", () => {
    expect(createTask("Хлеб")).toEqual({ title: "Хлеб", done: false })
  })

  test.each([[""], [null], [undefined]])(
    "бросает ошибку на входе %p",
    (bad) => {
      expect(() => createTask(bad)).toThrow("Название задачи обязательно")
    }
  )
})
describe("toggleTask", () => {
  test("переключает активную задачу в выполненную и не меняет исходную", () => {
    const task = { title: "Купить хлеб", done: false }
    const result = toggleTask(task)

    expect(result).toEqual({ title: "Купить хлеб", done: true })
    expect(result).not.toBe(task)
    expect(task).toEqual({ title: "Купить хлеб", done: false })
  })
  test("переключает выполненную задачу обратно", () => {
    expect(toggleTask({ title: "Учёба", done: true })).toEqual({
      title: "Учёба",
      done: false,
    })
  })
})

describe("addTask", () => {
  test("возвращает новый массив с новой задачей", () => {
    const tasks = [{ title: "Старая", done: false }]
    const result = addTask(tasks, "Новая")
    expect(result).toEqual([
      { title: "Старая", done: false },
      { title: "Новая", done: false },
    ])
    expect(result).not.toBe(tasks)
    expect(tasks).toEqual([{ title: "Старая", done: false }])
  })

  test("использует проверку createTask для названия", () => {
    expect(() => addTask([], "")).toThrow("Название задачи обязательно")
  })
})

describe("removeTask", () => {
  test("возвращает новый массив без задачи с указанным названием", () => {
    const tasks = [
      { title: "Хлеб", done: false },
      { title: "Молоко", done: true },
    ]
    const result = removeTask(tasks, "Хлеб")
    expect(result).toEqual([{ title: "Молоко", done: true }])
    expect(result).not.toBe(tasks)
    expect(tasks).toHaveLength(2)
  })

  test("если задача не найдена, возвращает копию исходного массива", () => {
    const tasks = [{ title: "Хлеб", done: false }]
    const result = removeTask(tasks, "Молоко")

    expect(result).toEqual(tasks)
    expect(result).not.toBe(tasks)
  })
})
describe("findTask", () => {
  const tasks = [
    { title: "Хлеб", done: false },
    { title: "Молоко", done: true },
  ]

  test("возвращает найденную задачу", () => {
    expect(findTask(tasks, "Молоко")).toEqual({ title: "Молоко", done: true })
  })

  test("возвращает undefined, если задача не найдена", () => {
    expect(findTask(tasks, "Сыр")).toBeUndefined()
  })
})

describe("countActive", () => {
  test("считает только невыполненные задачи", () => {
    expect(
      countActive([
        { title: "Одна", done: false },
        { title: "Две", done: true },
        { title: "Три", done: false },
      ])
    ).toBe(2)
  })

  test("для пустого списка возвращает ноль", () => {
    expect(countActive([])).toBe(0);
  })
})
describe("summarizeTasks", () => {
  test("возвращает сводку по задачам", () => {
    const tasks = [
      { title: "Хлеб", done: false },
      { title: "Молоко", done: true },
      { title: "Сыр", done: false },
    ]

    expect(summarizeTasks(tasks)).toMatchSnapshot()
  })
  test("корректно обрабатывает пустой список", () => {
    expect(summarizeTasks([])).toEqual({
      total: 0,
      active: 0,
      done: 0,
      titles: [],
    })
  })
})
describe("loadTasks", () => {
  test("загружает названия и преобразует их в задачи", async () => {
    const fetchTitles = jest.fn().mockResolvedValue(["Хлеб", "Молоко"])
    const api = { fetchTitles }

    await expect(loadTasks(api)).resolves.toEqual([
      { title: "Хлеб", done: false },
      { title: "Молоко", done: false },
    ])
    expect(fetchTitles).toHaveBeenCalledTimes(1)
    expect(fetchTitles).toHaveBeenCalledWith()
  })



  test("пробрасывает ошибку сети", async () => {
    const fetchTitles = jest.fn().mockRejectedValue(new Error("Ошибка сети"))
    await expect(loadTasks({ fetchTitles })).rejects.toThrow("Ошибка сети")
    expect(fetchTitles).toHaveBeenCalledTimes(1)
  })
})

describe("scheduleAutosave", () => {
  afterEach(() => {
    jest.useRealTimers()
  })

  test("сохраняет задачи после указанной задержки", () => {
    jest.useFakeTimers();
    const tasks = [{ title: "Хлеб", done: false }]
    const storage = { save: jest.fn() }
    const timerId = scheduleAutosave(storage, tasks, 500)

    expect(storage.save).not.toHaveBeenCalled()
    jest.advanceTimersByTime(499);
    expect(storage.save).not.toHaveBeenCalled()
    jest.advanceTimersByTime(1);
    expect(storage.save).toHaveBeenCalledTimes(1)
    expect(storage.save).toHaveBeenCalledWith(tasks)
    expect(timerId).toBeDefined();
  })
  test("использует задержку по умолчанию 1000 мс", () => {
    jest.useFakeTimers();
    const tasks = [];
    const storage = { save: jest.fn() }

    scheduleAutosave(storage, tasks)
    jest.advanceTimersByTime(999)
    expect(storage.save).not.toHaveBeenCalled()
    jest.advanceTimersByTime(1)
    expect(storage.save).toHaveBeenCalledWith(tasks)
  })
})
