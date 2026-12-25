import { Schema, model, models, Types } from "mongoose";

/** A sealed letter for a particular moment ("open when you miss me"). */
export interface IOpenWhen {
  _id: Types.ObjectId;
  label: string;
  text: string;
  openedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const OpenWhenSchema = new Schema<IOpenWhen>(
  {
    label: { type: String, required: true, trim: true, maxlength: 80 },
    text: { type: String, required: true, maxlength: 4000 },
    openedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default models.OpenWhen || model<IOpenWhen>("OpenWhen", OpenWhenSchema);