import { Request, Response } from "express";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import { config } from "../utils/config.js";
import AppError from "../utils/AppError.js";

const signToken = (id: string) =>
  jwt.sign({ id }, config.JWT_SECRET, {
    expiresIn: config.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });

export const registerUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { name, email, password } = req.body;
  const user = await User.create({ name, email, password });

  res.status(201).json({
    token: signToken(user.id),
    user: { name: user.name, email: user.email },
  });
};

export const loginUser = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;
  if (!email || !password) {
    throw new AppError("Email and password required", 400);
  }

  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError("Invalid email or password", 401);
  }

  res.json({
    token: signToken(user.id),
    user: { id: user.id, name: user.name, email: user.email },
  });
};
