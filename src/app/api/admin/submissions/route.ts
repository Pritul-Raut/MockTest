import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Submission from '@/models/Submission';

function isAdmin(req: NextRequest) {
    const auth = req.headers.get('x-admin-key');
    return auth === process.env.ADMIN_PASSWORD;
}

export async function GET(req: NextRequest) {
    if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    await connectDB();
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const testId = searchParams.get('testId');
    const filter: Record<string, string> = {};
    if (userId) filter.userId = userId;
    if (testId) filter.testId = testId;
    const submissions = await Submission.find(filter).sort({ submittedAt: -1 });
    return NextResponse.json({ submissions });
}
