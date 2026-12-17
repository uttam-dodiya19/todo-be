import { Request, Response, NextFunction } from "express";
import AppError from "../utils/AppError.js";

const errorHandler = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction,
): any => {
  // Mongoose ValidationError — missing required field, wrong type etc
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors || {}).map((e: any) => e.message);
    return res.status(400).json({ message: messages.join(", ") });
  }

  // Mongoose CastError — invalid ID format
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid ID format" });
  }

  // custom AppError — carries its own status code
  if (err instanceof AppError || err.statusCode) {
    return res.status(err.statusCode || 500).json({ message: err.message });
  }
  // duplicate email: MongoDB error code 11000 (not a ValidationError!)
  if (err.code === 11000) {
    return res.status(409).json({ message: "Email already registered" });
  }

  // bad or tampered token
  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({ message: "Invalid token" });
  }

  // expired token
  if (err.name === "TokenExpiredError") {
    return res
      .status(401)
      .json({ message: "Token expired, please login again" });
  }

  // fallback — unknown server error
  console.error(err);
  return res.status(500).json({ message: "Something went wrong" });
};

export default errorHandler;
