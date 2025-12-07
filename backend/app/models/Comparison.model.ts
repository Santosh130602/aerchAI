import { Schema, model, Types, Document } from 'mongoose';
import type { IRFP } from './Rfp.model.js';

export interface IComparison extends Document {
  _id: Types.ObjectId;
  rfp: Types.ObjectId | IRFP;
  rfpId?: Types.ObjectId;
  computedScores: any;
  recommendedVendorId?: Types.ObjectId;
  rationale?: string;
  createdAt: Date;
}

const ComparisonSchema = new Schema<IComparison>(
  {
    rfp: { type: Schema.Types.ObjectId, ref: 'RFP', required: true },
    rfpId: { type: Schema.Types.ObjectId, ref: 'RFP' },
    computedScores: { type: Schema.Types.Mixed, required: true },
    recommendedVendorId: { type: Schema.Types.ObjectId, ref: 'Vendor' },
    rationale: { type: String },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: false },
  }
);

ComparisonSchema.index({ rfp: 1 });
ComparisonSchema.index({ recommendedVendorId: 1 });

export const Comparison = model<IComparison>('Comparison', ComparisonSchema);
