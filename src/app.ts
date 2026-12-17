import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import cors from "cors";
import todoRoutes from "./routes/todos.js";
import errorHandler from "./middleware/errorHandler.js";
import { config } from "./utils/config.js";

const app = express();

app.use(
  cors({
    origin: config.CLIENT_URL,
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

app.use("/todos", todoRoutes);
app.use(errorHandler);

app.listen(config.PORT, () => {
  console.log(`Server running on port ${config.PORT}`);
});

// MONGO_URI=mongodb+srv://uttamdodiya18_db_user:KPxMajkbvUIlTz3q@cluster0.fwaoxon.mongodb.net/
// PORT=3000
// FRONT_END_URL=["http://localhost:5173", "http://192.168.2.83:5173"]
// JWT_SECRET=14156285edf85eacc7a51706f19198c747af3075c4a349b32a78011868eea079
// JWT_EXPIRES_IN=7d
