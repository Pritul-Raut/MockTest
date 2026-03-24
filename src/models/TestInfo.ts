import mongoose, { Schema, Document } from 'mongoose';

export interface ITestInfo extends Document {
    testId: string;
    name: string;
    description: string;
    language: string;
    examName: string;
    isActive: boolean;
    duration: number;
    testType: 'mock' | 'exam';
    // Creator info
    creatorId: string;
    creatorName: string;
    // Pricing
    price: number; // 0 = free
    currency: string;
    createdAt: Date;
    updatedAt: Date;
}

const TestInfoSchema = new Schema<ITestInfo>({
    testId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    description: { type: String, default: '' },
    language: { type: String, default: 'English' },
    examName: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    duration: { type: Number, default: 60 },
    testType: { type: String, enum: ['mock', 'exam'], default: 'mock' },
    creatorId: { type: String, required: true, index: true },
    creatorName: { type: String, default: '' },
    price: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },
}, { timestamps: true });

export default mongoose.models.TestInfo || mongoose.model<ITestInfo>('TestInfo', TestInfoSchema);
