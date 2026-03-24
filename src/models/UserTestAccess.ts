import mongoose, { Schema, Document } from 'mongoose';

export interface IUserTestAccess extends Document {
    userId: string;
    testId: string;
    status: 'pending' | 'in-progress' | 'completed';
    startedAt?: Date;
    completedAt?: Date;
    // Payment tracking
    amountPaid: number;
    currency: string;
    paidAt?: Date;
    // Origin tracking
    accessOrigin: string;
    createdAt: Date;
}

const UserTestAccessSchema = new Schema<IUserTestAccess>({
    userId: { type: String, required: true, index: true },
    testId: { type: String, required: true, index: true },
    status: { type: String, enum: ['pending', 'in-progress', 'completed'], default: 'pending' },
    startedAt: { type: Date },
    completedAt: { type: Date },
    amountPaid: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },
    paidAt: { type: Date },
    accessOrigin: { type: String, default: '' },
}, { timestamps: true });

UserTestAccessSchema.index({ userId: 1, testId: 1 }, { unique: true });

export default mongoose.models.UserTestAccess || mongoose.model<IUserTestAccess>('UserTestAccess', UserTestAccessSchema);
