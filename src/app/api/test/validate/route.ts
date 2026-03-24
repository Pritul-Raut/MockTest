import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Test from '@/models/Test';
import UserTestAccess from '@/models/UserTestAccess';

// POST /api/test/validate
// Body: { userId, testId }
// Called by the entry page & external systems to check access
export async function POST(req: NextRequest) {
    await connectDB();
    const { userId, testId } = await req.json();
    if (!userId || !testId) return NextResponse.json({ error: 'userId and testId are required' }, { status: 400 });

    const access = await UserTestAccess.findOne({ userId, testId });
    if (!access) return NextResponse.json({ error: 'Access denied. You are not authorized for this test.' }, { status: 403 });
    if (access.status === 'completed') return NextResponse.json({ error: 'You have already completed this test.' }, { status: 403 });

    const test = await Test.findOne({ testId, isActive: true }).select('testId name examName language duration description');
    if (!test) return NextResponse.json({ error: 'Test not found or inactive.' }, { status: 404 });

    return NextResponse.json({ valid: true, test, status: access.status });
}
