import { Schema, model, Types, Document } from 'mongoose';
import type { IRFP } from './Rfp.model.js';
import type { IVendor } from './Vendor.model.js';

export interface IProposal extends Document {
  _id: Types.ObjectId;
  rfp: Types.ObjectId | IRFP;
  vendor: Types.ObjectId | IVendor;
  rfpId?: Types.ObjectId;
  vendorId?: Types.ObjectId;

  priceUsd?: number;
  lineItems?: any;
  deliveryDays?: number;
  warrantyMonths?: number;
  paymentTerms?: string;
  completenessScore?: number;
  parsedAt?: Date;
  rawEmailBody?: string;
  attachmentsMeta?: any;
  sentRfpReference?: string;
  createdAt: Date;
}

const ProposalSchema = new Schema<IProposal>(
  {
    rfp: { type: Schema.Types.ObjectId, ref: 'RFP', required: true },
    vendor: { type: Schema.Types.ObjectId, ref: 'Vendor', required: true },
    rfpId: { type: Schema.Types.ObjectId, ref: 'RFP' },
    vendorId: { type: Schema.Types.ObjectId, ref: 'Vendor' },

    priceUsd: { type: Number },
    lineItems: { type: Schema.Types.Mixed },
    deliveryDays: { type: Number },
    warrantyMonths: { type: Number },
    paymentTerms: { type: String },
    completenessScore: { type: Number },
    parsedAt: { type: Date },
    rawEmailBody: { type: String },
    attachmentsMeta: { type: Schema.Types.Mixed },
    sentRfpReference: { type: String },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: false },
  }
);

ProposalSchema.index({ rfp: 1 });
ProposalSchema.index({ vendor: 1 });
ProposalSchema.index({ priceUsd: 1 });
ProposalSchema.index({ parsedAt: 1 });

export const Proposal = model<IProposal>('Proposal', ProposalSchema);
