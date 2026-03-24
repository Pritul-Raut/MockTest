import mongoose, { Schema, Document } from 'mongoose';

export interface IQuestion {
    _id: string;
    type: 'MCQ' | 'MSQ' | 'NAT' | 'WRITE' | 'LISTEN' | 'SPEECH';
    prompt: string;
    audioUrl?: string;
    options?: string[];
    correctAnswer?: string | string[] | number;
    marks: number;
    order: number;
}

export interface ITest extends Document {
    testId: string;
    name: string;
    description: string;
    language: string;
    examName: string;
    questions: IQuestion[];
    isActive: boolean;
    duration: number;
    testType: 'mock' | 'exam';
    // Creator info
    creatorId: string;
    creatorName: string;
    // Pricing
    price: number; // 0 = free
    currency: string;
    // Origin restriction: empty array = allow all
    allowedOrigins: string[];
    createdAt: Date;
    updatedAt: Date;
}

const QuestionSchema = new Schema<IQuestion>({
    type: { type: String, enum: ['MCQ', 'MSQ', 'NAT', 'WRITE', 'LISTEN', 'SPEECH'], required: true },
    prompt: { type: String, required: true },
    audioUrl: { type: String },
    options: [{ type: String }],
    correctAnswer: { type: Schema.Types.Mixed },
    marks: { type: Number, default: 1 },
    order: { type: Number, default: 0 },
});

const TestSchema = new Schema<ITest>({
    testId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    description: { type: String, default: '' },
    language: { type: String, default: 'English' },
    examName: { type: String, required: true },
    questions: [QuestionSchema],
    isActive: { type: Boolean, default: true },
    duration: { type: Number, default: 60 },
    testType: { type: String, enum: ['mock', 'exam'], default: 'mock' },
    creatorId: { type: String, required: true, index: true },
    creatorName: { type: String, default: '' },
    price: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },
    allowedOrigins: [{ type: String }],
}, { timestamps: true });

export default mongoose.models.Test || mongoose.model<ITest>('Test', TestSchema);
