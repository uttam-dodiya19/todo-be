import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import cors from "cors";
import todoRoutes from "./routes/todos.js";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import errorHandler from "./middleware/errorHandler.js";
import { config } from "./utils/config.js";
import { protect, restrictTo } from "./middleware/protect.js";
import { Role } from "./models/User.js";

const app = express();

app.use(
  cors({
    origin: config.FRONT_END_URL?.split(",").map((url) => url.trim()),
    credentials: true,
  }),
);

app.use(express.json());

app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

mongoose
  .connect(config.MONGO_URI)
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => console.error("MongoDB connection error:", err));

app.use("/todos", protect, todoRoutes);
app.use("/auth", authRoutes);
app.use("/admin", protect, restrictTo("admin" as Role), userRoutes);
app.use(errorHandler);

app.listen(config.PORT, () => {
  console.log(`Server running on port ${config.PORT}`);
});
