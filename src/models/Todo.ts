import { Schema, model, Document, Types } from "mongoose";

export interface ITodo extends Document {
  title: string;
  completed: boolean;
  priority: "low" | "medium" | "high";
  user: Types.ObjectId;
}

const todoSchema = new Schema<ITodo>(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minLength: [3, "Title must be at least 3 characters"],
    },
    completed: { type: Boolean, default: false },
    priority: {
      type: String,
      default: "low",
      enum: ["low", "medium", "high"],
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

// covers the list query (filter by user, sort by createdAt); also serves user-only lookups
todoSchema.index({ user: 1, createdAt: -1 });

export default model<ITodo>("Todo", todoSchema);
