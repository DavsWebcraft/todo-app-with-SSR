import { todoStore } from "../../../lib/todoStore";

// GET - Fetch all todos with pagination
// POST - Create a new todo
export default function handler(req, res) {
  if (req.method === "GET") {
    try {
      const { page = 1, limit = 10, status = "all" } = req.query;

      const result = todoStore.getTodosWithFilter(
        parseInt(page),
        parseInt(limit),
        status
      );

      res.status(200).json(result);
    } catch (error) {
      console.error("Error fetching todos:", error);
      res.status(500).json({ error: "Failed to fetch todos" });
    }
  } else if (req.method === "POST") {
    try {
      const { title, description, completed = false } = req.body;

      if (!title || title.trim() === "") {
        return res.status(400).json({ error: "Title is required" });
      }

      const newTodo = todoStore.createTodo({
        title: title.trim(),
        description: description?.trim() || "",
        completed,
      });

      res.status(201).json(newTodo);
    } catch (error) {
      console.error("Error creating todo:", error);
      res.status(500).json({ error: "Failed to create todo" });
    }
  } else {
    res.setHeader("Allow", ["GET", "POST"]);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
