import { NextFunction, Request, Response } from "express";
import User from "../models/User.js";
import jwt, { SignOptions } from "jsonwebtoken";
import { config } from "../utils/config.js";

const signToken = (id: string) =>
  jwt.sign({ id }, config.JWT_SECRET, {
    expiresIn: config.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  });

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const { name, email, password } = req.body;
  const user = await User.create({ name, email, password });

  res.status(201).json({
    message: "user is created successfully",
    data: {
      user: { id: user?.id, name: user?.name, email: user?.email },
      token: signToken(user?.id),
    },
  });
};
