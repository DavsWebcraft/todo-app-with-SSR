import { todoStore } from "../../../lib/todoStore";

// GET - Get todo counts by status
export default function handler(req, res) {
  if (req.method === "GET") {
    try {
      const counts = todoStore.getTodoCounts();
      res.status(200).json(counts);
    } catch (error) {
      console.error("Error fetching todo counts:", error);
      res.status(500).json({ error: "Failed to fetch todo counts" });
    }
  } else {
    res.setHeader("Allow", ["GET"]);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
