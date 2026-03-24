import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import UserTestAccess from '@/models/UserTestAccess';
import TestInfo from '@/models/TestInfo';

const MONGODB_URI = process.env.MONGODB_URI;

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const userId = searchParams.get('userId');
        const testId = searchParams.get('testId');
        const origin = searchParams.get('origin') || 'external';

        if (!userId || !testId) {
            return NextResponse.json({ error: 'Missing userId or testId' }, { status: 400 });
        }

        if (mongoose.connection.readyState !== 1) {
            if (MONGODB_URI) {
                await mongoose.connect(MONGODB_URI);
            } else {
                return NextResponse.json({ error: 'Database connection failed' }, { status: 500 });
            }
        }

        // Check if user exists in the system (assuming userId from 3rd party is their email or unique ID)
        // If they don't exist, we must ask them to register to create an account.
        const user = await mongoose.models.User.findOne({ userEmail: userId.toLowerCase() });
        if (!user) {
            const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
            return NextResponse.redirect(`${baseUrl}/external/register?userId=${userId}&testId=${testId}&origin=${origin}`);
        }

        // Grant access by creating or updating UserTestAccess record
        const access = await UserTestAccess.findOneAndUpdate(
            { userId, testId },
            {
                $setOnInsert: {
                    status: 'pending',
                    accessOrigin: origin,
                    amountPaid: 0, // This could be updated if the other system passes payment info
                }
            },
            { upsert: true, new: true }
        );

        // Redirect to the test-taking page, passing userId in the query so the frontend knows who is taking it
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
        return NextResponse.redirect(`${baseUrl}/test/${testId}?userId=${userId}`);
    } catch (error) {
        console.error('Test activation error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
