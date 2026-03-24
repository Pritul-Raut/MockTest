import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
// @ts-ignore
import User from '@/models/Users';
import UserTestAccess from '@/models/UserTestAccess';
import bcrypt from 'bcryptjs';

const MONGODB_URI = process.env.MONGODB_URI;

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { userId, testId, origin, userName, password } = body;

        if (!userId || !testId || !userName || !password) {
            return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
        }

        if (mongoose.connection.readyState !== 1) {
            if (MONGODB_URI) {
                await mongoose.connect(MONGODB_URI);
            } else {
                return NextResponse.json({ error: 'Database connection failed' }, { status: 500 });
            }
        }

        // 1. Create User
        const existingUser = await User.findOne({ userEmail: userId.toLowerCase() });
        if (existingUser) {
            return NextResponse.json({ error: 'User already exists. Please login instead.' }, { status: 400 });
        }

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        await User.create({
            userName,
            userEmail: userId.toLowerCase(),
            password: passwordHash,
            role: 'user', // Default to normal user
        });

        // 2. Grant access to the test
        await UserTestAccess.findOneAndUpdate(
            { userId: userId.toLowerCase(), testId },
            {
                $setOnInsert: {
                    status: 'pending',
                    accessOrigin: origin || 'external_registered',
                    amountPaid: 0,
                }
            },
            { upsert: true, new: true }
        );

        return NextResponse.json({ success: true }, { status: 201 });
    } catch (error) {
        console.error('External registration error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
