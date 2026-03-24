import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Submission from '@/models/Submission';
import Test from '@/models/Test';

// GET /api/test/[testId]/result?userId=xxx
export async function GET(req: NextRequest, { params }: { params: Promise<{ testId: string }> }) {
    await connectDB();
    const { testId } = await params;
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId') || req.headers.get('x-user-id');
    if (!userId) return NextResponse.json({ error: 'userId required' }, { status: 400 });

    const submission = await Submission.findOne({ userId, testId });
    if (!submission) return NextResponse.json({ error: 'No submission found' }, { status: 404 });

    const test = await Test.findOne({ testId }).select('name examName questions');
    return NextResponse.json({ submission, test });
}
