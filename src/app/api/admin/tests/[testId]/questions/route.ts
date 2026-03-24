import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Test from '@/models/Test';

function isAdmin(req: NextRequest) {
    const auth = req.headers.get('x-admin-key');
    return auth === process.env.ADMIN_PASSWORD;
}

// POST /api/admin/tests/[testId]/questions
export async function POST(req: NextRequest, { params }: { params: Promise<{ testId: string }> }) {
    if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    await connectDB();
    const { testId } = await params;
    const body = await req.json();
    const { type, prompt, audioUrl, options, correctAnswer, marks, order } = body;

    if (!type || !prompt) return NextResponse.json({ error: 'type and prompt required' }, { status: 400 });

    const test = await Test.findOneAndUpdate(
        { testId },
        { $push: { questions: { type, prompt, audioUrl, options, correctAnswer, marks: marks || 1, order: order || 0 } } },
        { new: true }
    );
    if (!test) return NextResponse.json({ error: 'Test not found' }, { status: 404 });
    return NextResponse.json({ test }, { status: 201 });
}

// DELETE question: /api/admin/tests/[testId]/questions?questionId=xxx
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ testId: string }> }) {
    if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    await connectDB();
    const { testId } = await params;
    const { searchParams } = new URL(req.url);
    const questionId = searchParams.get('questionId');
    if (!questionId) return NextResponse.json({ error: 'questionId required' }, { status: 400 });

    const test = await Test.findOneAndUpdate(
        { testId },
        { $pull: { questions: { _id: questionId } } },
        { new: true }
    );
    return NextResponse.json({ test });
}
