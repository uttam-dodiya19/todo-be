import { Request, Response, NextFunction } from "express";
import { QueryFilter } from "mongoose";
import Todo, { ITodo } from "../models/Todo.js";
import AppError from "../utils/AppError.js";

// whole number >= 1; anything else falls back to the default
const toPositiveInt = (value: unknown, fallback: number): number => {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) && n >= 1 ? n : fallback;
};

// GET /todos
export const getTodos = async (req: Request, res: Response): Promise<void> => {
  const filter: QueryFilter<ITodo> = { user: req.user!._id };

  // Filter by completed
  if (req.query.completed !== undefined) {
    filter.completed = req.query.completed === "true";
  }

  // Filter by priority
  if (typeof req.query.priority === "string") {
    filter.priority = req.query.priority as ITodo["priority"];
  }

  // Search by title; cap length, since regex search can't use an index anyway
  if (typeof req.query.search === "string") {
    const escaped = req.query.search
      .slice(0, 100)
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.title = {
      $regex: escaped,
      $options: "i", // Case-insensitive search is standard
    };
  }

  const page = toPositiveInt(req.query.page, 1);
  const limit = Math.min(toPositiveInt(req.query.limit, 10), 50);
  const skip = (page - 1) * limit;
  const sortBy = req.query.sortBy;
  const sortField =
    typeof sortBy === "string" &&
    ["createdAt", "title", "priority", "completed"].includes(sortBy)
      ? sortBy
      : "createdAt";
  const sortOrder = req.query.order === "asc" ? 1 : -1;

  const [todos, total] = await Promise.all([
    Todo.find(filter)
      .sort({ [sortField]: sortOrder, _id: sortOrder })
      .skip(skip)
      .limit(limit)
      .lean(),
    Todo.countDocuments(filter),
  ]);

  res.json({
    message: "Todos fetched successfully",
    data: todos,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  });
};

// GET /todos/:id
export const getTodoById = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const todo = await Todo.findOne({ _id: req.params.id, user: req.user!._id });
  if (!todo) {
    return next(new AppError("Todo not found", 404));
  }
  res.json({ message: "Todo is fetch successfully", data: todo });
};

// POST /todos
export const createTodo = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { title, priority } = req.body;
  const newTodo = await Todo.create({
    title,
    priority,
    user: req.user!._id,
  });

  res
    .status(201)
    .json({ message: "Todo is created successfully", data: newTodo });
};

// PUT /todos/:id
export const updateTodo = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const { title, completed, priority } = req.body;
  const todo = await Todo.findOneAndUpdate(
    { _id: req.params.id, user: req.user!._id },
    { title, completed, priority },
    { new: true, runValidators: true },
  );
  if (!todo) {
    return next(new AppError("Todo not found", 404));
  }
  res.json({ message: "Todo is updated successfully", data: todo });
};

// DELETE /todos/:id
export const deleteTodo = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const todo = await Todo.findOneAndDelete({
    _id: req.params.id,
    user: req.user!._id,
  });
  if (!todo) {
    return next(new AppError("Todo not found", 404));
  }
  res.json({ message: "Todo is deleted successfully" });
};
