import { NextFunction, Request, Response } from "express";
import User, { IUser, toPublicUser } from "../models/User.js";
import jwt, { SignOptions } from "jsonwebtoken";
import { config } from "../utils/config.js";
import AppError from "../utils/AppError.js";

const signAccessToken = (id: string) =>
  jwt.sign({ id }, config.JWT_ACCESS_SECRET, {
    expiresIn: config.JWT_ACCESS_EXPIRES_IN as SignOptions["expiresIn"],
  });

const signRefreshToken = (id: string) =>
  jwt.sign({ id }, config.JWT_REFRESH_SECRET, {
    expiresIn: config.JWT_REFRESH_EXPIRES_IN as SignOptions["expiresIn"],
  });

const buildAuthResponse = (user: IUser) => ({
  user: toPublicUser(user),
  accessToken: signAccessToken(user.id),
  refreshToken: signRefreshToken(user.id),
});

export const register = async (req: Request, res: Response): Promise<void> => {
  const { name, email, password } = req.body;
  const user = await User.create({ name, email, password });

  res.status(201).json({
    message: "Registration successful",
    data: buildAuthResponse(user),
  });
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const { email, password } = req.body;
  if (
    !email ||
    !password ||
    typeof email !== "string" ||
    typeof password !== "string"
  )
    return next(new AppError("Email and password required", 400));

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
    "+password",
  );

  if (!user || !(await user?.comparePassword(password))) {
    return next(new AppError("Invalid email or password", 401));
  }

  res.status(200).json({
    message: "Login successful",
    data: buildAuthResponse(user),
  });
};
