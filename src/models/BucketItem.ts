import { Schema, model, models, Types } from "mongoose";

export interface IBucketItem {
  _id: Types.ObjectId;
  title: string;
  doneAt: Date | null;
  photo?: { url: string; publicId: string } | null;
  createdAt: Date;
  updatedAt: Date;
}

const BucketItemSchema = new Schema<IBucketItem>(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    doneAt: { type: Date, default: null },
    photo: {
      type: new Schema({ url: String, publicId: String }, { _id: false }),
      default: null,
    },
  },
  { timestamps: true }
);

export default models.BucketItem || model<IBucketItem>("BucketItem", BucketItemSchema);