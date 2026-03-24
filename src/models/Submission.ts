import mongoose, { Schema, Document } from 'mongoose';

export interface IAnswer {
    questionId: string;
    answer: string | string[] | number | null;
    speechTranscript?: string;
    isCorrect?: boolean;
    marksAwarded?: number;
}

export interface ISubmission extends Document {
    userId: string;
    testId: string;
    answers: IAnswer[];
    score: number;
    totalMarks: number;
    percentage: number;
    timeTakenSeconds: number;
    submittedAt: Date;
}

const AnswerSchema = new Schema<IAnswer>({
    questionId: { type: String, required: true },
    answer: { type: Schema.Types.Mixed },
    speechTranscript: { type: String },
    isCorrect: { type: Boolean },
    marksAwarded: { type: Number, default: 0 },
});

const SubmissionSchema = new Schema<ISubmission>({
    userId: { type: String, required: true, index: true },
    testId: { type: String, required: true, index: true },
    answers: [AnswerSchema],
    score: { type: Number, default: 0 },
    totalMarks: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    timeTakenSeconds: { type: Number, default: 0 },
    submittedAt: { type: Date, default: Date.now },
});

export default mongoose.models.Submission || mongoose.model<ISubmission>('Submission', SubmissionSchema);
