let todos = [
  {
    id: 1,
    title: "Learn Next.js",
    description: "Master the basics of Next.js framework",
    completed: false,
    createdAt: "2025-08-28T00:00:00.000Z",
    updatedAt: "2025-08-28T00:00:00.000Z",
  },
  {
    id: 2,
    title: "Build a todo app with SSR",
    description:
      "Create a full-stack todo application with server side rendering",
    completed: true,
    createdAt: "2025-08-28T00:00:00.000Z",
    updatedAt: "2025-08-28T00:00:00.000Z",
  },
  {
    id: 3,
    title: "Deploy to Vercel",
    description: "Deploy the todo app to Vercel platform",
    completed: false,
    createdAt: "2025-08-28T00:00:00.000Z",
    updatedAt: "2025-08-28T00:00:00.000Z",
  },
];

let nextId = 4;

export const todoStore = {
  getAllTodos() {
    return [...todos];
  },

  getTodoById(id) {
    return todos.find((todo) => todo.id === id);
  },

  createTodo(todoData) {
    const newTodo = {
      id: nextId++,
      title: todoData.title,
      description: todoData.description || "",
      completed: todoData.completed || false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    todos.unshift(newTodo);
    return newTodo;
  },

  updateTodo(id, updates) {
    const todoIndex = todos.findIndex((todo) => todo.id === id);
    if (todoIndex === -1) {
      return null;
    }

    const updatedTodo = {
      ...todos[todoIndex],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    todos[todoIndex] = updatedTodo;
    return updatedTodo;
  },

  deleteTodo(id) {
    const todoIndex = todos.findIndex((todo) => todo.id === id);
    if (todoIndex === -1) {
      return null;
    }

    const deletedTodo = todos[todoIndex];
    todos.splice(todoIndex, 1);
    return deletedTodo;
  },

  getTodosWithFilter(page = 1, limit = 10, status = "all") {
    let filteredTodos = [...todos];

    if (status === "pending") {
      filteredTodos = filteredTodos.filter((todo) => !todo.completed);
    } else if (status === "completed") {
      filteredTodos = filteredTodos.filter((todo) => todo.completed);
    }

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedTodos = filteredTodos.slice(startIndex, endIndex);
    const total = filteredTodos.length;
    const totalPages = Math.ceil(total / limit);

    return {
      data: paginatedTodos,
      total,
      page,
      limit,
      totalPages,
    };
  },

  getTodoCounts() {
    const all = todos.length;
    const completed = todos.filter((todo) => todo.completed).length;
    const pending = all - completed;

    return {
      all,
      completed,
      pending,
    };
  },
};
