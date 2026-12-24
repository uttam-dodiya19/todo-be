import { Document, model, Schema } from "mongoose";
import bcrypt from "bcryptjs";
import { roles } from "../utils/content.js";

export type Role = (typeof roles)[number];

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  comparePassword(userPassword: string): Promise<boolean>;
  id: string;
  role: Role;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "name is required"],
    },
    email: {
      type: String,
      required: [true, "email is required"],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, "password is required"],
      minLength: [6, "Password must be at least 6 chartacters"],
      select: false,
    },
    role: {
      type: String,
      default: "user",
      enum: roles,
    },
  },
  { timestamps: true },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function (
  userPassword: string,
): Promise<boolean> {
  return bcrypt.compare(userPassword, this.password);
};

// the one shape of a user that leaves the API
export const toPublicUser = ({ id, name, email, role }: IUser) => ({
  id,
  name,
  email,
  role,
});

export default model<IUser>("User", userSchema);
