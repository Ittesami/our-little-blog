import { Schema, model, models, Types } from "mongoose";

/** A note sent to the blog owner by the visitor (Ishra). Separate from the owner's "message of the day". */
export interface ILetter {
  _id: Types.ObjectId;
  text: string;
  seenAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const LetterSchema = new Schema<ILetter>(
  {
    text: { type: String, required: true, maxlength: 2000 },
    seenAt: { type: Date, default: null, index: true },
  },
  { timestamps: true }
);

LetterSchema.index({ createdAt: -1 });

export default models.Letter || model<ILetter>("Letter", LetterSchema);
