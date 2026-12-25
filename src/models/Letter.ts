import { Schema, model, models, Types } from "mongoose";

/** A note sent to the blog owner by the visitor (Ishra). Separate from the owner's "message of the day". */
export interface ILetter {
  _id: Types.ObjectId;
  text: string;
  audio?: { url: string; publicId: string } | null;
  seenAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const LetterSchema = new Schema<ILetter>(
  {
    // Empty when the note is only a voice recording.
    text: { type: String, default: "", maxlength: 2000 },
    audio: {
      type: new Schema({ url: String, publicId: String }, { _id: false }),
      default: null,
    },
    seenAt: { type: Date, default: null, index: true },
  },
  { timestamps: true }
);

LetterSchema.index({ createdAt: -1 });

export default models.Letter || model<ILetter>("Letter", LetterSchema);