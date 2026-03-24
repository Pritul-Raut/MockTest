import mongoose, { Schema, Document } from 'mongoose';

export interface ICreator extends Document {
    creatorId: string;
    name: string;
    email: string;
    passwordHash: string;
    organization?: string;
    createdAt: Date;
}

const CreatorSchema = new Schema<ICreator>({
    creatorId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    passwordHash: { type: String, required: true },
    organization: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.models.Creator || mongoose.model<ICreator>('Creator', CreatorSchema);
