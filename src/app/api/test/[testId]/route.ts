import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Test from '@/models/Test';
import UserTestAccess from '@/models/UserTestAccess';

// GET /api/test/[testId] - fetch full test for user
export async function GET(req: NextRequest, { params }: { params: Promise<{ testId: string }> }) {
    await connectDB();
    const { testId } = await params;
    const userId = req.headers.get('x-user-id');
    if (!userId) return NextResponse.json({ error: 'x-user-id header required' }, { status: 401 });

    const test = await Test.findOne({ testId, isActive: true });
    if (!test) return NextResponse.json({ error: 'Test not found' }, { status: 404 });

    const access = await UserTestAccess.findOne({ userId, testId });
    if (!access) return NextResponse.json({ error: 'Access denied' }, { status: 403 });

    // Only block if it is an exam. Mock tests allow unlimited retakes.
    if (test.testType === 'exam' && access.status === 'completed') {
        return NextResponse.json({ error: 'Test already completed' }, { status: 403 });
    }

    // Mark as in-progress (reset if mock test retake)
    if (access.status === 'pending' || access.status === 'completed') {
        await UserTestAccess.updateOne({ userId, testId }, { status: 'in-progress', startedAt: new Date() });
    }

    // Strip correct answers from questions before sending to user
    const sanitized = {
        ...test.toObject(),
        questions: test.questions.map((q: any) => ({
            _id: q._id,
            type: q.type,
            prompt: q.prompt,
            audioUrl: q.audioUrl,
            options: q.options,
            marks: q.marks,
            order: q.order,
        })),
    };

    return NextResponse.json({ test: sanitized });
}
