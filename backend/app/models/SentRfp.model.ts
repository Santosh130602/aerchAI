import { Schema, model, Types, Document } from 'mongoose';
import type { IRFP } from './Rfp.model.js';
import type { IVendor } from './Vendor.model.js';

export type SentStatus = 'DRAFT' | 'SENT' | 'BOUNCED' | 'DELIVERED' | 'FAILED';

export interface ISentRFP extends Document {
  _id: Types.ObjectId;
  rfp: Types.ObjectId | IRFP;
  vendor: Types.ObjectId | IVendor;
  rfpId?: Types.ObjectId;
  vendorId?: Types.ObjectId;
  sentAt?: Date;
  status: SentStatus;
  messageId?: string;
  replyTo?: string;
  referenceId: string;
  createdAt: Date;
}

const SentRFPSchema = new Schema<ISentRFP>(
  {
    rfp: { type: Schema.Types.ObjectId, ref: 'RFP', required: true },
    vendor: { type: Schema.Types.ObjectId, ref: 'Vendor', required: true },

    rfpId: { type: Schema.Types.ObjectId, ref: 'RFP' },
    vendorId: { type: Schema.Types.ObjectId, ref: 'Vendor' },

    sentAt: { type: Date },
    status: {
      type: String,
      enum: ['DRAFT', 'SENT', 'BOUNCED', 'DELIVERED', 'FAILED'],
      default: 'DRAFT',
    },
    messageId: { type: String },
    replyTo: { type: String },
    referenceId: { type: String, required: true, unique: true },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: false },
  }
);

SentRFPSchema.index({ rfp: 1 });
SentRFPSchema.index({ vendor: 1 });
SentRFPSchema.index({ status: 1 });
SentRFPSchema.index({ referenceId: 1 }, { unique: true });

export const SentRFP = model<ISentRFP>('SentRFP', SentRFPSchema);
