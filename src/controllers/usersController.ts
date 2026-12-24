import { NextFunction, Request, Response } from "express";
import { QueryFilter } from "mongoose";
import User, { IUser, toPublicUser } from "../models/User.js";
import { toPositiveInt } from "../utils/helperFun.js";
import AppError from "../utils/AppError.js";

export const getUsers = async (req: Request, res: Response): Promise<void> => {
  const filter: QueryFilter<IUser> = {};

  if (typeof req.query.search === "string") {
    const escaped = req.query.search
      .slice(0, 100)
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.name = {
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
    ["createdAt", "name", "email", "role"].includes(sortBy)
      ? sortBy
      : "createdAt";
  const sortOrder = req.query.order === "asc" ? 1 : -1;

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ [sortField]: sortOrder, _id: sortOrder })
      .skip(skip)
      .limit(limit)
      .select("-password"),
    User.countDocuments(filter),
  ]);

  res.json({
    message: "Users fetched successfully",
    data: users.map(toPublicUser),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  });
};

export const updateUserRole = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const { role } = req.body;

  const user = await User.findOneAndUpdate(
    { _id: req.params.id },
    { role },
    { new: true, runValidators: true },
  );

  if (!user) {
    return next(new AppError("User not found", 404));
  }
  res.json({ message: "User role is updated successfully", data: toPublicUser(user) });
};
