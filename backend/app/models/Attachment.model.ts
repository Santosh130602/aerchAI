import { Schema, model, Types, Document } from 'mongoose';
import type { IProposal } from './Proposal.model.js';

export interface IAttachment extends Document {
  _id: Types.ObjectId;
  proposal: Types.ObjectId | IProposal;
  proposalId?: Types.ObjectId;
  filename: string;
  s3Key: string;      // can still use this name for local key/path
  contentType?: string;
  size?: number;
  createdAt: Date;
}

const AttachmentSchema = new Schema<IAttachment>(
  {
    proposal: { type: Schema.Types.ObjectId, ref: 'Proposal', required: true },
    proposalId: { type: Schema.Types.ObjectId, ref: 'Proposal' },
    filename: { type: String, required: true },
    s3Key: { type: String, required: true, unique: true },
    contentType: { type: String },
    size: { type: Number },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: false },
  }
);

AttachmentSchema.index({ proposal: 1 });
AttachmentSchema.index({ s3Key: 1 }, { unique: true });

export const Attachment = model<IAttachment>('Attachment', AttachmentSchema);
