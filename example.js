import {createTask, toggleTask, addTask, removeTask, findTask, countActive, summarizeTasks} from './src/todo.js'

let tasks = []

tasks = addTask(tasks, 'Купить хлеб')
tasks = addTask(tasks, 'Выучить JavaScript')
tasks = addTask(tasks, 'Сделать домашку')

console.log('Все задачи:', tasks)

tasks[0] = toggleTask(tasks[0])
console.log('После выполнения:', tasks)
console.log('Найденная задача:', findTask(tasks, 'Купить хлеб'))
console.log('Активных задач:', countActive(tasks))
console.log('Статистика:', summarizeTasks(tasks))
tasks = removeTask(tasks, 'Сделать домашку')
console.log('После удаления:', tasks)