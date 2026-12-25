import { Schema, model, models, Types } from "mongoose";

export interface IMessage {
  _id: Types.ObjectId;
  date: Date;
  text: string;
  audio?: { url: string; publicId: string } | null;
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    date: { type: Date, required: true, unique: true, index: true },
    // Empty when the message is only a voice note.
    text: { type: String, default: "", maxlength: 2000 },
    audio: {
      type: new Schema({ url: String, publicId: String }, { _id: false }),
      default: null,
    },
  },
  { timestamps: true }
);

export default models.Message || model<IMessage>("Message", MessageSchema);