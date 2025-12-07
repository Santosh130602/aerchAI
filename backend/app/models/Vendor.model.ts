import { Schema, model, Types, Document } from 'mongoose';

export interface IVendor extends Document {
  _id: Types.ObjectId;
  name: string;
  contactEmail: string;
  password: string;
  phone?: string;
  notes?: string;
  vendorMeta?: any;
  createdAt: Date;
}

const VendorSchema = new Schema<IVendor>(
  {
    name: { type: String, required: true },
    contactEmail: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String },
    notes: { type: String },
    vendorMeta: { type: Schema.Types.Mixed },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: false },
  }
);

VendorSchema.index({ contactEmail: 1 }, { unique: true });
VendorSchema.index({ name: 1 });

export const Vendor = model<IVendor>('Vendor', VendorSchema);
