import { Request, Response, NextFunction } from "express";

const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  // for token expird or invalid token
  if (err.name === "TokenExpiredError") {
    res.status(401).json({ message: "token is expired" });
    return;
  }
  if (err.name === "JsonWebTokenError") {
    res.status(401).json({ message: "token is invalid" });
    return;
  }
  if (err.name === "ValidationError") {
    // Mongoose ValidationError — missing required field, wrong type etc
    const messages = Object.values(err.errors || {}).map((e: any) => e.message);
    res.status(400).json({ message: messages.join(", ") });
    return;
  }

  // Mongoose error for duplicate fields
  if (err?.code === 11000) {
    const field = Object.keys(err?.keyPattern || {});
    res.status(409).json({ message: `${field} already exists` });
    return;
  }
  // Mongoose CastError — invalid ID format
  if (err.name === "CastError") {
    res.status(400).json({ message: "Invalid ID format" });
    return;
  }

  // custom AppError — carries its own status code
  if (err.statusCode) {
    res.status(err.statusCode).json({ message: err.message });
    return;
  }

  // fallback — unknown server error
  console.error(err);
  res.status(500).json({ message: "Something went wrong" });
};

export default errorHandler;
