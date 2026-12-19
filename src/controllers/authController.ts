import { NextFunction, Request, Response } from "express";

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    res.status(201).json({ message: "user is created successfully" });
  } catch (error) {
    next(error);
  }
};
