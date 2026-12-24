import { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError.js";
import jwt from "jsonwebtoken";
import { config } from "../utils/config.js";
import User, { Role } from "../models/User.js";

export const protect = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  if (
    !req.headers.authorization ||
    !req.headers.authorization.startsWith("Bearer ")
  ) {
    return next(
      new AppError("Authentication token is missing or invalid.", 401),
    );
  }
  const token = req.headers.authorization.split(" ")[1];
  const decoded = jwt.verify(token, config.JWT_SECRET, {
    algorithms: ["HS256"],
  });
  if (typeof decoded === "string" || typeof decoded.id !== "string")
    return next(new AppError("Invalid token", 401));

  const user = await User.findById(decoded.id);
  if (!user)
    return next(new AppError("The user for this token no longer exists", 401));

  req.user = user;

  next();
};

export const restrictTo =
  (...roles: Role[]) =>
  (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError("user is not found", 401));
    }

    if (!roles.includes(req.user.role))
      return next(
        new AppError("You do not have permission to perform this action", 403),
      );
    next();
  };
