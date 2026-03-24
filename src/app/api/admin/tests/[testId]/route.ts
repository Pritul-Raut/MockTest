import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Test from '@/models/Test';

function isAdmin(req: NextRequest) {
    const auth = req.headers.get('x-admin-key');
    return auth === process.env.ADMIN_PASSWORD;
}

// GET /api/admin/tests/[testId]
export async function GET(req: NextRequest, { params }: { params: Promise<{ testId: string }> }) {
    if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    await connectDB();
    const { testId } = await params;
    const test = await Test.findOne({ testId });
    if (!test) return NextResponse.json({ error: 'Test not found' }, { status: 404 });
    return NextResponse.json({ test });
}

// PUT /api/admin/tests/[testId]
export async function PUT(req: NextRequest, { params }: { params: Promise<{ testId: string }> }) {
    if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    await connectDB();
    const { testId } = await params;
    const body = await req.json();
    const test = await Test.findOneAndUpdate({ testId }, { $set: body }, { new: true });
    if (!test) return NextResponse.json({ error: 'Test not found' }, { status: 404 });
    return NextResponse.json({ test });
}

// DELETE /api/admin/tests/[testId]
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ testId: string }> }) {
    if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    await connectDB();
    const { testId } = await params;
    await Test.findOneAndDelete({ testId });
    return NextResponse.json({ success: true });
}
