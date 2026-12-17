import { Response } from "express";
import Todo from "../models/Todo.js";
import AppError from "../utils/AppError.js";
import { AuthRequest } from "../middleware/protect.js";

// GET /todos
export const getTodos = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  const filter: any = { user: req.user!._id };

  // Filter by completed
  if (req.query.completed !== undefined) {
    filter.completed = req.query.completed === "true";
  }

  // Filter by priority
  if (req.query.priority) {
    filter.priority = req.query.priority as string;
  }

  // Search by title
  if (req.query.search) {
    const searchTerm = req.query.search as string;
    const escaped = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.title = {
      $regex: escaped,
      $options: "i", // Case-insensitive search is standard
    };
  }

  const page = Number(req.query.page) || 1;
  const limit = Math.min(Number(req.query.limit) || 10, 50);
  const skip = (page - 1) * limit;
  const sortField = ["createdAt", "title", "priority", "completed"].includes(
    req.query.sortBy as string,
  )
    ? (req.query.sortBy as string)
    : "createdAt";
  const sortOrder = req.query.order === "asc" ? 1 : -1;

  const [todos, total] = await Promise.all([
    Todo.find(filter)
      .sort({ [sortField]: sortOrder })
      .skip(skip)
      .limit(limit),
    Todo.countDocuments(filter),
  ]);

  res.json({
    message: "Todos is fetch successfully",
    data: todos,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
};

// GET /todos/:id
export const getTodoById = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  const todo = await Todo.findOne({
    _id: req.params.id,
    user: req.user!._id,
  });
  if (!todo) {
    throw new AppError("Todo not found", 404);
  }
  res.json({ message: "Todo is fetch successfully", data: todo });
};

// POST /todos
export const createTodo = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  const { title, priority } = req.body;
  const newTodo = await Todo.create({
    title,
    priority,
    user: req.user!._id, // Associate the todo with the authenticated user
  });

  res
    .status(201)
    .json({ message: "Todo is created successfully", data: newTodo });
};

// PUT /todos/:id
export const updateTodo = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  const todo = await Todo.findOneAndUpdate(
    { _id: req.params.id, user: req.user!._id },
    req.body,
    {
      new: true,
      runValidators: true,
    },
  );
  if (!todo) {
    throw new AppError("Todo not found", 404);
  }
  res.json({ message: "Todo is updated successfully", data: todo });
};

// DELETE /todos/:id
export const deleteTodo = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  const todo = await Todo.findOneAndDelete({
    _id: req.params.id,
    user: req.user!._id,
  });
  if (!todo) {
    throw new AppError("Todo not found", 404);
  }
  res.json({ message: "Todo is deleted successfully" });
};
