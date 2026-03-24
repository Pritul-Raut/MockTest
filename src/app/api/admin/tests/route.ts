import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Test from '@/models/Test';
import TestInfo from '@/models/TestInfo';
import { customAlphabet } from 'nanoid';

const nanoid = customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 10);

function isAdmin(req: NextRequest) {
    const auth = req.headers.get('x-admin-key');
    return auth === process.env.ADMIN_PASSWORD;
}

// GET /api/admin/tests
export async function GET(req: NextRequest) {
    if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    await connectDB();
    const tests = await Test.find({}).select('-questions').sort({ createdAt: -1 });
    return NextResponse.json({ tests });
}

// POST /api/admin/tests
export async function POST(req: NextRequest) {
    if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    await connectDB();
    const body = await req.json();
    const { name, description, language, examName, duration, price, currency, testType } = body;
    if (!name || !examName) return NextResponse.json({ error: 'name and examName are required' }, { status: 400 });

    const testId = nanoid();
    const test = await Test.create({ testId, name, description, language: language || 'English', examName, duration: duration || 60, price: price || 0, currency: currency || 'INR', testType: testType || 'mock', creatorId: 'admin' });

    // Create corresponding TestInfo model for integration
    await TestInfo.create({ testId, name, description, language: language || 'English', examName, duration: duration || 60, price: price || 0, currency: currency || 'INR', testType: testType || 'mock', creatorId: 'admin', isActive: true });
    return NextResponse.json({ test }, { status: 201 });
}
