import { Schema, model, Types, Document } from 'mongoose';
import type { IUser } from './User.model.js';

export interface IRFP extends Document {
  _id: Types.ObjectId;
  title: string;
  descriptionRaw: string;
  requirements: any;
  budgetUsd?: number;
  deliveryDays?: number;
  paymentTerms?: string;
  warrantyMonths?: number;
  referenceToken: string;
  createdBy: Types.ObjectId | IUser;
  createdAt: Date;
}

const RFPSchema = new Schema<IRFP>(
  {
    title: { type: String, required: true },
    descriptionRaw: { type: String, required: true },
    requirements: { type: Schema.Types.Mixed, required: true },
    budgetUsd: { type: Number },
    deliveryDays: { type: Number },
    paymentTerms: { type: String },
    warrantyMonths: { type: Number },
    referenceToken: { type: String, required: true, unique: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: false },
  }
);

RFPSchema.index({ createdBy: 1 });
RFPSchema.index({ referenceToken: 1 }, { unique: true });

export const RFP = model<IRFP>('RFP', RFPSchema);
