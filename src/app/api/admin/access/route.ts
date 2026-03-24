import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import UserTestAccess from '@/models/UserTestAccess';

function isAdmin(req: NextRequest) {
    const auth = req.headers.get('x-admin-key');
    return auth === process.env.ADMIN_PASSWORD;
}

// GET /api/admin/access - list all access grants
export async function GET(req: NextRequest) {
    if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    await connectDB();
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const testId = searchParams.get('testId');
    const filter: Record<string, string> = {};
    if (userId) filter.userId = userId;
    if (testId) filter.testId = testId;
    const records = await UserTestAccess.find(filter).sort({ createdAt: -1 });
    return NextResponse.json({ records });
}

// POST /api/admin/access - grant userId access to testId
export async function POST(req: NextRequest) {
    if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    await connectDB();
    const { userId, testId } = await req.json();
    if (!userId || !testId) return NextResponse.json({ error: 'userId and testId required' }, { status: 400 });

    const access = await UserTestAccess.findOneAndUpdate(
        { userId, testId },
        { $setOnInsert: { userId, testId, status: 'pending' } },
        { upsert: true, new: true }
    );
    return NextResponse.json({ access }, { status: 201 });
}

// DELETE /api/admin/access - revoke access
export async function DELETE(req: NextRequest) {
    if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    await connectDB();
    const { userId, testId } = await req.json();
    await UserTestAccess.findOneAndDelete({ userId, testId });
    return NextResponse.json({ success: true });
}
