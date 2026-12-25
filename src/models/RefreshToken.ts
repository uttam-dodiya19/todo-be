import { Document, model, Schema, Types } from "mongoose";
import crypto from "crypto";

export interface IRefreshToken extends Document {
  user: Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
}

const createHash = (token: string) =>
  crypto.createHash("sha256").update(token).digest("hex");

const refreshTokenSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  codeHash: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true },
});

refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default model<IRefreshToken>("RefreshToken", refreshTokenSchema);
