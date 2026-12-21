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
  try {
    const { name, email, password } = req.body;
    const response = await User.create({ name, email, password });
    const { password: _password, ...userInfo } = response;

    res.status(201).json({
      message: "user is created successfully",
      data: {
        user: userInfo,
        token: signToken(userInfo?.id),
      },
    });
  } catch (error: any) {
    if (error?.code === 11000) {
      res.status(409).json({ message: "Email already registered" });
    }

    next(error);
  }
};
