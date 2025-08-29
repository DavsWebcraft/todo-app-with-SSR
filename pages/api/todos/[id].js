import { todoStore } from "../../../lib/todoStore";

// Using CRUDE for single todo
export default function handler(req, res) {
  const { id } = req.query;
  const todoId = parseInt(id);

  if (req.method === "GET") {
    try {
      const todo = todoStore.getTodoById(todoId);

      if (!todo) {
        return res.status(404).json({ error: "Todo not found" });
      }

      res.status(200).json(todo);
    } catch (error) {
      console.error("Error fetching todo:", error);
      res.status(500).json({ error: "Failed to fetch todo" });
    }
  } else if (req.method === "PUT") {
    try {
      const { title, description, completed } = req.body;

      const updatedTodo = todoStore.updateTodo(todoId, {
        ...(title !== undefined && { title: title.trim() }),
        ...(description !== undefined && { description: description.trim() }),
        ...(completed !== undefined && { completed }),
      });

      if (!updatedTodo) {
        return res.status(404).json({ error: "Todo not found" });
      }

      res.status(200).json(updatedTodo);
    } catch (error) {
      console.error("Error updating todo:", error);
      res.status(500).json({ error: "Failed to update todo" });
    }
  } else if (req.method === "DELETE") {
    try {
      const deletedTodo = todoStore.deleteTodo(todoId);

      if (!deletedTodo) {
        return res.status(404).json({ error: "Todo not found" });
      }

      res.status(200).json({
        message: "Todo deleted successfully",
        todo: deletedTodo,
      });
    } catch (error) {
      console.error("Error deleting todo:", error);
      res.status(500).json({ error: "Failed to delete todo" });
    }
  } else {
    res.setHeader("Allow", ["GET", "PUT", "DELETE"]);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
